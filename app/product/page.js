
import Link from "next/link";
import { getProducts } from "@/lib/api/products";

import ProductCard from "../../components/ProductCart";
import ProductFilters from "../../components/ProductFilters";

export const dynamic = "force-dynamic";

export default async function ProductPage({ searchParams }) {
  const products = await getProducts();

  const categories = [
    ...new Set(products.map((product) => product.category)),
  ];

  const params = await searchParams;

  const search = params?.search || "";
  const category = params?.category || "";

  const filteredProducts = products.filter((product) => {
    const title = product.title.toLowerCase();
    const productCategory = product.category.toLowerCase();
    const searchValue = search.toLowerCase();
    const categoryValue = category.toLowerCase();

    const matchesSearch =
      title.includes(searchValue) ||
      productCategory.includes(searchValue);

    const matchesCategory =
      !categoryValue ||
      productCategory === categoryValue;

    return matchesSearch && matchesCategory;
  });

  return (
    <main
      dir="ltr"
      className="min-h-screen bg-[#F7F4EE] text-[#49382B]"
    >
      <div className="mx-auto max-w-[1440px] px-5 py-5 sm:px-8 lg:px-12 lg:py-7">

        {/* PAGE HEADER */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#EAE1D5] pb-5">

          <div>
            <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.25em] text-[#A48669]">
              Curated Collection
            </p>

            <h1 className="text-2xl font-medium tracking-tight text-[#49382B] sm:text-3xl">
              Discover Our Collection
              <span className="ml-1 italic text-[#A48669]">.</span>
            </h1>

            <p className="mt-1.5 text-xs text-[#948372]">
              Find something special for your everyday life.
            </p>
          </div>

          <div className="text-right">
            <p className="text-2xl font-medium tabular-nums">
              {products.length.toString().padStart(2, "0")}
            </p>
            <p className="text-[9px] uppercase tracking-widest text-[#A48669]">
              Total Products
            </p>
          </div>

        </div>

        {/* SHOP LAYOUT */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_250px] lg:gap-8">

          {/* PRODUCTS AREA */}
          <section className="min-w-0">

            {/* SEARCH BAR */}
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

              <div className="w-full sm:max-w-[420px]">
                <ProductFilters categories={categories} />
              </div>

              <p className="shrink-0 text-[11px] text-[#9A8978]">
                Showing{" "}
                <span className="font-semibold text-[#70543F]">
                  {filteredProducts.length}
                </span>
                {" "}of {products.length} products
              </p>

            </div>

            {/* PRODUCTS GRID */}
            {filteredProducts.length > 0 ? (

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">

                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                  />
                ))}

              </div>

            ) : (

              <div className="rounded-2xl border border-[#E9E0D5] bg-[#FDFBF7] px-5 py-16 text-center">

                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F0EAE1] text-2xl text-[#A48669]">
                  ⌕
                </div>

                <h3 className="mt-5 text-lg font-semibold text-[#49382B]">
                  No products found
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-xs leading-7 text-[#9A8978]">
                  We couldn't find anything matching your search.
                  Try another keyword or explore our full collection.
                </p>

                <Link
                  href="/product"
                  className="mt-6 inline-flex rounded-full bg-[#70543F] px-6 py-3 text-xs font-medium text-white transition hover:bg-[#513B2D]"
                >
                  View All Products
                </Link>

              </div>

            )}

          </section>

          {/* RIGHT SIDEBAR */}
          <aside className="order-first lg:order-last lg:sticky lg:top-24">

            <div className="rounded-2xl border border-[#E9E0D5] bg-[#FDFBF7] p-5 shadow-[0_3px_15px_rgba(74,54,38,0.025)]">

              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-[#A48669]">
                    Refine
                  </p>
                  <h2 className="mt-1 text-base font-semibold text-[#49382B]">
                    Filters
                  </h2>
                </div>

                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F0EAE1] text-[#70543F]">
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >
                    <path d="M4 7h16M7 12h10m-7 5h4" />
                  </svg>
                </span>
              </div>

              <div className="border-t border-[#EEE6DC] pt-4">
                <p className="mb-3 text-xs font-semibold text-[#49382B]">
                  Categories
                </p>

                <div className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
                  <Link
                    href="/product"
                    className={`rounded-lg px-3 py-2 text-xs transition ${
                      !category
                        ? "bg-[#70543F] font-medium text-white"
                        : "text-[#70543F] hover:bg-[#F0EAE1]"
                    }`}
                  >
                    All Products
                  </Link>

                  {categories.map((item) => {
                    const active =
                      category.toLowerCase() === item.toLowerCase();

                    return (
                      <Link
                        key={item}
                        href={`/product?category=${encodeURIComponent(item)}`}
                        className={`rounded-lg px-3 py-2 text-xs transition ${
                          active
                            ? "bg-[#70543F] font-medium text-white"
                            : "text-[#70543F] hover:bg-[#F0EAE1]"
                        }`}
                      >
                        {item}
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 border-t border-[#EEE6DC] pt-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#49382B]">
                    Availability
                  </p>
                  <span className="text-[10px] text-[#A08D79]">
                    All products
                  </span>
                </div>

                <p className="mt-2 text-[11px] leading-6 text-[#9A8978]">
                  Browse the complete collection and discover available items.
                </p>
              </div>

              {(search || category) && (
                <Link
                  href="/product"
                  className="mt-5 flex w-full items-center justify-center rounded-full border border-[#DCCDBD] py-2.5 text-xs font-medium text-[#70543F] transition hover:bg-[#F0EAE1]"
                >
                  Clear All Filters
                </Link>
              )}

            </div>

          </aside>

        </div>
      </div>
    </main>
  );
}
