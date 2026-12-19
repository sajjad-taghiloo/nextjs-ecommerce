
"use client";

import { useEffect, useState } from "react";

export default function FavoriteButton({ productId }) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadFavorites() {
      try {
        const response = await fetch("/api/favorites");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "دریافت علاقه‌مندی‌ها ناموفق بود.");
        }

        if (!cancelled) {
          setIsFavorite(
            data.favorites.some(
              (item) => Number(item.product_id) === Number(productId)
            )
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "خطا در دریافت علاقه‌مندی‌ها.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadFavorites();

    return () => {
      cancelled = true;
    };
  }, [productId]);

  async function toggleFavorite() {
    if (isSaving || isLoading) return;

    setIsSaving(true);
    setError("");

    try {
      const response = await fetch("/api/favorites", {
        method: isFavorite ? "DELETE" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ productId }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "تغییر علاقه‌مندی ناموفق بود.");
      }

      setIsFavorite(!isFavorite);
    } catch (err) {
      setError(err.message || "خطا در تغییر علاقه‌مندی.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="absolute right-4 top-4 z-10">
      <button
        type="button"
        onClick={toggleFavorite}
        disabled={isLoading || isSaving}
        aria-label={
          isFavorite ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"
        }
        aria-pressed={isFavorite}
        title={
          isFavorite ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"
        }
        className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-md transition hover:scale-110 disabled:cursor-wait disabled:opacity-60"
      >
        <svg
          viewBox="0 0 24 24"
          width="21"
          height="21"
          fill={isFavorite ? "#E11D48" : "none"}
          stroke={isFavorite ? "#E11D48" : "#52525B"}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
        </svg>
      </button>

      {error && (
        <p
          role="status"
          className="absolute right-0 top-12 w-48 rounded-lg bg-white p-2 text-xs text-rose-600 shadow-lg"
        >
          {error}
        </p>
      )}
    </div>
  );
}
