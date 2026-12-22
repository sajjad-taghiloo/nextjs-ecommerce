
import pool from "@/lib/db";
import { requireApiAdmin } from "@/lib/auth";

const allowedTimezones = [
  "Europe/Berlin",
  "Europe/London",
  "America/New_York",
  "Asia/Dubai",
  "UTC",
];

function mapSettings(row) {
  return {
    storeName: row.store_name,
    storeEmail: row.store_email,
    storePhone: row.phone || "",
    currency: row.currency,
    timezone: row.timezone,
    storeDescription: row.store_description,
    maintenanceMode: row.maintenance_mode,
    emailNotifications: row.email_notifications,
    orderNotifications: row.order_notifications,
    autoConfirmOrders: row.auto_confirm_orders,
    updatedAt: row.updated_at,
  };
}

async function ensureSettingsRow() {
  await pool.query(`
    INSERT INTO store_settings (id)
    VALUES (1)
    ON CONFLICT (id) DO NOTHING
  `);
}

// GET: دریافت تنظیمات فروشگاه
export async function GET() {
  try {
    const { response } = await requireApiAdmin();

    if (response) return response;

    await ensureSettingsRow();

    const result = await pool.query(`
      SELECT *
      FROM store_settings
      WHERE id = 1
    `);

    return Response.json({
      success: true,
      settings: mapSettings(result.rows[0]),
    });
  } catch (error) {
    console.error("Settings GET error:", error);

    return Response.json(
      {
        success: false,
        error: "Failed to load store settings.",
      },
      { status: 500 }
    );
  }
}

// PATCH: ذخیره تنظیمات فروشگاه
export async function PATCH(request) {
  try {
    const { response } = await requireApiAdmin();

    if (response) return response;

    const body = await request.json();

    const storeName = String(body.storeName ?? "").trim();
    const storeEmail = String(body.storeEmail ?? "")
      .trim()
      .toLowerCase();

    const storePhone = String(body.storePhone ?? "").trim();
    const currency = String(body.currency ?? "")
      .trim()
      .toUpperCase();

    const timezone = String(body.timezone ?? "").trim();

    const storeDescription = String(
      body.storeDescription ?? ""
    ).trim();

    // اعتبارسنجی فیلدهای متنی
    if (!storeName || storeName.length > 100) {
      return Response.json(
        {
          success: false,
          error: "Store name is required and must be under 100 characters.",
        },
        { status: 400 }
      );
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      storeEmail.length > 150 ||
      !emailPattern.test(storeEmail)
    ) {
      return Response.json(
        {
          success: false,
          error: "Please enter a valid store email.",
        },
        { status: 400 }
      );
    }

    if (
      storePhone.length > 40 ||
      storeDescription.length > 300
    ) {
      return Response.json(
        {
          success: false,
          error: "Phone number or description is too long.",
        },
        { status: 400 }
      );
    }

    if (!/^[A-Z]{3}$/.test(currency)) {
      return Response.json(
        {
          success: false,
          error: "Currency must be a valid 3-letter code.",
        },
        { status: 400 }
      );
    }

    if (!allowedTimezones.includes(timezone)) {
      return Response.json(
        {
          success: false,
          error: "Invalid timezone.",
        },
        { status: 400 }
      );
    }

    // اعتبارسنجی مقادیر Boolean
    const booleanFields = [
      "maintenanceMode",
      "emailNotifications",
      "orderNotifications",
      "autoConfirmOrders",
    ];

    const hasInvalidBoolean = booleanFields.some(
      (field) => typeof body[field] !== "boolean"
    );

    if (hasInvalidBoolean) {
      return Response.json(
        {
          success: false,
          error: "Invalid boolean settings.",
        },
        { status: 400 }
      );
    }

    await ensureSettingsRow();

    const result = await pool.query(
      `
        UPDATE store_settings
        SET
          store_name = $1,
          store_email = $2,
          phone = $3,
          currency = $4,
          timezone = $5,
          store_description = $6,
          maintenance_mode = $7,
          email_notifications = $8,
          order_notifications = $9,
          auto_confirm_orders = $10,
          updated_at = NOW()
        WHERE id = 1
        RETURNING *
      `,
      [
        storeName,
        storeEmail,
        storePhone,
        currency,
        timezone,
        storeDescription,
        body.maintenanceMode,
        body.emailNotifications,
        body.orderNotifications,
        body.autoConfirmOrders,
      ]
    );

    return Response.json({
      success: true,
      message: "Settings saved successfully.",
      settings: mapSettings(result.rows[0]),
    });
  } catch (error) {
    console.error("Settings PATCH error:", error);

    return Response.json(
      {
        success: false,
        error: "Failed to save store settings.",
      },
      { status: 500 }
    );
  }
}
