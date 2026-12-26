
import { requireApiAdmin } from "@/lib/auth";
import pool from "@/lib/db";

export async function GET(request) {
  const { response } = await requireApiAdmin();

  if (response) {
    return response;
  }

  try {
    const { searchParams } = new URL(request.url);

    const productId = searchParams.get("productId");
    const movementType = searchParams.get("movementType");

    const page = Math.max(
      1,
      Number(searchParams.get("page")) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, Number(searchParams.get("limit")) || 20)
    );

    const offset = (page - 1) * limit;

    if (
      productId &&
      (!Number.isSafeInteger(Number(productId)) ||
        Number(productId) <= 0)
    ) {
      return Response.json(
        {
          success: false,
          error: "Invalid product ID",
        },
        { status: 400 }
      );
    }

    const allowedTypes = ["IN", "OUT", "ADJUSTMENT"];

    if (
      movementType &&
      !allowedTypes.includes(movementType)
    ) {
      return Response.json(
        {
          success: false,
          error: "Invalid movement type",
        },
        { status: 400 }
      );
    }

    const values = [];
    const conditions = [];

    if (productId) {
      values.push(Number(productId));
      conditions.push(
        `im.product_id = $${values.length}`
      );
    }

    if (movementType) {
      values.push(movementType);
      conditions.push(
        `im.movement_type = $${values.length}`
      );
    }

    const whereClause = conditions.length
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    const countResult = await pool.query(
      `
      SELECT COUNT(*)::INTEGER AS total
      FROM inventory_movements im
      ${whereClause}
      `,
      values
    );

    const total = countResult.rows[0].total;

    const dataValues = [...values, limit, offset];

    const result = await pool.query(
      `
      SELECT
        im.id,
        im.product_id,
        p.title AS product_title,
        p.sku,

        im.movement_type,
        im.quantity,
        im.stock_before,
        im.stock_after,

        im.reference_order_id,
        im.note,

        im.created_by,
        u.name AS created_by_name,

        im.created_at

      FROM inventory_movements im

      LEFT JOIN products p
        ON p.id = im.product_id

      LEFT JOIN users u
        ON u.id = im.created_by

      ${whereClause}

      ORDER BY im.created_at DESC, im.id DESC

      LIMIT $${values.length + 1}
      OFFSET $${values.length + 2}
      `,
      dataValues
    );

    return Response.json({
      success: true,
      data: result.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error(
      "GET /api/admin/inventory/movements error:",
      error
    );

    return Response.json(
      {
        success: false,
        error: "Failed to fetch inventory movements",
      },
      { status: 500 }
    );
  }
}
