import pool from "@/lib/db";
import { requireApiAdmin } from "@/lib/auth";
import {
  formatCoupon,
  validateCoupon,
} from "@/lib/coupons";

// GET: Retrieve coupons
export async function GET(request) {
  try {
    const { response } = await requireApiAdmin();

    if (response) return response;

    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search")?.trim() || "";
    const status = searchParams.get("status") || "all";

    if (!["all", "active", "inactive"].includes(status)) {
      return Response.json(
        { success: false, error: "فیلتر وضعیت نامعتبر است." },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `
      SELECT *
      FROM coupons
      WHERE
        ($1 = '' OR code ILIKE '%' || $1 || '%')
        AND (
          $2 = 'all'
          OR ($2 = 'active' AND is_active = TRUE)
          OR ($2 = 'inactive' AND is_active = FALSE)
        )
      ORDER BY created_at DESC, id DESC
      `,
      [search, status]
    );

    return Response.json({
      success: true,
      coupons: result.rows.map(formatCoupon),
    });
  } catch (error) {
    console.error("Get coupons error:", error);

    return Response.json(
      { success: false, error: "دریافت کوپن‌ها ناموفق بود." },
      { status: 500 }
    );
  }
}

// POST: Create coupon
export async function POST(request) {
  try {
    const { response } = await requireApiAdmin();

    if (response) return response;

    const body = await request.json();
    const { value, error } = validateCoupon(body);

    if (error) {
      return Response.json(
        { success: false, error },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `
      INSERT INTO coupons (
        code,
        description,
        discount_type,
        discount_value,
        min_order_amount,
        max_discount_amount,
        usage_limit,
        usage_limit_per_user,
        starts_at,
        expires_at,
        is_active
      )
      VALUES (
        $1, $2, $3, $4, $5, $6,
        $7, $8, $9, $10, $11
      )
      RETURNING *
      `,
      [
        value.code,
        value.description,
        value.discountType,
        value.discountValue,
        value.minOrderAmount,
        value.maxDiscountAmount,
        value.usageLimit,
        value.usageLimitPerUser,
        value.startsAt,
        value.expiresAt,
        value.isActive,
      ]
    );

    return Response.json(
      {
        success: true,
        message: "کوپن با موفقیت ایجاد شد.",
        coupon: formatCoupon(result.rows[0]),
      },
      { status: 201 }
    );
  } catch (error) {
    if (error.code === "23505") {
      return Response.json(
        {
          success: false,
          error: "این کد تخفیف قبلاً ثبت شده است.",
        },
        { status: 409 }
      );
    }

    console.error("Create coupon error:", error);

    return Response.json(
      { success: false, error: "ساخت کوپن ناموفق بود." },
      { status: 500 }
    );
  }
}