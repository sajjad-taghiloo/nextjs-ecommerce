
import pool from "@/lib/db";
import { requireApiAdmin } from "@/lib/auth";

const allowedStatuses = [
  "pending",
  "processing",
  "shipped",
  "completed",
  "cancelled",
];

// GET /api/admin/orders
// دریافت تمام سفارش‌ها همراه با اطلاعات مشتری و اقلام سفارش
export async function GET() {
  try {
    const { response } = await requireApiAdmin();

    if (response) {
      return response;
    }

    const result = await pool.query(`
      SELECT
        o.id,
        o.user_id AS "userId",
        o.total_amount AS "totalAmount",
        o.status,
        o.created_at AS "createdAt",
        o.updated_at AS "updatedAt",

        u.name AS customer,
        u.email,

        COALESCE(
          (
            SELECT SUM(oi.quantity)
            FROM order_items oi
            WHERE oi.order_id = o.id
          ),
          0
        ) AS "itemsCount",

        COALESCE(
          (
            SELECT JSON_AGG(
              JSON_BUILD_OBJECT(
                'id', oi.id,
                'productId', oi.product_id,
                'title', oi.product_title,
                'price', oi.product_price,
                'quantity', oi.quantity,
                'image', oi.product_image
              )
              ORDER BY oi.id ASC
            )
            FROM order_items oi
            WHERE oi.order_id = o.id
          ),
          '[]'::json
        ) AS items

      FROM orders o

      INNER JOIN users u
        ON u.id = o.user_id

      ORDER BY o.created_at DESC, o.id DESC
    `);

    const orders = result.rows.map((order) => ({
      ...order,
      id: String(order.id),
      orderNumber: `ORD-${order.id}`,
      total: Number(order.totalAmount),
      itemsCount: Number(order.itemsCount),
      items: (order.items || []).map((item) => ({
        ...item,
        id: String(item.id),
        productId: Number(item.productId),
        price: Number(item.price),
        quantity: Number(item.quantity),
      })),
    }));

    return Response.json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error("GET /api/admin/orders error:", error);

    return Response.json(
      {
        success: false,
        error: "Unable to retrieve orders.",
      },
      { status: 500 }
    );
  }
}

// PATCH /api/admin/orders
// تغییر وضعیت سفارش
export async function PATCH(request) {
  try {
    const { response } = await requireApiAdmin();

    if (response) {
      return response;
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return Response.json(
        {
          success: false,
          error: "Invalid request body.",
        },
        { status: 400 }
      );
    }

    const orderId = String(body.orderId || "").trim();
    const status = body.status;

    if (!/^[1-9]\d*$/.test(orderId)) {
      return Response.json(
        {
          success: false,
          error: "Invalid order ID.",
        },
        { status: 400 }
      );
    }

    if (!allowedStatuses.includes(status)) {
      return Response.json(
        {
          success: false,
          error: "Invalid order status.",
        },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `
      UPDATE orders
      SET
        status = $1,
        updated_at = NOW()
      WHERE id = $2
      RETURNING
        id,
        status,
        updated_at AS "updatedAt"
      `,
      [status, orderId]
    );

    if (result.rows.length === 0) {
      return Response.json(
        {
          success: false,
          error: "Order not found.",
        },
        { status: 404 }
      );
    }

    const updatedOrder = result.rows[0];

    return Response.json({
      success: true,
      message: "Order status updated successfully.",
      order: {
        id: String(updatedOrder.id),
        status: updatedOrder.status,
        updatedAt: updatedOrder.updatedAt,
      },
    });
  } catch (error) {
    console.error("PATCH /api/admin/orders error:", error);

    return Response.json(
      {
        success: false,
        error: "Unable to update order status.",
      },
      { status: 500 }
    );
  }
}
