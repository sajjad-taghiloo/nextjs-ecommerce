
"use client";

import Image from "next/image";
import { useState } from "react";
import { useCartStore } from "@/store/cartStore";

export default function CartItem({ item }) {
  const setItems = useCartStore((state) => state.setItems);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function updateQuantity(newQuantity) {
    if (loading) return;

    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/cart", {
        method: newQuantity === 0 ? "DELETE" : "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          newQuantity === 0
            ? { productId: item.id }
            : {
                productId: item.id,
                quantity: newQuantity,
              }
        ),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to update cart");
      }

      // Update Zustand only after successful server response
      if (newQuantity === 0) {
        setItems(
          useCartStore
            .getState()
            .items.filter(
              (cartItem) => cartItem.id !== item.id
            )
        );
      } else {
        setItems(
          useCartStore
            .getState()
            .items.map((cartItem) =>
              cartItem.id === item.id
                ? {
                    ...cartItem,
                    quantity: newQuantity,
                  }
                : cartItem
            )
        );
      }

    } catch (error) {
      console.error("Update cart error:", error);
      setError("تغییر سبد خرید انجام نشد؛ دوباره تلاش کن.");
    } finally {
      setLoading(false);
    }
  }

  const itemTotal = item.price * item.quantity;

  return (
    <article className="flex gap-5 border-b border-zinc-200 py-6">
      <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-zinc-50">
        <Image
          src={item.image}
          alt={item.title}
          fill
          sizes="112px"
          className="object-contain p-4"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            {item.category}
          </p>

          <h2 className="mt-1 line-clamp-2 text-sm font-semibold leading-6 text-zinc-900">
            {item.title}
          </h2>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center rounded-lg border border-zinc-200">
            <button
              type="button"
              onClick={() => updateQuantity(item.quantity - 1)}
              disabled={loading}
              className="flex h-9 w-9 items-center justify-center text-lg text-zinc-600 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label={`Decrease quantity of ${item.title}`}
            >
              −
            </button>

            <span className="flex h-9 min-w-10 items-center justify-center border-x border-zinc-200 text-sm font-medium">
              {loading ? "..." : item.quantity}
            </span>

            <button
              type="button"
              onClick={() => updateQuantity(item.quantity + 1)}
              disabled={loading || item.quantity >= 100}
              className="flex h-9 w-9 items-center justify-center text-lg text-zinc-600 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label={`Increase quantity of ${item.title}`}
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={() => updateQuantity(0)}
            disabled={loading}
            className="text-xs font-medium text-red-500 transition hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Remove
          </button>
        </div>

        {error && (
          <p className="mt-2 text-xs text-red-500">
            {error}
          </p>
        )}
      </div>

      <div className="shrink-0 text-right">
        <p className="text-xs text-zinc-400">
          ${item.price.toFixed(2)} × {item.quantity}
        </p>

        <p className="mt-1 text-lg font-bold text-zinc-900">
          ${itemTotal.toFixed(2)}
        </p>
      </div>
    </article>
  );
}
