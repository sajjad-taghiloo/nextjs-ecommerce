
import { getCurrentUser } from "@/lib/auth";
import pool from "@/lib/db";
import { getProductById } from "@/lib/api/products";

export async function POST() {
  let client;
  let transactionStarted = false;

  try {
    // 1. Authenticate the user
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        { success: false, error: "Please log in to place an order." },
        { status: 401 }
      );
    }

    client = await pool.connect();

    // 2. Start transaction
    await client.query("BEGIN");
    transactionStarted = true;

    // 3. Read and lock this user's cart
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
      await client.query("ROLLBACK");
      transactionStarted = false;

      return Response.json(
        { success: false, error: "Your cart is empty." },
        { status: 400 }
      );
    }

    const cartId = cartResult.rows[0].cart_id;

    // 4. Validate cart quantities and retrieve trusted product data
    const orderItems = await Promise.all(
      cartResult.rows.map(async (cartItem) => {
        const productId = Number(cartItem.product_id);
        const quantity = Number(cartItem.quantity);

        if (
          !Number.isInteger(productId) ||
          productId <= 0 ||
          !Number.isInteger(quantity) ||
          quantity < 1 ||
          quantity > 100
        ) {
          throw new Error("Invalid cart item.");
        }

        const product = await getProductById(productId);

        if (
          !product ||
          !Number.isFinite(Number(product.price)) ||
          Number(product.price) < 0 ||
          !product.title
        ) {
          throw new Error(
            `Invalid product information for product ${productId}.`
          );
        }

        const priceInCents = Math.round(
          Number(product.price) * 100
        );

        return {
          productId,
          title: product.title,
          priceInCents,
          quantity,
          image: product.image || null,
        };
      })
    );

    // 5. Calculate the total on the server
    const totalInCents = orderItems.reduce(
      (total, item) =>
        total + item.priceInCents * item.quantity,
      0
    );

    const totalAmount = (totalInCents / 100).toFixed(2);

    // 6. Create the order
    const orderResult = await client.query(
      `
      INSERT INTO orders (user_id, total_amount, status)
      VALUES ($1, $2, $3)
      RETURNING id, user_id, total_amount, status, created_at
      `,
      [user.id, totalAmount, "pending"]
    );

    const order = orderResult.rows[0];

    // 7. Save order items
    for (const item of orderItems) {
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
          (item.priceInCents / 100).toFixed(2),
          item.quantity,
          item.image,
        ]
      );
    }

    // 8. Empty the user's database cart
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

    // 9. Commit everything together
    await client.query("COMMIT");
    transactionStarted = false;

    return Response.json(
      {
        success: true,
        message: "Order created successfully.",
        order: {
          id: order.id,
          userId: order.user_id,
          totalAmount: Number(order.total_amount),
          status: order.status,
          createdAt: order.created_at,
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

    return Response.json(
      {
        success: false,
        error: "Unable to create your order. Please try again.",
      },
      { status: 500 }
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

    // 3. Return orders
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

