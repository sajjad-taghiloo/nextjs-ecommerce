
import nextEnv from "@next/env";


import axios from "axios";
import pg from "pg";


const { loadEnvConfig } = nextEnv;

const { Pool } = pg;

// Load environment variables from .env.local
loadEnvConfig(process.cwd());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 1,
});

async function seedProducts() {
  const client = await pool.connect();

  try {
    console.log("Fetching products from Fake Store API...");

    const response = await axios.get(
      "https://fakestoreapi.com/products",
      {
        timeout: 15000,
      }
    );

    const products = response.data;

    if (!Array.isArray(products) || products.length === 0) {
      throw new Error("No products received from Fake Store API.");
    }

    console.log(`Received ${products.length} products.`);

    await client.query("BEGIN");

    let insertedCount = 0;
    let skippedCount = 0;

    for (const product of products) {
      // Validate required fields
      if (
        !Number.isInteger(product.id) ||
        !product.title ||
        !product.category ||
        !Number.isFinite(Number(product.price)) ||
        Number(product.price) < 0
      ) {
        throw new Error(
          `Invalid product data received. Product ID: ${product.id}`
        );
      }

      const sku = `PRD-${String(product.id).padStart(5, "0")}`;

      const ratingRate = product.rating?.rate ?? null;
      const ratingCount = product.rating?.count ?? 0;

      if (
        ratingRate !== null &&
        (!Number.isFinite(Number(ratingRate)) ||
          Number(ratingRate) < 0 ||
          Number(ratingRate) > 5)
      ) {
        throw new Error(`Invalid rating for product ${product.id}`);
      }

      if (
        !Number.isInteger(Number(ratingCount)) ||
        Number(ratingCount) < 0
      ) {
        throw new Error(`Invalid rating count for product ${product.id}`);
      }

      const result = await client.query(
        `
        INSERT INTO products (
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
          is_active
        )
        VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, TRUE
        )
        ON CONFLICT (id) DO NOTHING
        RETURNING id
        `,
        [
          product.id,
          sku,
          product.title,
          product.description ?? null,
          Number(product.price),
          product.category,
          product.image ?? null,
          20,
          ratingRate,
          Number(ratingCount),
        ]
      );

      if (result.rowCount > 0) {
        insertedCount++;
      } else {
        skippedCount++;
      }
    }

    // Keep the identity sequence ahead of the largest inserted ID
    await client.query(`
      SELECT setval(
        pg_get_serial_sequence('products', 'id'),
        COALESCE((SELECT MAX(id) FROM products), 1),
        EXISTS(SELECT 1 FROM products)
      )
    `);

    await client.query("COMMIT");

    console.log("--------------------------------");
    console.log("Product seeding completed.");
    console.log(`Inserted: ${insertedCount}`);
    console.log(`Skipped: ${skippedCount}`);
    console.log("--------------------------------");
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Product seeding failed:");
    console.error(error.message);

    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seedProducts();
