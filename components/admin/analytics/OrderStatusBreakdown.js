"use client";

const statusConfig = {
  pending: {
    label: "Pending",
    color: "bg-amber-500",
    track: "bg-amber-100",
  },
  paid: {
    label: "Paid",
    color: "bg-blue-500",
    track: "bg-blue-100",
  },
  processing: {
    label: "Processing",
    color: "bg-indigo-500",
    track: "bg-indigo-100",
  },
  shipped: {
    label: "Shipped",
    color: "bg-violet-500",
    track: "bg-violet-100",
  },
  delivered: {
    label: "Delivered",
    color: "bg-emerald-500",
    track: "bg-emerald-100",
  },
  completed: {
    label: "Completed",
    color: "bg-green-600",
    track: "bg-green-100",
  },
  cancelled: {
    label: "Cancelled",
    color: "bg-red-500",
    track: "bg-red-100",
  },
};

const numberFormatter = new Intl.NumberFormat("en-US");

export default function OrderStatusBreakdown({ data = [] }) {
  const totalOrders = data.reduce(
    (sum, item) => sum + item.total,
    0
  );

  const rows = Object.keys(statusConfig).map((status) => {
    const found = data.find((item) => item.status === status);

    return {
      status,
      total: found?.total || 0,
      ...statusConfig[status],
    };
  });

  return (
    <section className="rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-[#3D3027]">
            Order Status
          </h2>

          <p className="mt-1 text-sm text-[#95897E]">
            Breakdown of orders by their current status
          </p>
        </div>

        <div className="rounded-xl bg-[#F0EAE1] px-4 py-2">
          <p className="text-xs text-[#8B8177]">
            Total Orders
          </p>

          <p className="mt-1 text-lg font-bold text-[#3D3027]">
            {numberFormatter.format(totalOrders)}
          </p>
        </div>
      </div>

      {totalOrders === 0 ? (
        <div className="mt-6 rounded-xl bg-[#F7F2EB] px-4 py-12 text-center text-sm text-[#95897E]">
          No orders found in this period.
        </div>
      ) : (
        <div className="mt-7 space-y-5">
          {rows.map((item) => {
            const percentage =
              (item.total / totalOrders) * 100;

            return (
              <div key={item.status}>
                <div className="mb-2 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${item.color}`}
                    />

                    <span className="text-sm font-medium text-[#59483A]">
                      {item.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-sm">
                    <span className="font-semibold text-[#3D3027]">
                      {numberFormatter.format(item.total)}
                    </span>

                    <span className="w-12 text-right text-xs text-[#95897E]">
                      {percentage.toFixed(1)}%
                    </span>
                  </div>
                </div>

                <div
                  className={`h-2.5 overflow-hidden rounded-full ${item.track}`}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                    style={{
                      width: `${percentage}%`,
                    }}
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