
import pool from "@/lib/db";
import { requireApiAdmin } from "@/lib/auth";

// تبدیل ساختار دیتابیس به ساختار مورد انتظار رابط کاربری
function formatProduct(row) {
  let status = "active";

  if (!row.is_active) {
    status = "draft";
  } else if (Number(row.stock) === 0) {
    status = "out_of_stock";
  }

  return {
    id: row.id,
    name: row.title,
    sku: row.sku,
    category: row.category,
    price: Number(row.price),
    stock: Number(row.stock),
    status,
    createdAt: new Date(row.created_at)
      .toISOString()
      .slice(0, 10),
  };
}

// GET: دریافت محصولات
export async function GET() {
  try {
    const { response } = await requireApiAdmin();

    if (response) {
      return response;
    }

    const result = await pool.query(`
      SELECT
        id,
        sku,
        title,
        category,
        price,
        stock,
        is_active,
        created_at
      FROM products
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC, id DESC
    `);

    const products = result.rows.map(formatProduct);

    return Response.json({
      success: true,
      products,
    });
  } catch (error) {
    console.error("GET admin products error:", error);

    return Response.json(
      {
        success: false,
        error: "Failed to fetch products",
      },
      { status: 500 }
    );
  }
}

// POST: ایجاد محصول جدید
export async function POST(request) {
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
          error: "Invalid JSON body",
        },
        { status: 400 }
      );
    }

    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    const sku =
      typeof body.sku === "string" ? body.sku.trim() : "";

    const category =
      typeof body.category === "string"
        ? body.category.trim()
        : "";

    const price = Number(body.price);
    const stock = Number(body.stock);
    const status = body.status;

    // اعتبارسنجی اطلاعات ورودی
    if (!name || !sku || !category) {
      return Response.json(
        {
          success: false,
          error: "Name, SKU and category are required",
        },
        { status: 400 }
      );
    }

    if (!Number.isFinite(price) || price < 0) {
      return Response.json(
        {
          success: false,
          error: "Price must be a valid non-negative number",
        },
        { status: 400 }
      );
    }

    if (!Number.isInteger(stock) || stock < 0) {
      return Response.json(
        {
          success: false,
          error: "Stock must be a non-negative integer",
        },
        { status: 400 }
      );
    }

    if (!["active", "draft", "out_of_stock"].includes(status)) {
      return Response.json(
        {
          success: false,
          error: "Invalid product status",
        },
        { status: 400 }
      );
    }

    if (status === "out_of_stock" && stock !== 0) {
      return Response.json(
        {
          success: false,
          error: "Out of stock products must have zero stock",
        },
        { status: 400 }
      );
    }

    // وضعیت draft به is_active=false تبدیل می‌شود.
    // وضعیت active و out_of_stock هر دو is_active=true هستند.
    const isActive = status !== "draft";

    const result = await pool.query(
      `
      INSERT INTO products (
        sku,
        title,
        category,
        price,
        stock,
        is_active
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING
        id,
        sku,
        title,
        category,
        price,
        stock,
        is_active,
        created_at
      `,
      [
        sku,
        name,
        category,
        price,
        stock,
        isActive,
      ]
    );

    const product = formatProduct(result.rows[0]);

    return Response.json(
      {
        success: true,
        message: "Product created successfully",
        product,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST admin products error:", error);

    // خطای یکتا بودن SKU در PostgreSQL
    if (error.code === "23505") {
      return Response.json(
        {
          success: false,
          error: "A product with this SKU already exists",
        },
        { status: 409 }
      );
    }

    return Response.json(
      {
        success: false,
        error: "Failed to create product",
      },
      { status: 500 }
    );
  }
}
