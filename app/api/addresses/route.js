
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import pool from "@/lib/db";

export const runtime = "nodejs";

const fields = [
  "title",
  "recipient_name",
  "phone",
  "province",
  "city",
  "full_address",
  "postal_code",
];

const maxLengths = {
  title: 100,
  recipient_name: 150,
  phone: 20,
  province: 100,
  city: 100,
  full_address: 2000,
  postal_code: 20,
};

function validateAddress(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "اطلاعات آدرس معتبر نیست.";
  }

  for (const field of fields) {
    if (typeof body[field] !== "string") {
      return "تمام فیلدهای آدرس الزامی هستند.";
    }

    const value = body[field].trim();

    if (!value) {
      return "تمام فیلدهای آدرس الزامی هستند.";
    }

    if (value.length > maxLengths[field]) {
      return `طول فیلد ${field} بیش از حد مجاز است.`;
    }
  }

  return null;
}

function getAddressValues(body) {
  return fields.map((field) => body[field].trim());
}

// GET /api/addresses
// دریافت آدرس‌های کاربر فعلی
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "ابتدا وارد حساب کاربری شوید.",
        },
        { status: 401 }
      );
    }

    const result = await pool.query(
      `SELECT
        id,
        title,
        recipient_name,
        phone,
        province,
        city,
        full_address,
        postal_code,
        is_default,
        created_at,
        updated_at
      FROM user_addresses
      WHERE user_id = $1
      ORDER BY is_default DESC, created_at DESC`,
      [user.id]
    );

    return NextResponse.json({
      success: true,
      addresses: result.rows,
    });
  } catch (error) {
    console.error("GET addresses error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "دریافت آدرس‌ها با خطا مواجه شد.",
      },
      { status: 500 }
    );
  }
}

// POST /api/addresses
// ثبت آدرس جدید برای کاربر فعلی
export async function POST(request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "ابتدا وارد حساب کاربری شوید.",
        },
        { status: 401 }
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "اطلاعات ارسال‌شده معتبر نیست.",
        },
        { status: 400 }
      );
    }

    const validationError = validateAddress(body);

    if (validationError) {
      return NextResponse.json(
        {
          success: false,
          message: validationError,
        },
        { status: 400 }
      );
    }

    const values = getAddressValues(body);

    const result = await pool.query(
      `INSERT INTO user_addresses (
        user_id,
        title,
        recipient_name,
        phone,
        province,
        city,
        full_address,
        postal_code
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING
        id,
        title,
        recipient_name,
        phone,
        province,
        city,
        full_address,
        postal_code,
        is_default,
        created_at,
        updated_at`,
      [user.id, ...values]
    );

    return NextResponse.json(
      {
        success: true,
        message: "آدرس با موفقیت ثبت شد.",
        address: result.rows[0],
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST address error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "ثبت آدرس با خطا مواجه شد.",
      },
      { status: 500 }
    );
  }
}
