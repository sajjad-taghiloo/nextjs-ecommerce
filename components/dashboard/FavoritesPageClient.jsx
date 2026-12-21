
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

export default function FavoritesPageClient({ initialProductIds }) {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      try {
        if (initialProductIds.length === 0) {
          setProducts([]);
          return;
        }

        const responses = await Promise.all(
          initialProductIds.map(async (id) => {
            const response = await fetch(
              `https://fakestoreapi.com/products/${id}`
            );

            if (!response.ok) {
              throw new Error("دریافت اطلاعات محصولات ناموفق بود.");
            }

            return response.json();
          })
        );

        if (!cancelled) {
          setProducts(responses);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "خطا در دریافت محصولات.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, [initialProductIds]);

  async function removeFavorite(productId) {
    setRemovingId(productId);
    setError("");

    try {
      const response = await fetch("/api/favorites", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ productId }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "حذف محصول ناموفق بود.");
      }

      setProducts((current) =>
        current.filter((product) => product.id !== productId)
      );
    } catch (err) {
      setError(err.message || "خطا در حذف محصول.");
    } finally {
      setRemovingId(null);
    }
  }

  if (isLoading) {
    return (
      <section className="flex flex-col items-center justify-center rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] px-5 py-16 text-center">
        <div className="mb-5 h-9 w-9 animate-spin rounded-full border-2 border-[#EAE1D5] border-t-[#70543F]" />

        <p className="text-sm text-[#8D7B6A]">
          در حال بارگذاری علاقه‌مندی‌ها...
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-7">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-5">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-[#A48669]">
            <span className="h-px w-6 bg-[#A48669]" />
            MY COLLECTION
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-[#49382B] sm:text-3xl">
            علاقه‌مندی‌های من
          </h1>

          <p className="mt-2 text-sm leading-7 text-[#8D7B6A]">
            محصولاتی که برای خرید بعدی ذخیره کرده‌اید.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#EAE1D5] bg-[#FDFBF7] px-4 py-3">
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            className="text-[#A48669]"
            aria-hidden="true"
          >
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
          </svg>

          <span className="text-sm font-semibold text-[#49382B]">
            {products.length}
          </span>

          <span className="text-xs text-[#8D7B6A]">
            محصول
          </span>
        </div>
      </header>

      {/* Error */}
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
        >
          {error}
        </p>
      )}

      {/* Empty State */}
      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DCCFC0] bg-[#FDFBF7] px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F0EAE1] text-[#70543F]">
            <svg
              viewBox="0 0 24 24"
              width="29"
              height="29"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
            </svg>
          </div>

          <h2 className="mt-6 text-lg font-semibold text-[#49382B]">
            هنوز محصولی ذخیره نکرده‌اید
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[#8D7B6A]">
            به فروشگاه بروید و با انتخاب قلب محصولات، آن‌ها را در این قسمت نگه دارید.
          </p>

          <Link
            href="/shop"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#49382B] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#513B2D]"
          >
            مشاهده فروشگاه
            <span>←</span>
          </Link>
        </div>
      ) : (
        /* Products Grid */
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <article
              key={product.id}
              className="group overflow-hidden rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] transition duration-300 hover:-translate-y-1 hover:border-[#DCCFC0] hover:shadow-[0_14px_35px_rgba(73,56,43,0.08)]"
            >
              {/* Product Image */}
              <Link
                href={`/product/${product.id}`}
                className="relative flex h-56 items-center justify-center overflow-hidden bg-[#F0EAE1] p-7"
              >
                <div className="relative h-full w-full transition duration-500 group-hover:scale-105">
                  <Image
                    src={product.image}
                    alt={product.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    className="object-contain"
                  />
                </div>
              </Link>

              {/* Product Details */}
              <div className="space-y-5 p-5">
                <Link
                  href={`/product/${product.id}`}
                  className="block"
                >
                  <p className="line-clamp-2 min-h-12 text-sm font-semibold leading-6 text-[#49382B] transition group-hover:text-[#70543F]">
                    {product.title}
                  </p>
                </Link>

                <div className="flex items-center justify-between gap-3 border-t border-[#EAE1D5] pt-4">
                  <div>
                    <p className="mb-1 text-[10px] text-[#A48669]">
                      PRICE
                    </p>

                    <span className="text-lg font-semibold text-[#49382B]">
                      ${product.price}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFavorite(product.id)}
                    disabled={removingId === product.id}
                    className="rounded-xl border border-[#E8D6D1] px-3 py-2.5 text-xs font-medium text-[#A45F52] transition hover:border-[#D8B6AD] hover:bg-[#FBF1EE] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {removingId === product.id
                      ? "در حال حذف..."
                      : "حذف از علاقه‌مندی‌ها"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
