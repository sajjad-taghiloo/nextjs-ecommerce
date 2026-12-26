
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
    createdAt: new Date(row.created_at).toISOString().slice(0, 10),
  };
}

// اعتبارسنجی اطلاعات محصول
function validateProduct(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Invalid request body" };
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const sku = typeof body.sku === "string" ? body.sku.trim() : "";
  const category =
    typeof body.category === "string" ? body.category.trim() : "";

  const price = Number(body.price);
  const stock = Number(body.stock);
  const status = body.status;

  if (!name || !sku || !category) {
    return { error: "Name, SKU and category are required" };
  }

  if (name.length > 255 || sku.length > 50 || category.length > 100) {
    return { error: "One or more fields exceed the allowed length" };
  }

  if (!Number.isFinite(price) || price < 0) {
    return { error: "Price must be a valid non-negative number" };
  }

  if (!Number.isInteger(stock) || stock < 0) {
    return { error: "Stock must be a non-negative integer" };
  }

  if (!["active", "draft", "out_of_stock"].includes(status)) {
    return { error: "Invalid product status" };
  }

  if (status === "out_of_stock" && stock !== 0) {
    return { error: "Out of stock products must have zero stock" };
  }

  return {
    data: {
      name,
      sku,
      category,
      price,
      stock,
      status,
      isActive: status !== "draft",
    },
  };
}

// PATCH: ویرایش محصول
export async function PATCH(request, { params }) {
  try {
    const { response } = await requireApiAdmin();

    if (response) {
      return response;
    }

    const { id } = await params;
    const productId = Number(id);

    if (!Number.isSafeInteger(productId) || productId <= 0) {
      return Response.json(
        { success: false, error: "Invalid product ID" },
        { status: 400 }
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return Response.json(
        { success: false, error: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const validation = validateProduct(body);

    if (validation.error) {
      return Response.json(
        { success: false, error: validation.error },
        { status: 400 }
      );
    }

    const {
      name,
      sku,
      category,
      price,
      stock,
      isActive,
    } = validation.data;

    const result = await pool.query(
      `
      UPDATE products
      SET
        sku = $1,
        title = $2,
        category = $3,
        price = $4,
        stock = $5,
        is_active = $6,
        updated_at = NOW()
      WHERE id = $7
        AND deleted_at IS NULL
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
      [sku, name, category, price, stock, isActive, productId]
    );

    if (result.rows.length === 0) {
      return Response.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Product updated successfully",
      product: formatProduct(result.rows[0]),
    });
  } catch (error) {
    console.error("PATCH admin product error:", error);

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
      { success: false, error: "Failed to update product" },
      { status: 500 }
    );
  }
}

// DELETE: حذف نرم محصول
export async function DELETE(request, { params }) {
  try {
    const { response } = await requireApiAdmin();

    if (response) {
      return response;
    }

    const { id } = await params;
    const productId = Number(id);

    if (!Number.isSafeInteger(productId) || productId <= 0) {
      return Response.json(
        { success: false, error: "Invalid product ID" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `
      UPDATE products
      SET
        deleted_at = NOW(),
        updated_at = NOW()
      WHERE id = $1
        AND deleted_at IS NULL
      RETURNING id
      `,
      [productId]
    );

    if (result.rows.length === 0) {
      return Response.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      message: "Product deleted successfully",
      productId: result.rows[0].id,
    });
  } catch (error) {
    console.error("DELETE admin product error:", error);

    return Response.json(
      { success: false, error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
