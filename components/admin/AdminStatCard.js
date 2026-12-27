
"use client";

export default function AdminStatCard({
  title,
  value,
  description,
  trend,
  trendType = "neutral",
  icon,
}) {
  const trendStyles = {
    positive: "bg-emerald-50 text-emerald-700",
    negative: "bg-rose-50 text-rose-700",
    neutral: "bg-slate-100 text-slate-600",
  };

  const iconStyles = {
    positive: "bg-emerald-50 text-emerald-700",
    negative: "bg-rose-50 text-rose-700",
    neutral: "bg-[#F0EAE1] text-[#76563F]",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            iconStyles[trendType] || iconStyles.neutral
          }`}
        >
          {icon}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-500">
          {description}
        </p>

        {trend && (
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              trendStyles[trendType] || trendStyles.neutral
            }`}
          >
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}
