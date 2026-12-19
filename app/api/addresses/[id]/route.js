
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

function isValidId(id) {
  return typeof id === "string" && /^[1-9]\d*$/.test(id);
}

// PATCH /api/addresses/:id
// ویرایش آدرس متعلق به کاربر فعلی
export async function PATCH(request, { params }) {
    console.log("PATCH ADDRESS ROUTE REACHED");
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

    const { id } = await params;

    if (!isValidId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "شناسه آدرس معتبر نیست.",
        },
        { status: 400 }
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
      `UPDATE user_addresses
       SET
         title = $1,
         recipient_name = $2,
         phone = $3,
         province = $4,
         city = $5,
         full_address = $6,
         postal_code = $7,
         updated_at = NOW()
       WHERE id = $8 AND user_id = $9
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
      [...values, id, user.id]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "آدرس پیدا نشد یا به این حساب تعلق ندارد.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "آدرس با موفقیت ویرایش شد.",
      address: result.rows[0],
    });
  } catch (error) {
    console.error("PATCH address error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "ویرایش آدرس با خطا مواجه شد.",
      },
      { status: 500 }
    );
  }
}

// DELETE /api/addresses/:id
// حذف آدرس متعلق به کاربر فعلی
export async function DELETE(request, { params }) {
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

    const { id } = await params;

    if (!isValidId(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "شناسه آدرس معتبر نیست.",
        },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `DELETE FROM user_addresses
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [id, user.id]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "آدرس پیدا نشد یا به این حساب تعلق ندارد.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "آدرس با موفقیت حذف شد.",
      id: result.rows[0].id,
    });
  } catch (error) {
    console.error("DELETE address error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "حذف آدرس با خطا مواجه شد.",
      },
      { status: 500 }
    );
  }
}
