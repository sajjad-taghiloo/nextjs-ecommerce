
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
    <article className="flex flex-col gap-4 border-b border-[#EAE1D5] py-6 last:border-b-0 sm:flex-row sm:items-center sm:gap-5">

      <div className="flex min-w-0 flex-1 gap-4">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#F0EAE1] sm:h-28 sm:w-28">
          <Image
            src={item.image}
            alt={item.title}
            fill
            sizes="112px"
            className="object-contain p-4"
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-center">
          <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A48669]">
            {item.category}
          </p>

          <h2 className="line-clamp-2 text-sm font-semibold leading-6 text-[#49382B] sm:text-base">
            {item.title}
          </h2>

          <p className="mt-2 text-xs text-[#9A8B7D]">
            ${item.price.toFixed(2)} × {item.quantity}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 sm:justify-end sm:gap-7">

        <div className="flex flex-col items-start sm:items-end">
          <span className="text-[10px] font-medium uppercase tracking-wider text-[#A48669]">
            Total
          </span>

          <p className="mt-1 text-lg font-bold tabular-nums text-[#49382B]">
            ${itemTotal.toFixed(2)}
          </p>
        </div>

        <div className="flex items-center rounded-xl border border-[#E3D8CA] bg-[#F7F4EE]">

          <button
            type="button"
            onClick={() => updateQuantity(item.quantity - 1)}
            disabled={loading}
            className="flex h-9 w-9 items-center justify-center rounded-l-xl text-lg text-[#70543F] transition hover:bg-[#EAE1D5] disabled:cursor-not-allowed disabled:opacity-40"
            aria-label={`Decrease quantity of ${item.title}`}
          >
            −
          </button>

          <span className="flex h-9 min-w-10 items-center justify-center border-x border-[#E3D8CA] text-sm font-semibold tabular-nums text-[#49382B]">
            {loading ? "..." : item.quantity}
          </span>

          <button
            type="button"
            onClick={() => updateQuantity(item.quantity + 1)}
            disabled={loading || item.quantity >= 100}
            className="flex h-9 w-9 items-center justify-center rounded-r-xl text-lg text-[#70543F] transition hover:bg-[#EAE1D5] disabled:cursor-not-allowed disabled:opacity-40"
            aria-label={`Increase quantity of ${item.title}`}
          >
            +
          </button>
        </div>

        <button
          type="button"
          onClick={() => updateQuantity(0)}
          disabled={loading}
          className="text-xs font-medium text-[#A47769] transition hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Remove
        </button>
      </div>

      {error && (
        <p className="text-xs text-red-600 sm:absolute sm:mt-0">
          {error}
        </p>
      )}

    </article>
  );
}
