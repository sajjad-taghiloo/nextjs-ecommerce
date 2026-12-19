
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import pool from "@/lib/db";
import FavoritesPageClient from "@/components/dashboard/FavoritesPageClient";

export const runtime = "nodejs";

export default async function FavoritesPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const result = await pool.query(
    `SELECT product_id
     FROM user_favorites
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [user.id]
  );

  const productIds = result.rows.map((row) => Number(row.product_id));

  return <FavoritesPageClient initialProductIds={productIds} />;
}
