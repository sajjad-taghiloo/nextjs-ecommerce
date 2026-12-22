
export default function AdminStatCard({
  title,
  value,
  description,
  icon,
  trend,
  trendType = "neutral",
}) {
  const trendColors = {
    positive: "text-emerald-600 bg-emerald-50",
    negative: "text-rose-600 bg-rose-50",
    neutral: "text-slate-600 bg-slate-100",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
          {icon}
        </div>
      </div>

      {(description || trend) && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {trend && (
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${trendColors[trendType]}`}
            >
              {trend}
            </span>
          )}

          {description && (
            <span className="text-xs text-slate-500">
              {description}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
