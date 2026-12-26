
import pool from "@/lib/db";

/**
 * دریافت موجودی محصولات همراه با رزروها و موجودی قابل فروش
 */
export async function getInventoryList({
  search = "",
  category = "",
} = {}) {
  const result = await pool.query(
    `
    SELECT
      p.id,
      p.sku,
      p.title,
      p.category,
      p.price,
      p.image,
      p.stock,
      p.is_active,

      COALESCE(r.reserved_stock, 0)::INTEGER AS reserved_stock,

      GREATEST(
        p.stock - COALESCE(r.reserved_stock, 0),
        0
      )::INTEGER AS available_stock,

      p.updated_at

    FROM products p

    LEFT JOIN (
      SELECT
        product_id,
        SUM(quantity)::INTEGER AS reserved_stock
      FROM inventory_reservations
      WHERE
        status = 'reserved'
        AND expires_at > NOW()
      GROUP BY product_id
    ) r ON r.product_id = p.id

    WHERE
      p.deleted_at IS NULL
      AND (
        $1 = ''
        OR p.title ILIKE '%' || $1 || '%'
        OR p.sku ILIKE '%' || $1 || '%'
      )
      AND (
        $2 = ''
        OR p.category = $2
      )

    ORDER BY p.updated_at DESC, p.id DESC
    `,
    [search.trim(), category.trim()]
  );

  return result.rows;
}

/**
 * دریافت اطلاعات موجودی یک محصول
 */
export async function getProductInventory(productId, client = pool) {
  const result = await client.query(
    `
    SELECT
      p.id,
      p.sku,
      p.title,
      p.stock,

      COALESCE(r.reserved_stock, 0)::INTEGER AS reserved_stock,

      GREATEST(
        p.stock - COALESCE(r.reserved_stock, 0),
        0
      )::INTEGER AS available_stock

    FROM products p

    LEFT JOIN (
      SELECT
        product_id,
        SUM(quantity)::INTEGER AS reserved_stock
      FROM inventory_reservations
      WHERE
        status = 'reserved'
        AND expires_at > NOW()
      GROUP BY product_id
    ) r ON r.product_id = p.id

    WHERE
      p.id = $1
      AND p.deleted_at IS NULL

    `,
    [productId]
  );

  return result.rows[0] || null;
}

/**
 * تغییر موجودی محصول
 *
 * movementType:
 * IN         افزایش موجودی
 * OUT        کاهش موجودی
 * ADJUSTMENT اصلاح موجودی به مقدار مشخص
 *
 * در حالت ADJUSTMENT، مقدار quantity همان موجودی نهایی است.
 */
export async function changeProductStock({
  productId,
  movementType,
  quantity,
  note = null,
  userId,
}) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // قفل محصول برای جلوگیری از تغییر هم‌زمان موجودی
    const productResult = await client.query(
      `
      SELECT id, title, stock
      FROM products
      WHERE
        id = $1
        AND deleted_at IS NULL
      FOR UPDATE
      `,
      [productId]
    );

    if (productResult.rows.length === 0) {
      const error = new Error("Product not found");
      error.status = 404;
      throw error;
    }

    const product = productResult.rows[0];
    const stockBefore = Number(product.stock);

    // مجموع رزروهای فعال محصول
    const reservationResult = await client.query(
      `
      SELECT COALESCE(SUM(quantity), 0)::INTEGER AS reserved_stock
      FROM inventory_reservations
      WHERE
        product_id = $1
        AND status = 'reserved'
        AND expires_at > NOW()
      `,
      [productId]
    );

    const reservedStock = Number(
      reservationResult.rows[0].reserved_stock
    );

    let stockAfter;

    if (movementType === "IN") {
      stockAfter = stockBefore + quantity;
    } else if (movementType === "OUT") {
      stockAfter = stockBefore - quantity;
    } else if (movementType === "ADJUSTMENT") {
      stockAfter = quantity;
    } else {
      const error = new Error("Invalid movement type");
      error.status = 400;
      throw error;
    }

    if (!Number.isSafeInteger(stockAfter) || stockAfter < 0) {
      const error = new Error("Invalid resulting stock");
      error.status = 400;
      throw error;
    }

    // موجودی فیزیکی نباید از تعداد رزروهای فعال کمتر شود
    if (stockAfter < reservedStock) {
      const error = new Error(
        `Stock cannot be lower than reserved quantity (${reservedStock})`
      );
      error.status = 409;
      throw error;
    }

    if (stockAfter === stockBefore) {
      const error = new Error("Stock has not changed");
      error.status = 400;
      throw error;
    }

    const movementQuantity = Math.abs(
      stockAfter - stockBefore
    );

    // ثبت موجودی جدید
    await client.query(
      `
      UPDATE products
      SET
        stock = $1,
        updated_at = NOW()
      WHERE id = $2
      `,
      [stockAfter, productId]
    );

    // ثبت تاریخچه تغییر موجودی
    const movementResult = await client.query(
      `
      INSERT INTO inventory_movements (
        product_id,
        movement_type,
        quantity,
        stock_before,
        stock_after,
        note,
        created_by
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
      `,
      [
        productId,
        movementType,
        movementQuantity,
        stockBefore,
        stockAfter,
        note,
        userId,
      ]
    );

    await client.query("COMMIT");

    return {
      productId: Number(productId),
      productTitle: product.title,
      movement: movementResult.rows[0],
      stockBefore,
      stockAfter,
      reservedStock,
      availableStock: stockAfter - reservedStock,
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
