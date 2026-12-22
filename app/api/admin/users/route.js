
import pool from "@/lib/db";
import { requireApiAdmin } from "@/lib/auth";

// GET: دریافت فهرست کاربران
export async function GET() {
  try {
    const { user, response } = await requireApiAdmin();

    if (response) return response;

    const result = await pool.query(`
      SELECT
        u.id,
        u.name,
        u.email,
        u.role,
        u.created_at AS "createdAt",

        COUNT(DISTINCT o.id)::int AS orders,

        COALESCE(
          SUM(o.total_amount) FILTER (
            WHERE o.status = 'completed'
          ),
          0
        )::numeric AS spent

      FROM users u

      LEFT JOIN orders o
        ON o.user_id = u.id

      GROUP BY
        u.id,
        u.name,
        u.email,
        u.role,
        u.created_at

      ORDER BY u.created_at DESC
    `);

    const users = result.rows.map((item) => ({
      ...item,
      id: String(item.id),
      orders: Number(item.orders),
      spent: Number(item.spent),
    }));

    return Response.json({
      success: true,
      users,
    });

  } catch (error) {
    console.error("Admin users GET error:", error);

    return Response.json(
      {
        success: false,
        error: "Failed to fetch users.",
      },
      { status: 500 }
    );
  }
}

// PATCH: تغییر نقش کاربر
export async function PATCH(request) {
  let client;

  try {
    const { user, response } = await requireApiAdmin();

    if (response) return response;

    const body = await request.json();

    const { userId, role } = body;

    if (!userId || !["user", "admin"].includes(role)) {
      return Response.json(
        {
          success: false,
          error: "Invalid user ID or role.",
        },
        { status: 400 }
      );
    }

    if (String(user.id) === String(userId)) {
      return Response.json(
        {
          success: false,
          error: "You cannot change your own role.",
        },
        { status: 403 }
      );
    }

    client = await pool.connect();

    await client.query("BEGIN");

    // Serialize role changes to prevent concurrent last-admin demotion.
    await client.query(
      "SELECT pg_advisory_xact_lock($1)",
      [784512]
    );

    const targetResult = await client.query(
      `
        SELECT id, name, email, role
        FROM users
        WHERE id = $1
        FOR UPDATE
      `,
      [userId]
    );

    if (targetResult.rows.length === 0) {
      await client.query("ROLLBACK");

      return Response.json(
        {
          success: false,
          error: "User not found.",
        },
        { status: 404 }
      );
    }

    const targetUser = targetResult.rows[0];

    if (targetUser.role === role) {
      await client.query("COMMIT");

      return Response.json({
        success: true,
        message: "User role is already set.",
        user: targetUser,
      });
    }

    // Prevent demoting the last administrator.
    if (targetUser.role === "admin" && role === "user") {
      const adminCountResult = await client.query(
        `
          SELECT COUNT(*)::int AS count
          FROM users
          WHERE role = 'admin'
        `
      );

      if (adminCountResult.rows[0].count <= 1) {
        await client.query("ROLLBACK");

        return Response.json(
          {
            success: false,
            error: "The last administrator cannot be demoted.",
          },
          { status: 400 }
        );
      }
    }

    const updateResult = await client.query(
      `
        UPDATE users
        SET role = $1
        WHERE id = $2
        RETURNING id, name, email, role
      `,
      [role, userId]
    );

    await client.query("COMMIT");

    return Response.json({
      success: true,
      message: "User role updated successfully.",
      user: updateResult.rows[0],
    });

  } catch (error) {
    if (client) {
      await client.query("ROLLBACK").catch(() => {});
    }

    console.error("Admin users PATCH error:", error);

    return Response.json(
      {
        success: false,
        error: "Failed to update user role.",
      },
      { status: 500 }
    );

  } finally {
    client?.release();
  }
}
