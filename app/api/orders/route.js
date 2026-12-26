
import { getCurrentUser } from "@/lib/auth";
import pool from "@/lib/db";

export async function POST() {
  let client;
  let transactionStarted = false;

  try {
    // 1. Authenticate user
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        {
          success: false,
          error: "Please log in to place an order.",
        },
        { status: 401 }
      );
    }

    client = await pool.connect();

    // 2. Start transaction
    await client.query("BEGIN");
    transactionStarted = true;

    // 3. Lock user's cart and cart items
    const cartResult = await client.query(
      `
      SELECT
        c.id AS cart_id,
        ci.product_id,
        ci.quantity
      FROM carts c
      INNER JOIN cart_items ci ON ci.cart_id = c.id
      WHERE c.user_id = $1
      ORDER BY ci.product_id
      FOR UPDATE OF c, ci
      `,
      [user.id]
    );

    if (cartResult.rows.length === 0) {
      const error = new Error("Your cart is empty.");
      error.status = 400;
      throw error;
    }

    const cartId = cartResult.rows[0].cart_id;

    // 4. Validate cart items
    const cartItems = cartResult.rows.map((item) => {
      const productId = Number(item.product_id);
      const quantity = Number(item.quantity);

      if (
        !Number.isInteger(productId) ||
        productId <= 0 ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 100
      ) {
        const error = new Error("Invalid cart item.");
        error.status = 400;
        throw error;
      }

      return { productId, quantity };
    });

    const productIds = [
      ...new Set(cartItems.map((item) => item.productId)),
    ];

    // 5. Lock products and read trusted data
    const productsResult = await client.query(
      `
      SELECT
        id,
        title,
        price,
        image,
        stock
      FROM products
      WHERE id = ANY($1::int[])
        AND deleted_at IS NULL
        AND is_active = TRUE
      ORDER BY id
      FOR UPDATE
      `,
      [productIds]
    );

    if (productsResult.rows.length !== productIds.length) {
      const error = new Error(
        "One or more products are unavailable."
      );
      error.status = 409;
      throw error;
    }

    const productsById = new Map(
      productsResult.rows.map((product) => [
        Number(product.id),
        product,
      ])
    );

    // 6. Expire reservations for these products
    await client.query(
      `
      UPDATE inventory_reservations
      SET
        status = 'expired',
        updated_at = NOW()
      WHERE product_id = ANY($1::int[])
        AND status = 'reserved'
        AND expires_at <= NOW()
      `,
      [productIds]
    );

    // 7. Cancel pending orders whose reservations have expired
    await client.query(
      `
      UPDATE orders o
      SET
        status = 'cancelled',
        updated_at = NOW()
      WHERE o.status = 'pending'
        AND EXISTS (
          SELECT 1
          FROM inventory_reservations ir
          WHERE ir.order_id = o.id
            AND ir.status = 'expired'
        )
        AND NOT EXISTS (
          SELECT 1
          FROM inventory_reservations ir
          WHERE ir.order_id = o.id
            AND ir.status = 'reserved'
            AND ir.expires_at > NOW()
        )
      `
    );

    // 8. Calculate active reservations
    const reservedResult = await client.query(
      `
      SELECT
        product_id,
        COALESCE(SUM(quantity), 0)::int AS reserved_quantity
      FROM inventory_reservations
      WHERE product_id = ANY($1::int[])
        AND status = 'reserved'
        AND expires_at > NOW()
      GROUP BY product_id
      `,
      [productIds]
    );

    const reservedByProduct = new Map(
      reservedResult.rows.map((row) => [
        Number(row.product_id),
        Number(row.reserved_quantity),
      ])
    );

    // 9. Check available stock and prepare order items
    
    // 9. Check available stock and prepare order items
    const orderItems = cartItems.map((cartItem) => {
      const product = productsById.get(cartItem.productId);

      if (!product) {
        const error = new Error("Product is unavailable.");
        error.status = 409;
        error.code = "PRODUCT_UNAVAILABLE";
        throw error;
      }

      const physicalStock = Number(product.stock);

      const reservedStock =
        reservedByProduct.get(cartItem.productId) || 0;

      const availableStock = Math.max(
        0,
        physicalStock - reservedStock
      );

      if (cartItem.quantity > availableStock) {
        const error = new Error("Insufficient product stock.");

        error.status = 409;
        error.code = "INSUFFICIENT_STOCK";

        error.details = {
          productId: cartItem.productId,
          productTitle: product.title,
          requestedQuantity: cartItem.quantity,
          availableStock,
        };

        throw error;
      }

      const price = Number(product.price);

      if (!Number.isFinite(price) || price < 0) {
        const error = new Error("Invalid product price.");
        error.status = 500;
        throw error;
      }

      const priceInCents = Math.round(price * 100);

      return {
        productId: cartItem.productId,
        title: product.title,
        priceInCents,
        quantity: cartItem.quantity,
        image: product.image || null,
      };
    });


    // 10. Calculate order total on server
    const totalInCents = orderItems.reduce(
      (total, item) =>
        total + item.priceInCents * item.quantity,
      0
    );

    const totalAmount = (totalInCents / 100).toFixed(2);

    // 11. Create pending order
    const orderResult = await client.query(
      `
      INSERT INTO orders (
        user_id,
        total_amount,
        status
      )
      VALUES ($1, $2, 'pending')
      RETURNING
        id,
        user_id,
        total_amount,
        status,
        created_at
      `,
      [user.id, totalAmount]
    );

    const order = orderResult.rows[0];

    const reservationExpiryMinutes = 30;

    // 12. Save order items and reserve stock
    for (const item of orderItems) {
      const itemPrice = (item.priceInCents / 100).toFixed(2);

      await client.query(
        `
        INSERT INTO order_items (
          order_id,
          product_id,
          product_title,
          product_price,
          quantity,
          product_image
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        `,
        [
          order.id,
          item.productId,
          item.title,
          itemPrice,
          item.quantity,
          item.image,
        ]
      );

      await client.query(
        `
        INSERT INTO inventory_reservations (
          order_id,
          product_id,
          quantity,
          status,
          expires_at
        )
        VALUES (
          $1,
          $2,
          $3,
          'reserved',
          NOW() + ($4 * INTERVAL '1 minute')
        )
        `,
        [
          order.id,
          item.productId,
          item.quantity,
          reservationExpiryMinutes,
        ]
      );
    }

    // 13. Empty database cart
    await client.query(
      `
      DELETE FROM cart_items
      WHERE cart_id = $1
      `,
      [cartId]
    );

    await client.query(
      `
      UPDATE carts
      SET updated_at = NOW()
      WHERE id = $1
      `,
      [cartId]
    );

    // 14. Commit transaction
    await client.query("COMMIT");
    transactionStarted = false;

    return Response.json(
      {
        success: true,
        message: "Order created and stock reserved successfully.",
        order: {
          id: order.id,
          userId: order.user_id,
          totalAmount: Number(order.total_amount),
          status: order.status,
          createdAt: order.created_at,
          reservationExpiresInMinutes:
            reservationExpiryMinutes,
          items: orderItems.map((item) => ({
            id: item.productId,
            title: item.title,
            price: item.priceInCents / 100,
            quantity: item.quantity,
            image: item.image,
          })),
        },
      },
      { status: 201 }
    );
   } catch (error) {
    if (client && transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Order rollback error:", rollbackError);
      }
    }

    console.error("Create order error:", error);

    const status = error.status || 500;

    return Response.json(
      {
        success: false,
        code: error.code || "ORDER_CREATION_FAILED",
        error:
          error.code === "INSUFFICIENT_STOCK"
            ? "موجودی محصول برای تعداد درخواستی کافی نیست."
            : error.status === 400 || error.status === 409
              ? error.message
              : "Unable to create your order. Please try again.",
        details: error.details || null,
      },
      { status }
    );
  } finally {
    client?.release();
  }
}

export async function GET() {
  try {
    // 1. Authenticate user
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        {
          success: false,
          error: "Authentication required.",
        },
        { status: 401 }
      );
    }

    // 2. Get user's orders and their items
    const result = await pool.query(
      `
      SELECT
        o.id,
        o.user_id,
        o.total_amount,
        o.status,
        o.created_at AS "createdAt",

        COALESCE(
          JSON_AGG(
            JSON_BUILD_OBJECT(
              'id', oi.product_id,
              'title', oi.product_title,
              'price', oi.product_price,
              'quantity', oi.quantity,
              'image', oi.product_image
            )
            ORDER BY oi.id
          ) FILTER (WHERE oi.id IS NOT NULL),
          '[]'::json
        ) AS items

      FROM orders o

      LEFT JOIN order_items oi
        ON oi.order_id = o.id

      WHERE o.user_id = $1

      GROUP BY o.id

      ORDER BY o.created_at DESC
      `,
      [user.id]
    );

    return Response.json({
      success: true,
      orders: result.rows.map((order) => ({
        ...order,
        totalAmount: Number(order.total_amount),
      })),
    });
  } catch (error) {
    console.error("Get orders error:", error);

    return Response.json(
      {
        success: false,
        error: "Unable to retrieve orders.",
      },
      { status: 500 }
    );
  }
}
