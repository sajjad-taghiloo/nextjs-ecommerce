
"use client";

import { useState } from "react";
import AdminStatCard from "@/components/admin/AdminStatCard";

const monthlyData = [
  { month: "Jan", revenue: 3200, orders: 42 },
  { month: "Feb", revenue: 4100, orders: 51 },
  { month: "Mar", revenue: 3600, orders: 47 },
  { month: "Apr", revenue: 5200, orders: 64 },
  { month: "May", revenue: 4700, orders: 59 },
  { month: "Jun", revenue: 6100, orders: 78 },
  { month: "Jul", revenue: 5800, orders: 72 },
  { month: "Aug", revenue: 7200, orders: 89 },
  { month: "Sep", revenue: 6800, orders: 83 },
  { month: "Oct", revenue: 8100, orders: 96 },
  { month: "Nov", revenue: 7600, orders: 91 },
  { month: "Dec", revenue: 9400, orders: 112 },
];

const topProducts = [
  { name: "Premium Leather Backpack", sold: 128, revenue: 16638.72 },
  { name: "Wireless Headphones", sold: 104, revenue: 16638.96 },
  { name: "Classic Running Shoes", sold: 87, revenue: 10439.13 },
  { name: "Relaxed Fit Hoodie", sold: 72, revenue: 4679.28 },
  { name: "Minimal Ceramic Watch", sold: 64, revenue: 5728 },
];

const sources = [
  { name: "Direct", percentage: 42 },
  { name: "Search", percentage: 31 },
  { name: "Social", percentage: 18 },
  { name: "Referral", percentage: 9 },
];

function formatPrice(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function AnalyticsClient() {
  const [period, setPeriod] = useState("year");

  const visibleData =
    period === "six"
      ? monthlyData.slice(-6)
      : period === "three"
        ? monthlyData.slice(-3)
        : monthlyData;

  const maxRevenue = Math.max(
    ...visibleData.map((item) => item.revenue)
  );

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs text-slate-400">Dashboard / Analytics</p>
          <h1 className="mt-3 text-3xl font-bold text-slate-900">
            Analytics
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Review sales performance and store activity.
          </p>
        </div>

        <select
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-[#B99A65]"
        >
          <option value="year">Last 12 Months</option>
          <option value="six">Last 6 Months</option>
          <option value="three">Last 3 Months</option>
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          title="Total Revenue"
          value="$71,800"
          description="Sample yearly revenue"
          trend="+12.8%"
          trendType="positive"
          icon={<span className="text-lg">$</span>}
        />
        <AdminStatCard
          title="Total Orders"
          value="884"
          description="Sample yearly orders"
          trend="+8.4%"
          trendType="positive"
          icon={<span className="text-lg">▤</span>}
        />
        <AdminStatCard
          title="Average Order Value"
          value="$81.22"
          description="Revenue divided by orders"
          trend="+3.2%"
          trendType="positive"
          icon={<span className="text-lg">◈</span>}
        />
        <AdminStatCard
          title="Conversion Rate"
          value="3.42%"
          description="Sample conversion metric"
          trend="+0.6%"
          trendType="positive"
          icon={<span className="text-lg">↗</span>}
        />
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">
              Revenue Overview
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Monthly revenue performance · Sample data
            </p>
          </div>

          <span className="text-sm font-semibold text-[#9A7A48]">
            {formatPrice(
              visibleData.reduce((sum, item) => sum + item.revenue, 0)
            )}
          </span>
        </div>

        <div className="mt-8 flex h-64 items-end gap-2 sm:gap-4">
          {visibleData.map((item) => (
            <div
              key={item.month}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
            >
              <div className="flex h-full w-full items-end">
                <div
                  title={`${item.month}: ${formatPrice(item.revenue)}`}
                  className="w-full rounded-t-lg bg-[#C5A46D] transition hover:bg-[#A88952]"
                  style={{
                    height: `${(item.revenue / maxRevenue) * 100}%`,
                    minHeight: "8px",
                  }}
                />
              </div>

              <span className="text-[10px] text-slate-500 sm:text-xs">
                {item.month}
              </span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="font-bold text-slate-900">
            Top Selling Products
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Best performing products by units sold.
          </p>

          <div className="mt-5 space-y-5">
            {topProducts.map((product, index) => (
              <div key={product.name}>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600">
                      {index + 1}
                    </span>
                    <p className="truncate text-sm font-medium text-slate-700">
                      {product.name}
                    </p>
                  </div>

                  <span className="shrink-0 text-xs font-semibold text-slate-600">
                    {product.sold} sold
                  </span>
                </div>

                <div className="ml-11 mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#B99A65]"
                    style={{
                      width: `${(product.sold / topProducts[0].sold) * 100}%`,
                    }}
                  />
                </div>

                <p className="ml-11 mt-1 text-xs text-slate-400">
                  {formatPrice(product.revenue)} revenue
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="font-bold text-slate-900">
            Traffic Sources
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Sample distribution of store visits.
          </p>

          <div className="mt-7 space-y-6">
            {sources.map((source) => (
              <div key={source.name}>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">
                    {source.name}
                  </span>
                  <span className="text-sm font-semibold text-slate-800">
                    {source.percentage}%
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#B99A65]"
                    style={{ width: `${source.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-semibold text-slate-700">
              Analytics note
            </p>
            <p className="mt-1 text-xs leading-6 text-slate-500">
              These reports use demonstration data. Real analytics will
              require order, payment and traffic data integration.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
