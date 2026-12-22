
const stats = [
  {
    label: "Total Revenue",
    value: "$24,580.00",
    change: "+12.8%",
    note: "vs. last month",
    icon: "↗",
    color: "bg-indigo-50 text-indigo-600",
    positive: true,
  },
  {
    label: "Total Orders",
    value: "1,248",
    change: "+8.2%",
    note: "vs. last month",
    icon: "▤",
    color: "bg-amber-50 text-amber-600",
    positive: true,
  },
  {
    label: "Total Customers",
    value: "856",
    change: "+5.4%",
    note: "vs. last month",
    icon: "♙",
    color: "bg-emerald-50 text-emerald-600",
    positive: true,
  },
  {
    label: "Total Products",
    value: "324",
    change: "-2.1%",
    note: "vs. last month",
    icon: "◇",
    color: "bg-sky-50 text-sky-600",
    positive: false,
  },
];

const salesData = [
  { day: "Mon", value: 42 },
  { day: "Tue", value: 65 },
  { day: "Wed", value: 48 },
  { day: "Thu", value: 82 },
  { day: "Fri", value: 58 },
  { day: "Sat", value: 95 },
  { day: "Sun", value: 72 },
];

const recentOrders = [
  {
    id: "#ORD-1024",
    customer: "Olivia Martin",
    date: "Dec 20, 2026",
    amount: "$249.00",
    status: "Completed",
  },
  {
    id: "#ORD-1023",
    customer: "James Wilson",
    date: "Dec 20, 2026",
    amount: "$189.50",
    status: "Processing",
  },
  {
    id: "#ORD-1022",
    customer: "Sophia Anderson",
    date: "Dec 19, 2026",
    amount: "$320.00",
    status: "Pending",
  },
  {
    id: "#ORD-1021",
    customer: "William Brown",
    date: "Dec 19, 2026",
    amount: "$95.00",
    status: "Completed",
  },
  {
    id: "#ORD-1020",
    customer: "Emma Taylor",
    date: "Dec 18, 2026",
    amount: "$410.00",
    status: "Cancelled",
  },
];

const topProducts = [
  {
    name: "Premium Leather Bag",
    category: "Accessories",
    sales: 128,
    revenue: "$6,400",
    initials: "LB",
    color: "bg-amber-100 text-amber-800",
  },
  {
    name: "Classic White Sneakers",
    category: "Shoes",
    sales: 96,
    revenue: "$4,800",
    initials: "SN",
    color: "bg-slate-100 text-slate-700",
  },
  {
    name: "Minimal Watch",
    category: "Accessories",
    sales: 84,
    revenue: "$3,360",
    initials: "WT",
    color: "bg-indigo-100 text-indigo-700",
  },
];

function SectionTitle({ title, description, action }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h3 className="text-base font-bold text-slate-900">
          {title}
        </h3>
        <p className="mt-1 text-xs text-slate-400">
          {description}
        </p>
      </div>
      {action}
    </div>
  );
}

function StatCard({ stat }) {
  return (
    <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {stat.label}
          </p>
          <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            {stat.value}
          </h3>
        </div>

        <div className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${stat.color}`}>
          {stat.icon}
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2">
        <span className={`rounded-md px-2 py-1 text-[10px] font-bold ${
          stat.positive
            ? "bg-emerald-50 text-emerald-600"
            : "bg-rose-50 text-rose-600"
        }`}>
          {stat.change}
        </span>
        <span className="text-[11px] text-slate-400">
          {stat.note}
        </span>
      </div>
    </div>
  );
}

function SalesChart() {
  return (
    <div className="w-full">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <p className="text-xs text-slate-400">Total Sales</p>
          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            $12,840.00
          </h3>
        </div>
        <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-600">
          +18.4%
        </span>
      </div>

      <div className="relative">
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between pb-7">
          {[100, 75, 50, 25, 0].map((line) => (
            <div key={line} className="flex items-center gap-3">
              <span className="w-7 text-[9px] text-slate-300">
                {line}
              </span>
              <div className="h-px flex-1 border-t border-dashed border-slate-100" />
            </div>
          ))}
        </div>

        <div className="relative flex h-52 items-end justify-around gap-3 pl-9">
          {salesData.map((item, index) => (
            <div
              key={item.day}
              className="flex h-full flex-1 flex-col items-center justify-end gap-3"
            >
              <div
                className={`w-full max-w-10 rounded-t-lg transition-all duration-300 hover:opacity-70 ${
                  index === 5
                    ? "bg-indigo-600"
                    : "bg-indigo-100"
                }`}
                style={{ height: `${item.value}%` }}
                title={`${item.value}%`}
              />
              <span className="text-[10px] font-medium text-slate-400">
                {item.day}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function OrderStatus() {
  const statuses = [
    { label: "Completed", count: 684, percent: 55, color: "bg-emerald-500" },
    { label: "Processing", count: 312, percent: 25, color: "bg-indigo-500" },
    { label: "Pending", count: 162, percent: 13, color: "bg-amber-400" },
    { label: "Cancelled", count: 90, percent: 7, color: "bg-rose-400" },
  ];

  return (
    <div>
      <div className="mb-7 flex items-center justify-center">
        <div
          className="relative flex h-40 w-40 items-center justify-center rounded-full"
          style={{
            background:
              "conic-gradient(#10b981 0% 55%, #6366f1 55% 80%, #fbbf24 80% 93%, #fb7185 93% 100%)",
          }}
        >
          <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white">
            <span className="text-2xl font-bold text-slate-900">1,248</span>
            <span className="mt-1 text-[10px] text-slate-400">Total Orders</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {statuses.map((status) => (
          <div key={status.label}>
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${status.color}`} />
                <span className="text-xs text-slate-600">
                  {status.label}
                </span>
              </div>
              <span className="text-xs font-semibold text-slate-800">
                {status.count}
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${status.color}`}
                style={{ width: `${status.percent}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    Completed: "bg-emerald-50 text-emerald-700",
    Processing: "bg-indigo-50 text-indigo-700",
    Pending: "bg-amber-50 text-amber-700",
    Cancelled: "bg-rose-50 text-rose-700",
  };

  return (
    <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${styles[status]}`}>
      {status}
    </span>
  );
}

export default function AdminPage() {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <section className="relative overflow-hidden rounded-3xl bg-[#111827] px-6 py-8 text-white shadow-xl sm:px-8">
        <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full border-[35px] border-white/[0.04]" />
        <div className="absolute -bottom-28 right-40 h-56 w-56 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-indigo-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              ADMIN WORKSPACE
            </div>

            <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
              Dashboard Overview
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">
              Monitor your store performance, track orders, and manage your business from one place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-xs text-slate-200 backdrop-blur">
              Demo Data · Preview Mode
            </span>
            <a
              href="/admin/products"
              className="rounded-xl bg-white px-5 py-3 text-xs font-bold text-slate-900 transition hover:bg-indigo-100"
            >
              Manage Products →
            </a>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <SectionTitle
          title="Store Performance"
          description="Key metrics and business performance at a glance."
          action={
            <span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-medium text-slate-500">
              Last 30 Days
            </span>
          }
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <StatCard key={stat.label} stat={stat} />
          ))}
        </div>
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
          <SectionTitle
            title="Sales Analytics"
            description="Your sales performance throughout the week."
            action={
              <span className="rounded-lg bg-slate-50 px-3 py-2 text-[10px] text-slate-500">
                This Week
              </span>
            }
          />
          <SalesChart />
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <SectionTitle
            title="Order Statistics"
            description="Orders breakdown by status."
          />
          <OrderStatus />
        </div>
      </section>

      {/* Recent Orders */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <SectionTitle
          title="Recent Orders"
          description="A quick look at the latest customer orders."
          action={
            <a
              href="/admin/orders"
              className="text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
            >
              View All Orders →
            </a>
          }
        />

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] uppercase tracking-wider text-slate-400">
                <th className="px-3 py-3 font-semibold">Order ID</th>
                <th className="px-3 py-3 font-semibold">Customer</th>
                <th className="px-3 py-3 font-semibold">Date</th>
                <th className="px-3 py-3 font-semibold">Amount</th>
                <th className="px-3 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-slate-50 last:border-0 transition hover:bg-slate-50/70"
                >
                  <td className="px-3 py-4 text-xs font-bold text-indigo-600">
                    {order.id}
                  </td>
                  <td className="px-3 py-4 text-xs font-medium text-slate-700">
                    {order.customer}
                  </td>
                  <td className="px-3 py-4 text-xs text-slate-400">
                    {order.date}
                  </td>
                  <td className="px-3 py-4 text-xs font-semibold text-slate-800">
                    {order.amount}
                  </td>
                  <td className="px-3 py-4">
                    <StatusBadge status={order.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Top Products */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <SectionTitle
          title="Top Selling Products"
          description="Products generating the most sales in your store."
          action={
            <a
              href="/admin/products"
              className="text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
            >
              View Products →
            </a>
          }
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {topProducts.map((product, index) => (
            <div
              key={product.name}
              className="flex items-center gap-4 rounded-xl border border-slate-100 p-4 transition hover:border-indigo-100 hover:bg-indigo-50/30"
            >
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${product.color}`}>
                {product.initials}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-slate-800">
                  {product.name}
                </p>
                <p className="mt-1 text-[10px] text-slate-400">
                  {product.category} · {product.sales} sales
                </p>
                <p className="mt-2 text-xs font-bold text-slate-900">
                  {product.revenue}
                </p>
              </div>

              <span className="self-start text-[10px] font-bold text-slate-300">
                #{index + 1}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
