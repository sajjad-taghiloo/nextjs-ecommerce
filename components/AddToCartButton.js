
"use client";

import { useState } from "react";
import { useCartStore } from "@/store/cartStore";

export default function AddToCartButton({ product }) {
  const setItems = useCartStore((state) => state.setItems);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleAddToCart() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: product.id,
          quantity: 1,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to add product");
      }

      // دریافت مجدد سبد خرید از دیتابیس
      const cartResponse = await fetch("/api/cart", {
        method: "GET",
        cache: "no-store",
      });

      const cartData = await cartResponse.json();

      if (!cartResponse.ok || !cartData.success) {
        throw new Error(
          cartData.error || "Unable to synchronize cart"
        );
      }

      setItems(cartData.items);

    } catch (error) {
      console.error("Add to cart error:", error);

      setError(
        error.message === "Authentication required"
          ? "برای افزودن محصول ابتدا وارد حساب کاربری شوید."
          : "افزودن محصول به سبد خرید انجام نشد."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-5 w-full">
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={loading}
        className="w-full rounded-xl bg-zinc-900 py-3 text-sm font-medium text-white transition hover:bg-zinc-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Adding..." : "Add to Cart"}
      </button>

      {error && (
        <p className="mt-2 text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
