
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
      <section className="rounded-2xl border border-[#263650] bg-[#0B1426] p-8 text-center text-sm text-[#9BA8BD]">
        در حال بارگذاری علاقه‌مندی‌ها...
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#F0F2F7]">
            علاقه‌مندی‌های من
          </h1>
          <p className="mt-2 text-sm text-[#9BA8BD]">
            محصولاتی که برای خرید بعدی ذخیره کرده‌اید
          </p>
        </div>

        <span className="rounded-full border border-[#C6A45B]/25 bg-[#C6A45B]/[0.08] px-3 py-1.5 text-sm text-[#D9BC78]">
          {products.length} محصول
        </span>
      </header>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-300"
        >
          {error}
        </p>
      )}

      {products.length === 0 ? (
        <div className="rounded-2xl border border-[#263650] bg-[#0B1426] px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#C6A45B]/20 bg-[#C6A45B]/[0.08] text-[#D9BC78]">
            <svg
              viewBox="0 0 24 24"
              width="26"
              height="26"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
            </svg>
          </div>

          <h2 className="mt-5 text-lg font-semibold text-[#F0F2F7]">
            هنوز محصولی ذخیره نکرده‌اید
          </h2>

          <p className="mt-2 text-sm leading-7 text-[#9BA8BD]">
            به فروشگاه بروید و با انتخاب قلب محصولات، آن‌ها را اینجا نگه دارید.
          </p>

          <Link
            href="/shop"
            className="mt-6 inline-flex rounded-xl bg-[#C6A45B] px-5 py-3 text-sm font-semibold text-[#0B1426] transition hover:bg-[#D9BC78]"
          >
            مشاهده فروشگاه
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <article
              key={product.id}
              className="overflow-hidden rounded-2xl border border-[#263650] bg-[#0B1426]"
            >
              <Link
                href={`/product/${product.id}`}
                className="flex h-52 items-center justify-center bg-white p-6"
              >
                <div className="relative h-full w-full">
                  <Image
                    src={product.image}
                    alt={product.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    className="object-contain"
                  />
                </div>
              </Link>

              <div className="space-y-4 p-4">
                <p className="line-clamp-2 min-h-12 text-sm font-semibold leading-6 text-[#F0F2F7]">
                  {product.title}
                </p>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-lg font-bold text-[#D9BC78]">
                    ${product.price}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeFavorite(product.id)}
                    disabled={removingId === product.id}
                    className="rounded-lg border border-rose-400/20 px-3 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/10 disabled:opacity-50"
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
