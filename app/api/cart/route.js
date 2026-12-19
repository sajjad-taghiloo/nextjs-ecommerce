
import { getCurrentUser } from "@/lib/auth";
import pool from "@/lib/db";
import { getProductById } from "@/lib/api/products";

// GET: Retrieve authenticated user's cart
export async function GET() {
  try {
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

    const cartResult = await pool.query(
      `
      SELECT id
      FROM carts
      WHERE user_id = $1
      `,
      [user.id]
    );

    if (cartResult.rows.length === 0) {
      return Response.json({
        success: true,
        items: [],
      });
    }

    const cartId = cartResult.rows[0].id;

    const itemsResult = await pool.query(
      `
      SELECT product_id, quantity
      FROM cart_items
      WHERE cart_id = $1
      ORDER BY id ASC
      `,
      [cartId]
    );

    const items = await Promise.all(
      itemsResult.rows.map(async (item) => {
        const product = await getProductById(item.product_id);

        if (
          !product ||
          product.id !== item.product_id ||
          typeof product.title !== "string" ||
          typeof product.price !== "number" ||
          !Number.isFinite(product.price) ||
          product.price < 0
        ) {
          throw new Error(
            `Invalid product data: ${item.product_id}`
          );
        }

        return {
          id: product.id,
          title: product.title,
          price: product.price,
          image:
            typeof product.image === "string"
              ? product.image
              : "",
          category:
            typeof product.category === "string"
              ? product.category
              : "",
          quantity: item.quantity,
        };
      })
    );

    return Response.json({
      success: true,
      items,
    });

  } catch (error) {
    console.error("Get cart error:", error);

    return Response.json(
      {
        success: false,
        error: "Unable to retrieve cart",
      },
      { status: 500 }
    );
  }
}

// POST: Add product to cart
export async function POST(request) {
  let client;
  let transactionStarted = false;

  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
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

    const productId = Number(body.productId);

    const quantity =
      body.quantity === undefined
        ? 1
        : Number(body.quantity);

    if (
      !Number.isSafeInteger(productId) ||
      productId <= 0 ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > 100
    ) {
      return Response.json(
        { success: false, error: "Invalid product ID or quantity" },
        { status: 400 }
      );
    }

    const product = await getProductById(productId);

    if (!product || product.id !== productId) {
      return Response.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    client = await pool.connect();

    await client.query("BEGIN");
    transactionStarted = true;

    const cartResult = await client.query(
      `
      INSERT INTO carts (user_id)
      VALUES ($1)
      ON CONFLICT (user_id)
      DO UPDATE SET updated_at = NOW()
      RETURNING id
      `,
      [user.id]
    );

    const cartId = cartResult.rows[0].id;

    const itemResult = await client.query(
      `
      INSERT INTO cart_items (cart_id, product_id, quantity)
      VALUES ($1, $2, $3)
      ON CONFLICT (cart_id, product_id)
      DO UPDATE SET
        quantity = LEAST(
          cart_items.quantity + EXCLUDED.quantity,
          100
        )
      RETURNING product_id, quantity
      `,
      [cartId, productId, quantity]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return Response.json({
      success: true,
      message: "Product added to cart",
      item: itemResult.rows[0],
    });

  } catch (error) {
    if (client && transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Cart rollback error:", rollbackError);
      }
    }

    console.error("Add to cart error:", error);

    return Response.json(
      { success: false, error: "Unable to add product to cart" },
      { status: 500 }
    );

  } finally {
    client?.release();
  }
}

// PATCH: Update product quantity
export async function PATCH(request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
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

    const productId = Number(body.productId);
    const quantity = Number(body.quantity);

    if (
      !Number.isSafeInteger(productId) ||
      productId <= 0 ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > 100
    ) {
      return Response.json(
        { success: false, error: "Invalid product ID or quantity" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `
      UPDATE cart_items AS ci
      SET quantity = $3
      FROM carts AS c
      WHERE ci.cart_id = c.id
        AND c.user_id = $1
        AND ci.product_id = $2
      RETURNING ci.product_id, ci.quantity
      `,
      [user.id, productId, quantity]
    );

    if (result.rowCount === 0) {
      return Response.json(
        { success: false, error: "Cart item not found" },
        { status: 404 }
      );
    }

    await pool.query(
      `
      UPDATE carts
      SET updated_at = NOW()
      WHERE user_id = $1
      `,
      [user.id]
    );

    return Response.json({
      success: true,
      item: result.rows[0],
    });

  } catch (error) {
    console.error("Update cart item error:", error);

    return Response.json(
      { success: false, error: "Unable to update cart item" },
      { status: 500 }
    );
  }
}

// DELETE: Remove product from cart
export async function DELETE(request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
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

    const productId = Number(body.productId);

    if (
      !Number.isSafeInteger(productId) ||
      productId <= 0
    ) {
      return Response.json(
        { success: false, error: "Invalid product ID" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `
      DELETE FROM cart_items AS ci
      USING carts AS c
      WHERE ci.cart_id = c.id
        AND c.user_id = $1
        AND ci.product_id = $2
      RETURNING ci.product_id
      `,
      [user.id, productId]
    );

    if (result.rowCount === 0) {
      return Response.json(
        { success: false, error: "Cart item not found" },
        { status: 404 }
      );
    }

    await pool.query(
      `
      UPDATE carts
      SET updated_at = NOW()
      WHERE user_id = $1
      `,
      [user.id]
    );

    return Response.json({
      success: true,
      message: "Product removed from cart",
    });

  } catch (error) {
    console.error("Remove cart item error:", error);

    return Response.json(
      { success: false, error: "Unable to remove product from cart" },
      { status: 500 }
    );
  }
}
