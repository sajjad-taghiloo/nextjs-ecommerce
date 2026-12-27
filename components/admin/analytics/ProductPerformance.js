"use client";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat("en-US");

function ProductList({ title, description, products, type }) {
  return (
    <div className="rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] p-5">
      <div>
        <h3 className="font-bold text-[#3D3027]">
          {title}
        </h3>

        <p className="mt-1 text-xs text-[#95897E]">
          {description}
        </p>
      </div>

      {products.length === 0 ? (
        <div className="mt-5 rounded-xl bg-[#F7F2EB] p-6 text-center text-sm text-[#95897E]">
          No products found.
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {products.map((product, index) => (
            <div
              key={product.productId}
              className="flex items-start justify-between gap-3 border-b border-[#F0EAE1] pb-4 last:border-0 last:pb-0"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F0E8DC] text-xs font-bold text-[#795C45]">
                  {index + 1}
                </span>

                <div className="min-w-0">
                  <p className="line-clamp-2 text-sm font-semibold text-[#3D3027]">
                    {product.title}
                  </p>

                  <p className="mt-1 text-xs text-[#95897E]">
                    {type === "unsold"
                      ? `Stock: ${numberFormatter.format(product.stock)}`
                      : `${numberFormatter.format(product.totalSold)} units sold`}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                {type === "revenue" ? (
                  <p className="text-sm font-semibold text-[#76563F]">
                    {currencyFormatter.format(product.grossRevenue)}
                  </p>
                ) : type === "unsold" ? (
                  <span className="rounded-lg bg-red-50 px-2 py-1 text-xs font-medium text-red-600">
                    No sales
                  </span>
                ) : (
                  <p className="text-sm font-semibold text-[#76563F]">
                    {numberFormatter.format(product.totalSold)}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ProductPerformance({ data }) {
  if (!data) return null;

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-[#3D3027]">
          Product Performance
        </h2>

        <p className="mt-1 text-sm text-[#95897E]">
          Sales performance and inventory overview
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] p-5">
          <p className="text-sm text-[#95897E]">
            Active Products
          </p>

          <p className="mt-2 text-3xl font-bold text-[#3D3027]">
            {numberFormatter.format(data.totalActiveProducts)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] p-5">
          <p className="text-sm text-[#95897E]">
            Products Without Sales
          </p>

          <p className="mt-2 text-3xl font-bold text-red-600">
            {numberFormatter.format(data.unsoldProductsCount)}
          </p>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <ProductList
          title="Highest Revenue"
          description="Products generating the most revenue"
          products={data.highestRevenueProducts || []}
          type="revenue"
        />

        <ProductList
          title="Lowest Selling"
          description="Products with the fewest units sold"
          products={data.lowestSellingProducts || []}
          type="low"
        />

        <ProductList
          title="No Sales"
          description="Active products without sales in this period"
          products={data.unsoldProducts || []}
          type="unsold"
        />
      </div>
    </section>
  );
}