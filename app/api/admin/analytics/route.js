
import { getCurrentUser } from "@/lib/auth";
import pool from "@/lib/db";

const validPeriods = {
  three: 3,
  six: 6,
  year: 12,
};

const revenueStatuses = [
  "paid",
  "processing",
  "shipped",
  "delivered",
  "completed",
];

function calculateGrowth(current, previous) {
  if (previous === 0) {
    return current === 0 ? 0 : null;
  }

  return Number(
    (((current - previous) / Math.abs(previous)) * 100).toFixed(1)
  );
}

export async function GET(request) {
  try {
    // 1. Authentication
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        {
          success: false,
          error: "Authentication required",
        },
        { status: 401 }
      );
    }

    // 2. Authorization
    if (user.role !== "admin") {
      return Response.json(
        {
          success: false,
          error: "Access denied",
        },
        { status: 403 }
      );
    }

    // 3. Validate period
    const { searchParams } = new URL(request.url);
    const period = searchParams.get("period") || "year";
    const months = validPeriods[period];

    if (!months) {
      return Response.json(
        {
          success: false,
          error: "Invalid analytics period",
        },
        { status: 400 }
      );
    }

    // 4. Current period vs previous period
    const statsResult = await pool.query(
      `
      WITH boundaries AS (
        SELECT
          date_trunc('month', NOW())
            - (($1::int - 1) * INTERVAL '1 month') AS current_start,

          date_trunc('month', NOW())
            + INTERVAL '1 month' AS current_end
      )

      SELECT
        COALESCE(
          SUM(o.total_amount) FILTER (
            WHERE o.created_at >= b.current_start
              AND o.created_at < b.current_end
              AND o.status = ANY($2::varchar[])
          ),
          0
        ) AS current_revenue,

        COUNT(o.id) FILTER (
          WHERE o.created_at >= b.current_start
            AND o.created_at < b.current_end
            AND o.status = ANY($2::varchar[])
        ) AS current_orders,

        COALESCE(
          AVG(o.total_amount) FILTER (
            WHERE o.created_at >= b.current_start
              AND o.created_at < b.current_end
              AND o.status = ANY($2::varchar[])
          ),
          0
        ) AS current_average_order_value,

        COUNT(o.id) FILTER (
          WHERE o.created_at >= b.current_start
            AND o.created_at < b.current_end
            AND o.status = 'cancelled'
        ) AS current_cancelled_orders,

        COALESCE(
          SUM(o.total_amount) FILTER (
            WHERE o.created_at >= b.current_start
              - ($1::int * INTERVAL '1 month')
              AND o.created_at < b.current_start
              AND o.status = ANY($2::varchar[])
          ),
          0
        ) AS previous_revenue,

        COUNT(o.id) FILTER (
          WHERE o.created_at >= b.current_start
            - ($1::int * INTERVAL '1 month')
            AND o.created_at < b.current_start
            AND o.status = ANY($2::varchar[])
        ) AS previous_orders,

        COALESCE(
          AVG(o.total_amount) FILTER (
            WHERE o.created_at >= b.current_start
              - ($1::int * INTERVAL '1 month')
              AND o.created_at < b.current_start
              AND o.status = ANY($2::varchar[])
          ),
          0
        ) AS previous_average_order_value,

        COUNT(o.id) FILTER (
          WHERE o.created_at >= b.current_start
            - ($1::int * INTERVAL '1 month')
            AND o.created_at < b.current_start
            AND o.status = 'cancelled'
        ) AS previous_cancelled_orders

      FROM boundaries b

      LEFT JOIN orders o
        ON o.created_at >= b.current_start
          - ($1::int * INTERVAL '1 month')
        AND o.created_at < b.current_end

      GROUP BY b.current_start, b.current_end
      `,
      [months, revenueStatuses]
    );

    const raw = statsResult.rows[0];

    const current = {
      totalRevenue: Number(raw.current_revenue),
      totalOrders: Number(raw.current_orders),
      averageOrderValue: Number(raw.current_average_order_value),
      cancelledOrders: Number(raw.current_cancelled_orders),
    };

    const previous = {
      totalRevenue: Number(raw.previous_revenue),
      totalOrders: Number(raw.previous_orders),
      averageOrderValue: Number(raw.previous_average_order_value),
      cancelledOrders: Number(raw.previous_cancelled_orders),
    };

    const comparison = {
      totalRevenue: calculateGrowth(
        current.totalRevenue,
        previous.totalRevenue
      ),

      totalOrders: calculateGrowth(
        current.totalOrders,
        previous.totalOrders
      ),

      averageOrderValue: calculateGrowth(
        current.averageOrderValue,
        previous.averageOrderValue
      ),

      cancelledOrders: calculateGrowth(
        current.cancelledOrders,
        previous.cancelledOrders
      ),
    };

    // 5. Monthly revenue and orders
    const monthlyResult = await pool.query(
      `
      WITH months AS (
        SELECT generate_series(
          date_trunc('month', NOW())
            - (($1::int - 1) * INTERVAL '1 month'),
          date_trunc('month', NOW()),
          INTERVAL '1 month'
        ) AS month_date
      )

      SELECT
        TO_CHAR(months.month_date, 'YYYY-MM') AS month_key,
        TO_CHAR(months.month_date, 'Mon') AS month,

        COALESCE(SUM(orders.total_amount), 0) AS revenue,

        COUNT(orders.id) AS orders

      FROM months

      LEFT JOIN orders
        ON date_trunc('month', orders.created_at) = months.month_date
        AND orders.status = ANY($2::varchar[])

      GROUP BY months.month_date

      ORDER BY months.month_date ASC
      `,
      [months, revenueStatuses]
    );

    const monthlyData = monthlyResult.rows.map((item) => ({
      month: item.month,
      monthKey: item.month_key,
      revenue: Number(item.revenue),
      orders: Number(item.orders),
    }));

    // 6. Top selling products
    const productsResult = await pool.query(
      `
      SELECT
        oi.product_id,

        MAX(oi.product_title) AS product_title,

        SUM(oi.quantity)::int AS total_sold,

        COALESCE(
          SUM(oi.product_price * oi.quantity),
          0
        ) AS gross_revenue

      FROM order_items oi

      INNER JOIN orders o
        ON o.id = oi.order_id

      WHERE
        o.status = ANY($1::varchar[])

        AND o.created_at >=
          date_trunc('month', NOW())
          - (($2::int - 1) * INTERVAL '1 month')

        AND o.created_at <
          date_trunc('month', NOW())
          + INTERVAL '1 month'

      GROUP BY oi.product_id

      ORDER BY total_sold DESC, gross_revenue DESC

      LIMIT 5
      `,
      [revenueStatuses, months]
    );

    const topProducts = productsResult.rows.map((item) => ({
      productId: item.product_id,
      title: item.product_title,
      totalSold: Number(item.total_sold),
      grossRevenue: Number(item.gross_revenue),
    }));

    // 7. Order status breakdown
    const statusResult = await pool.query(
      `
      SELECT
        status,
        COUNT(*)::int AS total

      FROM orders

      WHERE
        created_at >=
          date_trunc('month', NOW())
          - (($1::int - 1) * INTERVAL '1 month')

        AND created_at <
          date_trunc('month', NOW())
          + INTERVAL '1 month'

      GROUP BY status

      ORDER BY total DESC
      `,
      [months]
    );

    const orderStatusData = statusResult.rows.map((item) => ({
      status: item.status,
      total: Number(item.total),
    }));

    // 8. Product performance
    const productPerformanceResult = await pool.query(
      `
      WITH product_sales AS (
        SELECT
          oi.product_id,

          SUM(oi.quantity)::int AS total_sold,

          COALESCE(
            SUM(oi.product_price * oi.quantity),
            0
          ) AS gross_revenue

        FROM order_items oi

        INNER JOIN orders o
          ON o.id = oi.order_id

        WHERE
          o.status = ANY($1::varchar[])

          AND o.created_at >=
            date_trunc('month', NOW())
            - (($2::int - 1) * INTERVAL '1 month')

          AND o.created_at <
            date_trunc('month', NOW())
            + INTERVAL '1 month'

        GROUP BY oi.product_id
      )

      SELECT
        p.id,
        p.title,
        p.price,
        p.stock,

        COALESCE(ps.total_sold, 0)::int AS total_sold,

        COALESCE(ps.gross_revenue, 0) AS gross_revenue

      FROM products p

      LEFT JOIN product_sales ps
        ON ps.product_id = p.id

      WHERE
        p.is_active = TRUE
        AND p.deleted_at IS NULL

      ORDER BY p.title ASC
      `,
      [revenueStatuses, months]
    );

    const allProductPerformance = productPerformanceResult.rows.map(
      (item) => ({
        productId: item.id,
        title: item.title,
        price: Number(item.price),
        stock: Number(item.stock),
        totalSold: Number(item.total_sold),
        grossRevenue: Number(item.gross_revenue),
      })
    );

    // 9. Highest revenue products
    const highestRevenueProducts = [
      ...allProductPerformance,
    ]
      .filter((item) => item.totalSold > 0)
      .sort((a, b) => b.grossRevenue - a.grossRevenue)
      .slice(0, 5);

    // 10. Lowest selling products
    const lowestSellingProducts = [
      ...allProductPerformance,
    ]
      .filter((item) => item.totalSold > 0)
      .sort(
        (a, b) =>
          a.totalSold - b.totalSold ||
          a.grossRevenue - b.grossRevenue
      )
      .slice(0, 5);

    // 11. Products without sales
    const unsoldProducts = allProductPerformance
      .filter((item) => item.totalSold === 0)
      .slice(0, 10);

    const productPerformance = {
      totalActiveProducts: allProductPerformance.length,

      unsoldProductsCount: allProductPerformance.filter(
        (item) => item.totalSold === 0
      ).length,

      highestRevenueProducts,
      lowestSellingProducts,
      unsoldProducts,
    };

    // 12. Final response
    return Response.json({
      success: true,

      data: {
        stats: current,
        previousStats: previous,
        comparison,
        monthlyData,
        topProducts,
        orderStatusData,
        productPerformance,
      },
    });
  } catch (error) {
    console.error("Admin analytics API error:", error);

    return Response.json(
      {
        success: false,
        error: "Failed to load analytics",
      },
      { status: 500 }
    );
  }
}
