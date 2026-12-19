
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import pool from "@/lib/db";

export const runtime = "nodejs";

function isValidProductId(id) {
  return (
    (typeof id === "number" || typeof id === "string") &&
    /^\d+$/.test(String(id)) &&
    Number.isSafeInteger(Number(id)) &&
    Number(id) > 0
  );
}

// GET /api/favorites
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "ابتدا وارد حساب کاربری شوید." },
        { status: 401 }
      );
    }

    const result = await pool.query(
      `SELECT product_id, created_at
       FROM user_favorites
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [user.id]
    );

    return NextResponse.json({
      success: true,
      favorites: result.rows,
    });
  } catch (error) {
    console.error("GET favorites error:", error);

    return NextResponse.json(
      { success: false, message: "دریافت علاقه‌مندی‌ها ناموفق بود." },
      { status: 500 }
    );
  }
}

// POST /api/favorites
export async function POST(request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "ابتدا وارد حساب کاربری شوید." },
        { status: 401 }
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "اطلاعات ارسالی معتبر نیست." },
        { status: 400 }
      );
    }

    if (!isValidProductId(body?.productId)) {
      return NextResponse.json(
        { success: false, message: "شناسه محصول معتبر نیست." },
        { status: 400 }
      );
    }

    const productId = Number(body.productId);

    const result = await pool.query(
      `INSERT INTO user_favorites (user_id, product_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, product_id) DO NOTHING
       RETURNING product_id`,
      [user.id, productId]
    );

    return NextResponse.json({
      success: true,
      added: result.rowCount > 0,
      productId,
    });
  } catch (error) {
    console.error("POST favorites error:", error);

    return NextResponse.json(
      { success: false, message: "افزودن علاقه‌مندی ناموفق بود." },
      { status: 500 }
    );
  }
}

// DELETE /api/favorites
export async function DELETE(request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "ابتدا وارد حساب کاربری شوید." },
        { status: 401 }
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "اطلاعات ارسالی معتبر نیست." },
        { status: 400 }
      );
    }

    if (!isValidProductId(body?.productId)) {
      return NextResponse.json(
        { success: false, message: "شناسه محصول معتبر نیست." },
        { status: 400 }
      );
    }

    const productId = Number(body.productId);

    const result = await pool.query(
      `DELETE FROM user_favorites
       WHERE user_id = $1 AND product_id = $2
       RETURNING product_id`,
      [user.id, productId]
    );

    return NextResponse.json({
      success: true,
      removed: result.rowCount > 0,
      productId,
    });
  } catch (error) {
    console.error("DELETE favorites error:", error);

    return NextResponse.json(
      { success: false, message: "حذف علاقه‌مندی ناموفق بود." },
      { status: 500 }
    );
  }
}
