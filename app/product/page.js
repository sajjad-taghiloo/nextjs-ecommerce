
import Link from "next/link";
import { getProducts } from "@/lib/api/products";

import ProductCard from "../../components/ProductCart";
import ProductFilters from "../../components/ProductFilters";

export default async function ProductPage({ searchParams }) {
  const products = await getProducts();

  const categories = [
    ...new Set(products.map((product) => product.category)),
  ];

  const params = await searchParams;

  const search = params.search || "";
  const category = params.category || "";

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
    <main className="min-h-screen bg-[#F7F4EE] text-[#49382B]">

      {/* SHOP HERO */}

      <section className="border-b border-[#E9E0D5] bg-[#F0EAE1]">

        <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 sm:py-20 lg:px-16">

          <div className="grid items-end gap-8 md:grid-cols-[1fr_auto]">

            <div>

              <div className="mb-5 flex items-center gap-3">

                <span className="h-px w-9 bg-[#A48669]" />

                <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#A48669]">
                  Curated For You
                </p>

              </div>

              <h1 className="text-4xl font-medium tracking-tight text-[#49382B] sm:text-6xl">
                Our Collection
                <span className="ml-2 font-normal italic text-[#A48669]">
                  .
                </span>
              </h1>

              <p className="mt-5 max-w-lg text-sm leading-8 text-[#8F7D6C]">
                Explore thoughtfully selected products,
                designed to bring quality, simplicity
                and beauty into your everyday life.
              </p>

            </div>


            <div className="flex items-center gap-3 md:pb-2">

              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#DCCDBD] text-lg text-[#8B6E53]">
                ✳
              </div>

              <div>

                <p className="text-2xl font-medium tabular-nums text-[#49382B]">
                  {products.length}
                </p>

                <p className="text-[10px] uppercase tracking-[0.16em] text-[#A08D79]">
                  Selected Products
                </p>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* PRODUCTS SECTION */}

      <section className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-16">

        {/* Search & Filters */}

        <div className="mb-12 rounded-[20px] border border-[#E9E0D5] bg-[#FDFBF7] p-5 shadow-[0_4px_20px_rgba(74,54,38,0.025)] sm:p-7">

          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

            <div>

              <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#A48669]">
                Find Your Favorites
              </p>

              <h2 className="mt-2 text-lg font-semibold text-[#49382B]">
                Discover something special.
              </h2>

            </div>

            <p className="text-xs text-[#A39483]">
              Search and filter our collection
            </p>

          </div>


          <div className="border-t border-[#EEE6DC] pt-5">

            <ProductFilters categories={categories} />

          </div>

        </div>


        {/* Products Header */}

        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">

          <div>

            <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-[#A48669]">
              The Selection
            </p>

            <h2 className="mt-2 text-2xl font-medium tracking-tight text-[#49382B] sm:text-3xl">
              Explore Products
            </h2>

          </div>

          <p className="text-xs text-[#9A8978]">
            Showing{" "}
            <span className="font-semibold text-[#70543F]">
              {filteredProducts.length}
            </span>{" "}
            of {products.length} products
          </p>

        </div>


        {/* Products Grid */}

        {filteredProducts.length > 0 ? (

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

            {filteredProducts.map((product) => (

              <ProductCard
                key={product.id}
                product={product}
              />

            ))}

          </div>

        ) : (

          /* Empty State */

          <div className="rounded-[24px] border border-[#E9E0D5] bg-[#FDFBF7] px-6 py-20 text-center">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F0EAE1] text-2xl text-[#A48669]">
              ⌕
            </div>

            <h3 className="mt-6 text-xl font-medium text-[#49382B]">
              No products found
            </h3>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-[#9A8978]">
              We couldn't find anything matching your search.
              Try another keyword or explore our full collection.
            </p>

            <Link
              href="/product"
              className="mt-7 inline-flex rounded-full bg-[#70543F] px-7 py-3 text-sm font-medium text-[#F8F4ED] transition hover:bg-[#513B2D]"
            >
              View All Products
            </Link>

          </div>

        )}

      </section>

    </main>
  );
}
