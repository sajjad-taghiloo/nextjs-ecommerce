"use client";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat("en-US");

export default function TopSellingProducts({ products = [] }) {
  const maxSold = Math.max(
    ...products.map((product) => product.totalSold),
    1
  );

  return (
    <section className="rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] p-5 sm:p-6">
      <div>
        <h2 className="text-lg font-bold text-[#3D3027]">
          Top Selling Products
        </h2>

        <p className="mt-1 text-sm text-[#95897E]">
          Best performing products in this period
        </p>
      </div>

      {products.length === 0 ? (
        <div className="mt-6 rounded-xl bg-[#F7F2EB] px-4 py-12 text-center text-sm text-[#95897E]">
          No product sales found.
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          {products.map((product, index) => {
            const percentage =
              (product.totalSold / maxSold) * 100;

            return (
              <div key={product.productId}>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#F0E8DC] text-xs font-bold text-[#795C45]">
                        {index + 1}
                      </span>

                      <h3 className="truncate text-sm font-semibold text-[#3D3027]">
                        {product.title}
                      </h3>
                    </div>

                    <p className="mt-2 pl-8 text-xs text-[#95897E]">
                      {numberFormatter.format(product.totalSold)} units sold
                    </p>
                  </div>

                  <p className="shrink-0 text-sm font-semibold text-[#76563F]">
                    {currencyFormatter.format(product.grossRevenue)}
                  </p>
                </div>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#F0EAE1]">
                  <div
                    className="h-full rounded-full bg-[#A98768] transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}