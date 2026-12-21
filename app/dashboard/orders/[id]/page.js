
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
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
  pending: "bg-amber-100 text-amber-800",
  paid: "bg-emerald-100 text-emerald-800",
  processing: "bg-blue-100 text-blue-800",
  shipped: "bg-indigo-100 text-indigo-800",
  completed: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-800",
};

export default function OrderDetailsPage() {
  const params = useParams();
  const orderId = params.id;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) return;

    const controller = new AbortController();

    async function fetchOrder() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`/api/orders/${orderId}`, {
          signal: controller.signal,
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "دریافت سفارش ناموفق بود.");
        }

        setOrder(data.order);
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

    fetchOrder();

    return () => controller.abort();
  }, [orderId]);

  if (loading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#F7F4EE] px-5 py-12 text-[#49382B]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#EAE1D5] border-t-[#70543F]" />
          <p className="text-sm text-[#8A7868]">
            در حال دریافت اطلاعات سفارش...
          </p>
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="min-h-[60vh] bg-[#F7F4EE] px-5 py-12 text-[#49382B]">
        <div className="mx-auto max-w-3xl rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] p-6 shadow-sm sm:p-8">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className="h-6 w-6"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v5m0 3h.01" />
            </svg>
          </div>

          <h2 className="text-xl font-semibold text-[#49382B]">
            خطا در نمایش سفارش
          </h2>

          <p className="mt-3 text-sm leading-7 text-[#8A7868]">
            {error || "سفارش پیدا نشد."}
          </p>

          <Link
            href="/dashboard/orders"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#70543F] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#513B2D]"
          >
            <span>بازگشت به سفارش‌ها</span>
            <span>←</span>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F4EE] px-4 py-8 text-[#49382B] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Breadcrumb */}
        <Link
          href="/dashboard/orders"
          className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-[#8A7868] transition hover:text-[#70543F]"
        >
          <span>←</span>
          <span>بازگشت به سفارش‌ها</span>
        </Link>

        {/* Header */}
        <header className="mb-8">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#A48669]">
            Order Details
          </p>

          <h1 className="text-2xl font-semibold tracking-tight text-[#49382B] sm:text-3xl">
            جزئیات سفارش
            <span className="mr-2 text-[#A48669]">#{order.id}</span>
          </h1>

          <p className="mt-3 text-sm text-[#8A7868]">
            ثبت سفارش: {formatDate(order.createdAt)}
          </p>
        </header>

        {/* Order Summary */}
        <section className="mb-6 grid gap-4 sm:grid-cols-2">

          <div className="rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F0EAE1] text-[#70543F]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  className="h-5 w-5"
                >
                  <path d="M12 3v18m-5-4h7a3 3 0 0 0 0-6H10a3 3 0 0 1 0-6h7" />
                </svg>
              </div>

              <div>
                <p className="text-xs text-[#9A8979]">
                  وضعیت سفارش
                </p>

                <span
                  className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-xs font-medium ${
                    statusStyles[order.status] ||
                    "bg-[#F0EAE1] text-[#70543F]"
                  }`}
                >
                  {statusLabels[order.status] || order.status}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F0EAE1] text-[#70543F]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  className="h-5 w-5"
                >
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="M3 10h18" />
                </svg>
              </div>

              <div>
                <p className="text-xs text-[#9A8979]">
                  مبلغ کل سفارش
                </p>

                <strong className="mt-1 block text-xl font-semibold text-[#70543F]">
                  {formatPrice(order.totalAmount)}
                </strong>
              </div>
            </div>
          </div>

        </section>

        {/* Products */}
        <section className="overflow-hidden rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] shadow-sm">

          <div className="border-b border-[#EAE1D5] px-5 py-5 sm:px-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A48669]">
              Order Items
            </p>

            <h2 className="mt-2 text-lg font-semibold text-[#49382B]">
              محصولات سفارش
            </h2>
          </div>

          <div className="p-5 sm:p-7">

            {order.items?.length ? (
              <div className="space-y-6">
                {order.items.map((item, index) => (
                  <article
                    key={`${item.productId}-${index}`}
                    className={`flex flex-wrap items-center gap-4 pb-6 sm:gap-6 ${
                      index === order.items.length - 1
                        ? "border-b-0 pb-0"
                        : "border-b border-[#EAE1D5]"
                    }`}
                  >
                    {/* Product Image */}
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#EAE1D5] bg-[#F0EAE1] p-3 sm:h-28 sm:w-28">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.3"
                          className="h-8 w-8 text-[#A48669]"
                        >
                          <rect x="3" y="3" width="18" height="18" rx="3" />
                          <path d="m3 16 5-5 4 4 3-3 6 6" />
                        </svg>
                      )}
                    </div>

                    {/* Product Information */}
                    <div className="min-w-[150px] flex-1">
                      <h3 className="text-sm font-semibold leading-7 text-[#49382B] sm:text-base">
                        {item.title}
                      </h3>

                      <p className="mt-2 text-xs text-[#9A8979]">
                        تعداد: {item.quantity}
                      </p>
                    </div>

                    {/* Product Price */}
                    <div className="w-full text-left sm:w-auto">
                      <p className="mb-1 text-[11px] text-[#9A8979]">
                        قیمت محصول
                      </p>

                      <strong className="text-sm font-semibold text-[#70543F]">
                        {formatPrice(
                          Number(item.price) * Number(item.quantity)
                        )}
                      </strong>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="py-6 text-center text-sm text-[#9A8979]">
                محصولی برای این سفارش ثبت نشده است.
              </p>
            )}

            {/* Total */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#F0EAE1] p-5">
              <div>
                <p className="text-sm font-semibold text-[#49382B]">
                  مبلغ نهایی سفارش
                </p>

                <p className="mt-1 text-xs text-[#8A7868]">
                  مجموع مبلغ محصولات
                </p>
              </div>

              <strong className="text-xl font-semibold text-[#70543F]">
                {formatPrice(order.totalAmount)}
              </strong>
            </div>

          </div>
        </section>

      </div>
    </main>
  );
}
