"use client";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat("en-US");

function formatGrowth(value) {
  if (value === null || value === undefined) {
    return "New";
  }

  const sign = value > 0 ? "+" : "";
  return `${sign}${value}%`;
}

function StatCard({
  title,
  value,
  description,
  icon,
  growth,
  inverse = false,
}) {
  const hasGrowth = growth !== null && growth !== undefined;
  const isPositive = inverse ? growth < 0 : growth > 0;
  const isNeutral = growth === 0;

  let growthColor = "text-[#8B8177]";

  if (hasGrowth && !isNeutral) {
    growthColor = isPositive
      ? "text-emerald-700"
      : "text-red-600";
  }

  return (
    <div className="rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] p-5 shadow-[0_6px_24px_rgba(73,56,43,0.035)]">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#8B8177]">
            {title}
          </p>

          <p className="mt-3 break-words text-2xl font-bold tracking-tight text-[#3D3027]">
            {value}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className={`text-xs font-semibold ${growthColor}`}>
              {formatGrowth(growth)}
            </span>

            <span className="text-xs text-[#9A9086]">
              vs previous period
            </span>
          </div>

          <p className="mt-2 text-xs text-[#9A9086]">
            {description}
          </p>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0E8DC] text-xl text-[#795C45]">
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function AnalyticsStats({
  stats,
  comparison,
}) {
  const cards = [
    {
      title: "Total Revenue",
      value: currencyFormatter.format(stats.totalRevenue),
      description: "Revenue from valid orders",
      icon: "$",
      growth: comparison.totalRevenue,
    },
    {
      title: "Total Orders",
      value: numberFormatter.format(stats.totalOrders),
      description: "Paid and fulfilled orders",
      icon: "▤",
      growth: comparison.totalOrders,
    },
    {
      title: "Average Order Value",
      value: currencyFormatter.format(stats.averageOrderValue),
      description: "Average value per valid order",
      icon: "◈",
      growth: comparison.averageOrderValue,
    },
    {
      title: "Cancelled Orders",
      value: numberFormatter.format(stats.cancelledOrders),
      description: "Orders marked as cancelled",
      icon: "×",
      growth: comparison.cancelledOrders,
      inverse: true,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <StatCard
          key={card.title}
          {...card}
        />
      ))}
    </div>
  );
}