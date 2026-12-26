import pool from "@/lib/db";
import { requireApiAdmin } from "@/lib/auth";
import {
  formatCoupon,
  validateCoupon,
} from "@/lib/coupons";

function isValidId(id) {
  return /^[1-9]\d*$/.test(id);
}

// PATCH: Update coupon
export async function PATCH(request, { params }) {
  let client;

  try {
    const { response } = await requireApiAdmin();

    if (response) return response;

    const { id } = await params;

    if (!isValidId(id)) {
      return Response.json(
        { success: false, error: "شناسه کوپن نامعتبر است." },
        { status: 400 }
      );
    }

    const body = await request.json();

    client = await pool.connect();
    await client.query("BEGIN");

    const currentResult = await client.query(
      `
      SELECT *
      FROM coupons
      WHERE id = $1
      FOR UPDATE
      `,
      [id]
    );

    if (currentResult.rowCount === 0) {
      await client.query("ROLLBACK");

      return Response.json(
        { success: false, error: "کوپن پیدا نشد." },
        { status: 404 }
      );
    }

    const current = formatCoupon(currentResult.rows[0]);

    const { value, error } = validateCoupon({
      ...current,
      ...body,
    });

    if (error) {
      await client.query("ROLLBACK");

      return Response.json(
        { success: false, error },
        { status: 400 }
      );
    }

    const result = await client.query(
      `
      UPDATE coupons
      SET
        code = $1,
        description = $2,
        discount_type = $3,
        discount_value = $4,
        min_order_amount = $5,
        max_discount_amount = $6,
        usage_limit = $7,
        usage_limit_per_user = $8,
        starts_at = $9,
        expires_at = $10,
        is_active = $11,
        updated_at = NOW()
      WHERE id = $12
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
        id,
      ]
    );

    await client.query("COMMIT");

    return Response.json({
      success: true,
      message: "کوپن با موفقیت ویرایش شد.",
      coupon: formatCoupon(result.rows[0]),
    });
  } catch (error) {
    if (client) {
      await client.query("ROLLBACK").catch(() => {});
    }

    if (error.code === "23505") {
      return Response.json(
        {
          success: false,
          error: "این کد تخفیف قبلاً ثبت شده است.",
        },
        { status: 409 }
      );
    }

    console.error("Update coupon error:", error);

    return Response.json(
      { success: false, error: "ویرایش کوپن ناموفق بود." },
      { status: 500 }
    );
  } finally {
    client?.release();
  }
}

// DELETE: Deactivate coupon
export async function DELETE(request, { params }) {
  try {
    const { response } = await requireApiAdmin();

    if (response) return response;

    const { id } = await params;

    if (!isValidId(id)) {
      return Response.json(
        { success: false, error: "شناسه کوپن نامعتبر است." },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `
      UPDATE coupons
      SET is_active = FALSE, updated_at = NOW()
      WHERE id = $1
      RETURNING *
      `,
      [id]
    );

    if (result.rowCount === 0) {
      return Response.json(
        { success: false, error: "کوپن پیدا نشد." },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "کوپن غیرفعال شد.",
      coupon: formatCoupon(result.rows[0]),
    });
  } catch (error) {
    console.error("Deactivate coupon error:", error);

    return Response.json(
      { success: false, error: "غیرفعال‌سازی کوپن ناموفق بود." },
      { status: 500 }
    );
  }
}