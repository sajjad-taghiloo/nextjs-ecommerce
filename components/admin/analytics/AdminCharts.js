"use client";

import { useMemo, useState } from "react";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("en-US");

export default function AdminCharts({ data = [] }) {
  const [metric, setMetric] = useState("revenue");

  const chartData = useMemo(() => {
    return data.map((item) => ({
      ...item,
      value:
        metric === "revenue"
          ? Number(item.revenue)
          : Number(item.orders),
    }));
  }, [data, metric]);

  const maxValue = Math.max(
    ...chartData.map((item) => item.value),
    1
  );

  const total = chartData.reduce(
    (sum, item) => sum + item.value,
    0
  );

  const formatValue = (value) => {
    return metric === "revenue"
      ? currencyFormatter.format(value)
      : numberFormatter.format(value);
  };

  return (
    <section className="rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-[#3D3027]">
            Performance Overview
          </h2>

          <p className="mt-1 text-sm text-[#95897E]">
            Monthly store performance
          </p>
        </div>

        <div className="flex w-fit rounded-xl bg-[#F0EAE1] p-1">
          <button
            type="button"
            onClick={() => setMetric("revenue")}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              metric === "revenue"
                ? "bg-[#76563F] text-white shadow-sm"
                : "text-[#77695E] hover:text-[#3D3027]"
            }`}
          >
            Revenue
          </button>

          <button
            type="button"
            onClick={() => setMetric("orders")}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              metric === "orders"
                ? "bg-[#76563F] text-white shadow-sm"
                : "text-[#77695E] hover:text-[#3D3027]"
            }`}
          >
            Orders
          </button>
        </div>
      </div>

      <div className="mt-6">
        <p className="text-sm text-[#95897E]">
          Total for selected period
        </p>

        <p className="mt-1 text-2xl font-bold text-[#3D3027]">
          {formatValue(total)}
        </p>
      </div>

      {chartData.length === 0 ? (
        <div className="mt-8 rounded-xl bg-[#F7F2EB] px-4 py-12 text-center text-sm text-[#95897E]">
          No chart data available.
        </div>
      ) : (
        <div className="mt-8">
         <div
  dir="ltr"
  className="flex h-64 items-end gap-2 border-b border-[#EAE1D5] pb-2 sm:gap-4"
>
            {chartData.map((item) => {
              const height = Math.max(
                (item.value / maxValue) * 100,
                item.value > 0 ? 3 : 0
              );

              return (
                <div
                  key={item.monthKey}
                  className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                >
                  <div className="relative flex h-full w-full items-end justify-center">
                    <div className="pointer-events-none absolute bottom-full z-10 mb-2 hidden whitespace-nowrap rounded-lg bg-[#3D3027] px-3 py-2 text-xs text-white shadow-lg group-hover:block">
                      {item.month}: {formatValue(item.value)}
                    </div>

                    <div
                      title={`${item.month}: ${formatValue(item.value)}`}
                      className="w-full max-w-12 rounded-t-lg bg-[#A98768] transition-all duration-300 hover:bg-[#76563F]"
                      style={{
                        height: `${height}%`,
                        minHeight: item.value > 0 ? "4px" : "0",
                      }}
                    />
                  </div>

                  <span className="mt-3 text-[10px] text-[#95897E] sm:text-xs">
                    {item.month}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}