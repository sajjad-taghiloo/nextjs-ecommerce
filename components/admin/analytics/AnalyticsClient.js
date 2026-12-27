
"use client";

import { useState } from "react";

import useAnalytics from "./useAnalytics";
import AnalyticsStats from "./AnalyticsStats";
import AdminCharts from "./AdminCharts";
import TopSellingProducts from "./TopSellingProducts";
import OrderStatusBreakdown from "./OrderStatusBreakdown";
import ProductPerformance from "./ProductPerformance";

const periods = [
  {
    label: "Last 3 Months",
    value: "three",
  },
  {
    label: "Last 6 Months",
    value: "six",
  },
  {
    label: "Last 12 Months",
    value: "year",
  },
];

export default function AnalyticsClient() {
  const [period, setPeriod] = useState("year");

  const {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useAnalytics(period);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#3D3027]">
            Analytics
          </h1>

          <p className="mt-1 text-sm text-[#95897E]">
            Monitor your store performance and sales.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
            className="rounded-xl border border-[#EAE1D5] bg-[#FDFBF7] px-4 py-3 text-sm text-[#59483A] outline-none transition focus:border-[#A98768]"
          >
            {periods.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="rounded-xl bg-[#76563F] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#624631] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isFetching ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Initial Loading */}
      {isLoading && !data && (
        <div className="rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] px-6 py-16 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#EAE1D5] border-t-[#76563F]" />

          <p className="mt-4 text-sm text-[#95897E]">
            Loading analytics...
          </p>
        </div>
      )}

      {/* Error */}
      {error && !data && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-semibold text-red-700">
            Failed to load analytics
          </h2>

          <p className="mt-2 text-sm text-red-600">
            {error.message || "Something went wrong."}
          </p>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Analytics Data */}
      {data && (
        <div className="space-y-6">
          {/* Background Fetching */}
          {isFetching && (
            <p className="text-right text-xs text-[#95897E]">
              Updating analytics...
            </p>
          )}

          {/* Refresh Error */}
          {error && (
            <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-700">
              Refresh failed. Showing the last successfully loaded data.
            </p>
          )}

          {/* Statistics */}
          <AnalyticsStats
            stats={data.stats}
            comparison={data.comparison}
          />

          {/* Revenue Chart */}
          <AdminCharts data={data.monthlyData} />

          {/* Order Status */}
          <OrderStatusBreakdown
            data={data.orderStatusData}
          />

          {/* Top Selling Products */}
          <TopSellingProducts
            products={data.topProducts}
          />

          {/* Product Performance */}
          <ProductPerformance
            data={data.productPerformance}
          />
        </div>
      )}
    </div>
  );
}
