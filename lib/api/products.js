
import pool from "@/lib/db";

function formatProduct(row) {
  return {
    id: row.id,
    title: row.title,
    name: row.title,
    description: row.description || "",
    price: Number(row.price),
    category: row.category,
    image: row.image || "",
    stock: Number(row.stock),
    rating: {
      rate: Number(row.rating_rate || 0),
      count: Number(row.rating_count || 0),
    },
    status: !row.is_active
      ? "draft"
      : Number(row.stock) === 0
        ? "out_of_stock"
        : "active",
    createdAt: row.created_at,
  };
}

export async function getProducts() {
  const result = await pool.query(`
    SELECT
      id,
      sku,
      title,
      description,
      price,
      category,
      image,
      stock,
      rating_rate,
      rating_count,
      is_active,
      created_at
    FROM products
    WHERE deleted_at IS NULL
      AND is_active = TRUE
    ORDER BY created_at DESC, id DESC
  `);

  return result.rows.map(formatProduct);
}

export async function getProductById(id) {
  const productId = Number(id);

  if (!Number.isInteger(productId) || productId <= 0) {
    return null;
  }

  const result = await pool.query(
    `
      SELECT
        id,
        sku,
        title,
        description,
        price,
        category,
        image,
        stock,
        rating_rate,
        rating_count,
        is_active,
        created_at
      FROM products
      WHERE id = $1
        AND deleted_at IS NULL
        AND is_active = TRUE
      LIMIT 1
    `,
    [productId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return formatProduct(result.rows[0]);
}
