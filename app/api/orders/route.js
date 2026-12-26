
import { getCurrentUser } from "@/lib/auth";
import pool from "@/lib/db";
import {
  normalizeCouponCode,
  calculateCouponDiscount,
} from "@/lib/coupons";

export async function POST(request) {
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

    // 2. Read optional coupon code
    const body = await request.json().catch(() => ({}));
    const submittedCouponCode = body?.couponCode;

    const couponCode = submittedCouponCode
      ? normalizeCouponCode(submittedCouponCode)
      : null;

    if (submittedCouponCode && !couponCode) {
      return Response.json(
        {
          success: false,
          error: "Invalid coupon code.",
        },
        { status: 400 }
      );
    }

    client = await pool.connect();

    // 3. Start transaction
    await client.query("BEGIN");
    transactionStarted = true;

    // 4. Lock user's cart and cart items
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

    // 5. Validate cart items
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

      return {
        productId,
        quantity,
      };
    });

    const productIds = [
      ...new Set(cartItems.map((item) => item.productId)),
    ];

    // 6. Lock products and read trusted data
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

    // 7. Expire reservations for these products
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

    // 8. Cancel pending orders whose reservations have expired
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

    // 9. Calculate active reservations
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

    // 10. Check available stock and prepare order items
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

    // 11. Calculate subtotal using trusted product prices
    const subtotalInCents = orderItems.reduce(
      (sum, item) =>
        sum + item.priceInCents * item.quantity,
      0
    );

    const subtotalAmount = (
      subtotalInCents / 100
    ).toFixed(2);

    // 12. Validate and calculate coupon discount
    let coupon = null;
    let discountInCents = 0;

    if (couponCode) {
      // Lock coupon row to prevent concurrent overuse.
      const couponResult = await client.query(
        `
        SELECT *
        FROM coupons
        WHERE code = $1
        FOR UPDATE
        `,
        [couponCode]
      );

      if (couponResult.rows.length === 0) {
        const error = new Error(
          "This coupon code does not exist."
        );
        error.status = 400;
        error.code = "INVALID_COUPON";
        throw error;
      }

      coupon = couponResult.rows[0];

      const now = new Date();

      if (!coupon.is_active) {
        const error = new Error("This coupon is inactive.");
        error.status = 400;
        error.code = "COUPON_INACTIVE";
        throw error;
      }

      if (new Date(coupon.starts_at) > now) {
        const error = new Error(
          "This coupon is not active yet."
        );
        error.status = 400;
        error.code = "COUPON_NOT_STARTED";
        throw error;
      }

      if (
        coupon.expires_at &&
        new Date(coupon.expires_at) <= now
      ) {
        const error = new Error("This coupon has expired.");
        error.status = 400;
        error.code = "COUPON_EXPIRED";
        throw error;
      }

      if (
        subtotalInCents <
        Math.round(Number(coupon.min_order_amount) * 100)
      ) {
        const error = new Error(
          `Minimum order amount for this coupon is $${Number(
            coupon.min_order_amount
          ).toFixed(2)}.`
        );
        error.status = 400;
        error.code = "MINIMUM_ORDER_AMOUNT";
        throw error;
      }

      // Count completed orders and pending orders
      // that still have valid inventory reservations.
      const usageResult = await client.query(
        `
        SELECT
          COUNT(*)::int AS total_usage,
          COUNT(*) FILTER (
            WHERE o.user_id = $2
          )::int AS user_usage
        FROM orders o
        WHERE o.coupon_id = $1
          AND (
            o.status IN (
              'paid',
              'processing',
              'shipped',
              'delivered',
              'completed'
            )
            OR (
              o.status = 'pending'
              AND EXISTS (
                SELECT 1
                FROM inventory_reservations ir
                WHERE ir.order_id = o.id
                  AND ir.status = 'reserved'
                  AND ir.expires_at > NOW()
              )
              AND NOT EXISTS (
                SELECT 1
                FROM inventory_reservations ir
                WHERE ir.order_id = o.id
                  AND (
                    ir.status <> 'reserved'
                    OR ir.expires_at <= NOW()
                  )
              )
            )
          )
        `,
        [coupon.id, user.id]
      );

      const totalUsage = Number(
        usageResult.rows[0].total_usage
      );

      const userUsage = Number(
        usageResult.rows[0].user_usage
      );

      if (
        coupon.usage_limit !== null &&
        totalUsage >= Number(coupon.usage_limit)
      ) {
        const error = new Error(
          "This coupon has reached its usage limit."
        );
        error.status = 400;
        error.code = "COUPON_USAGE_LIMIT";
        throw error;
      }

      if (
        userUsage >= Number(coupon.usage_limit_per_user)
      ) {
        const error = new Error(
          "You have already used this coupon the maximum number of times."
        );
        error.status = 400;
        error.code = "COUPON_USER_LIMIT";
        throw error;
      }

      // Calculate discount on the server.
      const couponForCalculation = {
        discountType: coupon.discount_type,
        discountValue: Number(coupon.discount_value),
        maxDiscountAmount:
          coupon.max_discount_amount === null
            ? null
            : Number(coupon.max_discount_amount),
      };

      const calculatedDiscount = calculateCouponDiscount(
        couponForCalculation,
        subtotalInCents / 100
      );

      discountInCents = Math.min(
        subtotalInCents,
        Math.max(
          0,
          Math.round(Number(calculatedDiscount) * 100)
        )
      );
    }

    // 13. Calculate final order total
    const totalInCents =
      subtotalInCents - discountInCents;

    const discountAmount = (
      discountInCents / 100
    ).toFixed(2);

    const totalAmount = (
      totalInCents / 100
    ).toFixed(2);

    // 14. Create pending order
    const orderResult = await client.query(
      `
      INSERT INTO orders (
        user_id,
        coupon_id,
        coupon_code,
        subtotal,
        discount_amount,
        total_amount,
        status
      )
      VALUES ($1, $2, $3, $4, $5, $6, 'pending')
      RETURNING
        id,
        user_id,
        coupon_id,
        coupon_code,
        subtotal,
        discount_amount,
        total_amount,
        status,
        created_at
      `,
      [
        user.id,
        coupon?.id ?? null,
        coupon?.code ?? null,
        subtotalAmount,
        discountAmount,
        totalAmount,
      ]
    );

    const order = orderResult.rows[0];

    // Keep the existing 30-minute reservation period.
    const reservationExpiryMinutes = 30;

    // 15. Save order items and reserve stock
    for (const item of orderItems) {
      const itemPrice = (
        item.priceInCents / 100
      ).toFixed(2);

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

    // 16. Empty database cart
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

    // 17. Commit transaction
    await client.query("COMMIT");
    transactionStarted = false;

    return Response.json(
      {
        success: true,
        message: "Order created and stock reserved successfully.",
        order: {
          id: order.id,
          userId: order.user_id,
          couponId: order.coupon_id,
          couponCode: order.coupon_code,
          subtotal: Number(order.subtotal),
          discountAmount: Number(order.discount_amount),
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
        console.error(
          "Order rollback error:",
          rollbackError
        );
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
        o.user_id AS "userId",
        o.coupon_id AS "couponId",
        o.coupon_code AS "couponCode",
        o.subtotal,
        o.discount_amount AS "discountAmount",
        o.total_amount AS "totalAmount",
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
        subtotal: Number(order.subtotal),
        discountAmount: Number(order.discountAmount),
        totalAmount: Number(order.totalAmount),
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
