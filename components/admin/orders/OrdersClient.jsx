
"use client";

import { useCallback, useEffect, useState } from "react";
import AdminStatCard from "@/components/admin/AdminStatCard";
import AdminDataPage from "@/components/admin/AdminDataPage";

const orderStatusOptions = [
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

function formatPrice(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function OrderStatus({ status }) {
  const styles = {
    pending: "bg-amber-50 text-amber-700",
    processing: "bg-blue-50 text-blue-700",
    shipped: "bg-violet-50 text-violet-700",
    completed: "bg-emerald-50 text-emerald-700",
    cancelled: "bg-rose-50 text-rose-700",
  };

  const labels = {
    pending: "Pending",
    processing: "Processing",
    shipped: "Shipped",
    completed: "Completed",
    cancelled: "Cancelled",
  };

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
        styles[status] || styles.pending
      }`}
    >
      {labels[status] || status}
    </span>
  );
}

export default function OrdersClient() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // دریافت سفارش‌های واقعی از دیتابیس
  const fetchOrders = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");
    setSuccessMessage("");

    try {
      const response = await fetch("/api/admin/orders", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Unable to load orders."
        );
      }

      const normalizedOrders = data.orders.map((order) => ({
        ...order,
        total: Number(order.total) || 0,
        itemsCount: Number(order.itemsCount) || 0,
        items: Array.isArray(order.items) ? order.items : [],
      }));

      setOrders(normalizedOrders);

      // اگر Modal باز است، اطلاعات آن را هم به‌روز نگه می‌داریم.
      setSelectedOrder((current) => {
        if (!current) return null;

        return (
          normalizedOrders.find(
            (order) => order.id === current.id
          ) || null
        );
      });
    } catch (err) {
      console.error("Fetch admin orders error:", err);
      setError(err.message || "Unable to load orders.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // آمار سفارش‌ها
  const totalRevenue = orders
    .filter((order) => order.status === "completed")
    .reduce((sum, order) => sum + order.total, 0);

  const pendingCount = orders.filter(
    (order) => order.status === "pending"
  ).length;

  const completedCount = orders.filter(
    (order) => order.status === "completed"
  ).length;

  // تغییر وضعیت سفارش در دیتابیس
  async function updateOrderStatus(orderId, status) {
    if (savingStatus) return;

    const previousOrder = orders.find(
      (order) => order.id === orderId
    );

    if (!previousOrder || previousOrder.status === status) {
      return;
    }

    setSavingStatus(true);
    setError("");
    setSuccessMessage("");

    try {
      const response = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId,
          status,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Unable to update order status."
        );
      }

      const updatedOrder = {
        ...previousOrder,
        status: data.order.status,
        updatedAt: data.order.updatedAt,
      };

      setOrders((current) =>
        current.map((order) =>
          order.id === orderId ? updatedOrder : order
        )
      );

      setSelectedOrder((current) =>
        current?.id === orderId ? updatedOrder : current
      );

      setSuccessMessage(
        `Order ${previousOrder.orderNumber} updated successfully.`
      );
    } catch (err) {
      console.error("Update order status error:", err);
      setError(err.message || "Unable to update order status.");
    } finally {
      setSavingStatus(false);
    }
  }

  const columns = [
    {
      key: "orderNumber",
      label: "Order",
      render: (item) => (
        <div>
          <p className="font-semibold text-slate-800">
            {item.orderNumber}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {item.itemsCount} items
          </p>
        </div>
      ),
    },
    {
      key: "customer",
      label: "Customer",
      render: (item) => (
        <div>
          <p className="font-medium text-slate-800">
            {item.customer}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {item.email}
          </p>
        </div>
      ),
    },
    {
      key: "total",
      label: "Total",
      render: (item) => (
        <span className="font-semibold text-slate-800">
          {formatPrice(item.total)}
        </span>
      ),
    },
    {
      key: "status",
      label: "Order Status",
      render: (item) => <OrderStatus status={item.status} />,
    },
    {
      key: "date",
      label: "Date",
      render: (item) => formatDate(item.createdAt),
    },
  ];

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs text-slate-400">
            Dashboard / Orders
          </p>

          <h1 className="mt-3 text-3xl font-bold text-slate-900">
            Orders
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Track customer orders and manage order fulfillment.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchOrders(true)}
          disabled={loading || refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className={refreshing ? "animate-spin" : ""}>
            ↻
          </span>
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {/* Success Message */}
      {successMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          {successMessage}
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          title="Total Orders"
          value={loading ? "—" : orders.length}
          description="All recorded orders"
          icon={<span className="text-lg">▤</span>}
        />

        <AdminStatCard
          title="Completed Order Value"
          value={loading ? "—" : formatPrice(totalRevenue)}
          description="Value of completed orders, not verified payments"
          icon={<span className="text-lg">$</span>}
        />

        <AdminStatCard
          title="Pending Orders"
          value={loading ? "—" : pendingCount}
          description="Waiting for processing"
          icon={<span className="text-lg">◷</span>}
        />

        <AdminStatCard
          title="Completed Orders"
          value={loading ? "—" : completedCount}
          description="Successfully completed"
          icon={<span className="text-lg">✓</span>}
        />
      </div>

      {/* Orders Table */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-[#B99A65]" />
          <p className="mt-4 text-sm text-slate-500">
            Loading orders...
          </p>
        </div>
      ) : (
        <AdminDataPage
          title="Order Management"
          description="Review and manage customer orders."
          data={orders}
          columns={columns}
          searchPlaceholder="Search order, customer or email..."
          searchKeys={["orderNumber", "customer", "email"]}
          filters={[
            {
              key: "status",
              label: "All Order Statuses",
              options: orderStatusOptions,
            },
          ]}
          emptyMessage="No orders found."
          actions={(item) => (
            <button
              type="button"
              onClick={() => setSelectedOrder(item)}
              className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
            >
              View Details
            </button>
          )}
        />
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget && !savingStatus) {
              setSelectedOrder(null);
            }
          }}
        >
          <div className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="font-bold text-slate-900">
                  {selectedOrder.orderNumber}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Order details
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                disabled={savingStatus}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-slate-400 transition hover:bg-slate-100 disabled:opacity-40"
                aria-label="Close order details"
              >
                ×
              </button>
            </div>

            <div className="space-y-5 p-5">
              {/* Customer and Order Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-400">
                    Customer
                  </p>
                  <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                    {selectedOrder.customer}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">
                    Email
                  </p>
                  <p className="mt-1 break-all text-sm font-semibold text-slate-800">
                    {selectedOrder.email}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">
                    Order Date
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {formatDate(selectedOrder.createdAt)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">
                    Last Updated
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {formatDate(selectedOrder.updatedAt)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">
                    Order Status
                  </p>
                  <div className="mt-2">
                    <OrderStatus status={selectedOrder.status} />
                  </div>
                </div>

                <div>
                  <p className="text-xs text-slate-400">
                    Total
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {formatPrice(selectedOrder.total)}
                  </p>
                </div>
              </div>

              {/* Order Items */}
              <div>
                <h3 className="mb-3 text-sm font-bold text-slate-800">
                  Order Items ({selectedOrder.itemsCount})
                </h3>

                <div className="max-h-64 divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-100">
                  {selectedOrder.items.length === 0 ? (
                    <p className="p-4 text-sm text-slate-500">
                      No items found for this order.
                    </p>
                  ) : (
                    selectedOrder.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 p-3"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.title}
                              className="h-12 w-12 shrink-0 rounded-lg border border-slate-100 object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-400">
                              No image
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-700">
                              {item.title}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              Quantity: {item.quantity}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          <p className="text-sm font-semibold text-slate-800">
                            {formatPrice(item.price)}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            Subtotal:{" "}
                            {formatPrice(
                              item.price * item.quantity
                            )}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Update Status */}
              <label className="block text-sm font-medium text-slate-700">
                Update Order Status

                <select
                  value={selectedOrder.status}
                  disabled={savingStatus}
                  onChange={(event) =>
                    updateOrderStatus(
                      selectedOrder.id,
                      event.target.value
                    )
                  }
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-[#B99A65] disabled:cursor-not-allowed disabled:bg-slate-50"
                >
                  {orderStatusOptions.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              {savingStatus && (
                <p className="text-xs text-slate-500">
                  Saving order status...
                </p>
              )}

              {/* Modal Footer */}
              <div className="flex justify-end border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  disabled={savingStatus}
                  className="rounded-xl bg-[#172033] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#25324a] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
