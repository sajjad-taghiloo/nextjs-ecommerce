
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(price) || 0);

const formatDate = (date) =>
  new Date(date).toLocaleString("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  });

const statusLabels = {
  pending: "در انتظار پرداخت",
  paid: "پرداخت‌شده",
  processing: "در حال پردازش",
  shipped: "ارسال‌شده",
  completed: "تکمیل‌شده",
  cancelled: "لغوشده",
};

const statusStyles = {
  pending: "bg-[#F8F1E5] text-[#987442] border-[#E9D9B9]",
  paid: "bg-[#EFF5ED] text-[#58764F] border-[#D5E4D0]",
  processing: "bg-[#F0EAE1] text-[#70543F] border-[#EAE1D5]",
  shipped: "bg-[#EDF2F5] text-[#587080] border-[#D8E2E8]",
  completed: "bg-[#EFF5ED] text-[#58764F] border-[#D5E4D0]",
  cancelled: "bg-[#FBF0ED] text-[#A45F52] border-[#E8D6D1]",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchOrders() {
      try {
        const response = await fetch("/api/orders", {
          signal: controller.signal,
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "دریافت سفارش‌ها ناموفق بود.");
        }

        setOrders(data.orders || []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "خطایی رخ داده است.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchOrders();

    return () => controller.abort();
  }, []);

  return (
    <main
      dir="rtl"
      className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8"
    >
      {/* Header */}
      <header className="mb-8">
        <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-[#A48669]">
          <span className="h-px w-6 bg-[#A48669]" />
          ORDER HISTORY
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-[#49382B] sm:text-3xl">
          سفارش‌های من
        </h1>

        <p className="mt-2 text-sm leading-7 text-[#8D7B6A]">
          تاریخچه خریدها و وضعیت سفارش‌های خود را مشاهده کنید.
        </p>
      </header>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] px-5 py-16 text-center">
          <div className="mb-5 h-9 w-9 animate-spin rounded-full border-2 border-[#EAE1D5] border-t-[#70543F]" />

          <p className="text-sm text-[#8D7B6A]">
            در حال دریافت سفارش‌ها...
          </p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
        >
          {error}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && orders.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#DCCFC0] bg-[#FDFBF7] px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F0EAE1] text-[#70543F]">
            <svg
              viewBox="0 0 24 24"
              width="29"
              height="29"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6" />
              <circle cx="10" cy="21" r="1" />
              <circle cx="18" cy="21" r="1" />
            </svg>
          </div>

          <h2 className="mt-6 text-lg font-semibold text-[#49382B]">
            هنوز سفارشی ثبت نکرده‌اید.
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[#8D7B6A]">
            پس از ثبت اولین سفارش، اطلاعات و وضعیت آن را می‌توانید در این قسمت مشاهده کنید.
          </p>

          <Link
            href="/product"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#49382B] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#513B2D]"
          >
            مشاهده محصولات
            <span>←</span>
          </Link>
        </div>
      )}

      {/* Orders List */}
      {!loading && !error && orders.length > 0 && (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/dashboard/orders/${order.id}`}
              className="group block rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] p-5 transition duration-300 hover:-translate-y-0.5 hover:border-[#DCCFC0] hover:shadow-[0_12px_30px_rgba(73,56,43,0.07)] sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-5">
                {/* Order Information */}
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F0EAE1] text-[#70543F]">
                    <svg
                      viewBox="0 0 24 24"
                      width="23"
                      height="23"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      aria-hidden="true"
                    >
                      <path d="M6 3h12v18l-6-3-6 3V3Z" />
                      <path d="M9 8h6M9 12h6" />
                    </svg>
                  </div>

                  <div>
                    <h2 className="font-semibold text-[#49382B] transition group-hover:text-[#70543F]">
                      سفارش #{order.id}
                    </h2>

                    <p className="mt-2 text-xs text-[#8D7B6A]">
                      {formatDate(order.createdAt)}
                    </p>

                    <p className="mt-2 text-xs text-[#A48669]">
                      {order.items?.length || 0} محصول
                    </p>
                  </div>
                </div>

                {/* Price and Status */}
                <div className="flex flex-col items-start gap-3 sm:items-end">
                  <strong className="text-xl font-semibold text-[#49382B]">
                    {formatPrice(order.totalAmount)}
                  </strong>

                  <span
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${
                      statusStyles[order.status] ||
                      "border-[#EAE1D5] bg-[#F0EAE1] text-[#70543F]"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    {statusLabels[order.status] || order.status}
                  </span>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-5 flex items-center justify-between border-t border-[#EAE1D5] pt-4">
                <span className="text-xs text-[#A48669]">
                  مشاهده جزئیات سفارش
                </span>

                <span className="text-sm text-[#70543F] transition-transform group-hover:-translate-x-1">
                  ←
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
