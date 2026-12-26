
import { getCurrentUser } from "@/lib/auth";
import pool from "@/lib/db";
import { getProductById } from "@/lib/api/products";
import {
  normalizeCouponCode,
  calculateCouponDiscount,
} from "@/lib/coupons";

export async function POST(request) {
  const client = await pool.connect();

  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        {
          success: false,
          error: "Please log in to apply a coupon.",
        },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const code = normalizeCouponCode(body?.code);

    if (!code) {
      return Response.json(
        {
          success: false,
          error: "Please enter a valid coupon code.",
        },
        { status: 400 }
      );
    }

    // 1. Find the user's cart.
    const cartResult = await client.query(
      `
      SELECT id
      FROM carts
      WHERE user_id = $1
      LIMIT 1
      `,
      [user.id]
    );

    if (cartResult.rows.length === 0) {
      return Response.json(
        {
          success: false,
          error: "Your cart is empty.",
        },
        { status: 400 }
      );
    }

    // 2. Get cart items.
    const itemsResult = await client.query(
      `
      SELECT product_id, quantity
      FROM cart_items
      WHERE cart_id = $1
      `,
      [cartResult.rows[0].id]
    );

    if (itemsResult.rows.length === 0) {
      return Response.json(
        {
          success: false,
          error: "Your cart is empty.",
        },
        { status: 400 }
      );
    }

    // 3. Calculate subtotal using server-side product prices.
    const products = await Promise.all(
      itemsResult.rows.map(async (item) => {
        const product = await getProductById(item.product_id);

        if (!product) {
          throw new Error(
            `Product ${item.product_id} was not found.`
          );
        }

        return {
          price: Number(product.price),
          quantity: Number(item.quantity),
        };
      })
    );

    const subtotalInCents = products.reduce(
      (sum, item) =>
        sum + Math.round(item.price * 100) * item.quantity,
      0
    );

    const subtotal = subtotalInCents / 100;

    // 4. Find coupon.
    const couponResult = await client.query(
      `
      SELECT *
      FROM coupons
      WHERE code = $1
      LIMIT 1
      `,
      [code]
    );

    if (couponResult.rows.length === 0) {
      return Response.json(
        {
          success: false,
          error: "This coupon code does not exist.",
        },
        { status: 404 }
      );
    }

    const coupon = couponResult.rows[0];

    // 5. Check coupon availability.
    const now = new Date();

    if (!coupon.is_active) {
      throw new Error("This coupon is inactive.");
    }

    if (new Date(coupon.starts_at) > now) {
      throw new Error("This coupon is not active yet.");
    }

    if (
      coupon.expires_at &&
      new Date(coupon.expires_at) <= now
    ) {
      throw new Error("This coupon has expired.");
    }

    if (subtotal < Number(coupon.min_order_amount)) {
      throw new Error(
        `Minimum order amount for this coupon is $${Number(
          coupon.min_order_amount
        ).toFixed(2)}.`
      );
    }

    // 6. Count valid coupon usages.
    const usageResult = await client.query(
      `
      SELECT
        COUNT(*)::int AS total_usage,
        COUNT(*) FILTER (
          WHERE user_id = $2
        )::int AS user_usage
      FROM orders
      WHERE coupon_id = $1
        AND (
          status IN (
            'paid',
            'processing',
            'shipped',
            'delivered',
            'completed'
          )
          OR (
            status = 'pending'
            AND EXISTS (
              SELECT 1
              FROM inventory_reservations ir
              WHERE ir.order_id = orders.id
                AND ir.status = 'reserved'
                AND ir.expires_at > NOW()
            )
            AND NOT EXISTS (
              SELECT 1
              FROM inventory_reservations ir
              WHERE ir.order_id = orders.id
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

    const totalUsage = usageResult.rows[0].total_usage;
    const userUsage = usageResult.rows[0].user_usage;

    if (
      coupon.usage_limit !== null &&
      totalUsage >= coupon.usage_limit
    ) {
      throw new Error("This coupon has reached its usage limit.");
    }

    if (userUsage >= coupon.usage_limit_per_user) {
      throw new Error(
        "You have already used this coupon the maximum number of times."
      );
    }

    // 7. Calculate discount.
    const couponForCalculation = {
      discountType: coupon.discount_type,
      discountValue: Number(coupon.discount_value),
      maxDiscountAmount:
        coupon.max_discount_amount === null
          ? null
          : Number(coupon.max_discount_amount),
    };

    const discountAmount = calculateCouponDiscount(
      couponForCalculation,
      subtotal
    );

    const discountInCents = Math.round(
      Number(discountAmount) * 100
    );

    const totalAmount =
      (subtotalInCents - discountInCents) / 100;

    return Response.json({
      success: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        discountType: coupon.discount_type,
        discountValue: Number(coupon.discount_value),
        discountAmount: discountInCents / 100,
      },
      subtotal,
      discountAmount: discountInCents / 100,
      totalAmount,
    });
  } catch (error) {
    console.error("Validate coupon error:", error);

    return Response.json(
      {
        success: false,
        error: error.message || "Unable to validate coupon.",
      },
      { status: 400 }
    );
  } finally {
    client.release();
  }
}
