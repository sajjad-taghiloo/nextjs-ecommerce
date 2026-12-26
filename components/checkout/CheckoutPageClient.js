
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";
import CouponForm from "@/components/coupons/CouponForm";

export default function CheckoutPageClient({ user }) {
  const items = useCartStore((state) => state.items);
  const appliedCoupon = useCartStore(
    (state) => state.appliedCoupon
  );
  const clearCart = useCartStore((state) => state.clearCart);

  const [hasHydrated, setHasHydrated] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderMessage, setOrderMessage] = useState("");
  const [orderError, setOrderError] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [stockError, setStockError] = useState(null);

  useEffect(() => {
    setHasHydrated(true);
  }, []);

  const totalQuantity = items.reduce(
    (total, item) => total + Number(item.quantity),
    0
  );

  const subtotal = items.reduce(
    (total, item) =>
      total + Number(item.price) * Number(item.quantity),
    0
  );

  const shipping = 0;

  // Coupon discount is only a preview.
  // The server recalculates the final discount during order creation.
  const discount = appliedCoupon
    ? Math.min(
        Number(appliedCoupon.discountAmount) || 0,
        subtotal
      )
    : 0;

  const total = Math.max(
    0,
    subtotal - discount + shipping
  );

  async function handleCreateOrder() {
    if (isSubmitting || items.length === 0) return;

    setIsSubmitting(true);
    setOrderMessage("");
    setOrderError(false);
    setStockError(null);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
        body: JSON.stringify({
          couponCode: appliedCoupon?.code || null,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        if (data.code === "INSUFFICIENT_STOCK") {
          setStockError(data.details);
          setOrderError(true);
          setOrderMessage(
            "موجودی این محصول برای تعداد انتخاب‌شده کافی نیست."
          );
          return;
        }

        throw new Error(
          data.error || "Unable to create your order."
        );
      }

      clearCart();
      setStockError(null);
      setCreatedOrder(data.order);
    } catch (error) {
      console.error("Create order error:", error);

      setOrderError(true);
      setOrderMessage(
        error.message || "خطایی رخ داد. لطفاً دوباره تلاش کن."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!hasHydrated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F7F4EE] px-6 py-16">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#E3D8CA] border-t-[#70543F]" />

          <p className="mt-4 text-sm text-[#8F8174]">
            Loading checkout...
          </p>
        </div>
      </main>
    );
  }

  // Success screen
  if (createdOrder) {
    const orderSubtotal = Number(
      createdOrder.subtotal ?? subtotal
    );

    const orderDiscount = Number(
      createdOrder.discountAmount ?? 0
    );

    const orderTotal = Number(
      createdOrder.totalAmount ?? 0
    );

    return (
      <main className="flex min-h-[80vh] items-center justify-center bg-[#F7F4EE] px-6 py-16">
        <section className="w-full max-w-xl rounded-[28px] border border-[#EAE1D5] bg-[#FDFBF7] px-6 py-10 text-center shadow-[0_12px_40px_rgba(73,56,43,0.05)] sm:px-10">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#E8EDE3] text-3xl font-semibold text-[#657A56]">
            ✓
          </div>

          <p className="mt-7 text-xs font-semibold uppercase tracking-[0.22em] text-[#A48669]">
            Order Confirmation
          </p>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#49382B] sm:text-3xl">
            Order Placed Successfully
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#8F8174]">
            Your order has been saved successfully.
            Thank you for shopping with us.
          </p>

          <div className="mt-8 rounded-2xl border border-[#EAE1D5] bg-[#F7F4EE] p-5 text-left">
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-[#8F8174]">
                Order ID
              </span>

              <strong className="text-sm font-semibold text-[#49382B]">
                #{createdOrder.id}
              </strong>
            </div>

            <div className="my-4 border-t border-[#E3D8CA]" />

            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-[#8F8174]">
                Subtotal
              </span>

              <strong className="text-sm font-semibold text-[#49382B]">
                ${orderSubtotal.toFixed(2)}
              </strong>
            </div>

            {orderDiscount > 0 && (
              <>
                <div className="mt-3 flex items-center justify-between gap-4">
                  <span className="text-sm text-[#668268]">
                    Discount
                    {createdOrder.couponCode
                      ? ` (${createdOrder.couponCode})`
                      : ""}
                  </span>

                  <strong className="text-sm font-semibold text-[#668268]">
                    -${orderDiscount.toFixed(2)}
                  </strong>
                </div>
              </>
            )}

            <div className="my-4 border-t border-[#E3D8CA]" />

            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-[#8F8174]">
                Total
              </span>

              <strong className="text-lg font-bold text-[#49382B]">
                ${orderTotal.toFixed(2)}
              </strong>
            </div>

            <div className="my-4 border-t border-[#E3D8CA]" />

            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-[#8F8174]">
                Status
              </span>

              <span className="rounded-full bg-[#F0EAE1] px-3 py-1 text-xs font-semibold text-[#70543F]">
                {createdOrder.status}
              </span>
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-[#F0EAE1] px-4 py-3">
            <p className="text-xs leading-6 text-[#806B58]">
              Your order is pending. No payment has been processed.
            </p>
          </div>

          <Link
            href="/product"
            className="mt-7 inline-flex w-full items-center justify-center rounded-xl bg-[#70543F] px-6 py-3.5 text-sm font-semibold text-white transition duration-300 hover:bg-[#513B2D] hover:shadow-lg hover:shadow-[#70543F]/10"
          >
            Continue Shopping
          </Link>
        </section>
      </main>
    );
  }

  // Empty cart
  if (items.length === 0) {
    return (
      <main className="flex min-h-[75vh] items-center justify-center bg-[#F7F4EE] px-6 py-16">
        <section className="w-full max-w-xl rounded-[28px] border border-[#EAE1D5] bg-[#FDFBF7] p-8 text-center shadow-[0_12px_40px_rgba(73,56,43,0.04)]">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#F0EAE1] text-3xl">
            🛒
          </div>

          <h1 className="mt-6 text-2xl font-bold text-[#49382B]">
            Your cart is empty
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#8F8174]">
            Add products before proceeding to checkout.
          </p>

          <Link
            href="/product"
            className="mt-7 inline-flex items-center justify-center rounded-xl bg-[#70543F] px-7 py-3.5 text-sm font-medium text-white transition hover:bg-[#513B2D]"
          >
            Continue Shopping
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F4EE]">
      {/* Page Header */}
      <section className="border-b border-[#EAE1D5] bg-[#F0EAE1]">
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A48669]">
            Final Step
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#49382B] sm:text-4xl">
            Review Your Order
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-7 text-[#8F8174]">
            Check your details and selected products before completing your order.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3 text-xs font-medium text-[#806B58]">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#70543F] text-white">
                1
              </span>
              <span>Cart</span>
            </div>

            <span className="h-px w-8 bg-[#CDBBA8]" />

            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#70543F] text-white">
                2
              </span>
              <span>Checkout</span>
            </div>

            <span className="h-px w-8 bg-[#CDBBA8]" />

            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#CDBBA8] bg-[#FDFBF7] text-[#806B58]">
                3
              </span>
              <span>Confirmation</span>
            </div>
          </div>
        </div>
      </section>

      {/* Checkout Content */}
      <section className="mx-auto max-w-7xl px-6 py-10 lg:px-8 lg:py-14">
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            {/* Customer Information */}
            <section className="rounded-[24px] border border-[#EAE1D5] bg-[#FDFBF7] p-6 shadow-[0_8px_30px_rgba(73,56,43,0.035)] sm:p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0EAE1] text-[#70543F]">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    className="h-5 w-5"
                  >
                    <circle cx="12" cy="8" r="3.5" />
                    <path d="M5 20c0-3.8 2.8-6 7-6s7 2.2 7 6" />
                  </svg>
                </div>

                <div>
                  <h2 className="text-base font-semibold text-[#49382B]">
                    Customer Information
                  </h2>

                  <p className="mt-1 text-xs text-[#9A8B7D]">
                    Your account details
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-[#F7F4EE] p-4">
                  <p className="text-xs text-[#9A8B7D]">
                    Full Name
                  </p>

                  <p className="mt-2 text-sm font-semibold text-[#49382B]">
                    {user.name}
                  </p>
                </div>

                <div className="rounded-xl bg-[#F7F4EE] p-4">
                  <p className="text-xs text-[#9A8B7D]">
                    Email Address
                  </p>

                  <p className="mt-2 break-all text-sm font-semibold text-[#49382B]">
                    {user.email}
                  </p>
                </div>
              </div>
            </section>

            {/* Order Items */}
            <section className="rounded-[24px] border border-[#EAE1D5] bg-[#FDFBF7] p-6 shadow-[0_8px_30px_rgba(73,56,43,0.035)] sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-[#49382B]">
                    Order Items
                  </h2>

                  <p className="mt-1 text-xs text-[#9A8B7D]">
                    {totalQuantity}{" "}
                    {totalQuantity === 1 ? "item" : "items"} selected
                  </p>
                </div>

                <span className="rounded-full bg-[#F0EAE1] px-3 py-1.5 text-xs font-semibold text-[#70543F]">
                  {items.length} Products
                </span>
              </div>

              <div className="mt-5 divide-y divide-[#EAE1D5]">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 py-5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-sm font-semibold leading-6 text-[#49382B]">
                        {item.title}
                      </p>

                      <p className="mt-1.5 text-xs text-[#9A8B7D]">
                        Quantity: {item.quantity}
                      </p>
                    </div>

                    <p className="shrink-0 text-sm font-bold tabular-nums text-[#70543F]">
                      $
                      {(
                        Number(item.price) * Number(item.quantity)
                      ).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 border-t border-[#EAE1D5] pt-5">
                <Link
                  href="/cart"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#70543F] transition hover:text-[#49382B]"
                >
                  <span>Edit Cart</span>
                  <span aria-hidden="true">←</span>
                </Link>
              </div>
            </section>
          </div>

          {/* Order Summary */}
          <aside className="h-fit rounded-[24px] border border-[#EAE1D5] bg-[#FDFBF7] p-6 shadow-[0_8px_30px_rgba(73,56,43,0.035)] lg:sticky lg:top-28">
            <div className="border-b border-[#EAE1D5] pb-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A48669]">
                Your Purchase
              </p>

              <h2 className="mt-2 text-xl font-bold text-[#49382B]">
                Order Summary
              </h2>
            </div>

            <div className="mt-6 space-y-5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#8F8174]">
                  Items ({totalQuantity})
                </span>

                <span className="font-semibold tabular-nums text-[#49382B]">
                  ${subtotal.toFixed(2)}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-[#8F8174]">
                  Shipping
                </span>

                <span className="font-medium text-[#70543F]">
                  {shipping === 0
                    ? "Free"
                    : `$${shipping.toFixed(2)}`}
                </span>
              </div>

              {appliedCoupon && (
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#668268]">
                    Discount ({appliedCoupon.code})
                  </span>

                  <span className="font-semibold tabular-nums text-[#668268]">
                    -${discount.toFixed(2)}
                  </span>
                </div>
              )}
            </div>

            {/* Coupon Form */}
            <CouponForm />

            <div className="my-6 border-t border-dashed border-[#DCCFBE]" />

            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold text-[#49382B]">
                Total
              </span>

              <span className="text-2xl font-bold tabular-nums tracking-tight text-[#49382B]">
                ${total.toFixed(2)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleCreateOrder}
              disabled={isSubmitting || items.length === 0}
              className="mt-7 flex w-full items-center justify-center rounded-xl bg-[#70543F] px-5 py-3.5 text-sm font-semibold text-white transition duration-300 hover:bg-[#513B2D] hover:shadow-lg hover:shadow-[#70543F]/10 disabled:cursor-not-allowed disabled:bg-[#B9AA9A] disabled:shadow-none"
            >
              {isSubmitting
                ? "Creating Order..."
                : "Place Order"}
            </button>

            {orderMessage && (
              <div
                role="alert"
                className={`mt-4 rounded-xl p-4 text-xs leading-6 ${
                  orderError
                    ? "border border-red-200 bg-red-50 text-red-800"
                    : "bg-[#E8EDE3] text-[#657A56]"
                }`}
              >
                <p className="font-semibold">
                  {orderMessage}
                </p>

                {stockError && (
                  <div className="mt-4 space-y-3">
                    <div className="rounded-lg bg-white/70 p-3">
                      <p className="font-semibold">
                        {stockError.productTitle}
                      </p>

                      <div className="mt-3 flex justify-between gap-3">
                        <span>تعداد درخواستی</span>
                        <strong>
                          {stockError.requestedQuantity}
                        </strong>
                      </div>

                      <div className="mt-2 flex justify-between gap-3">
                        <span>موجودی قابل فروش</span>
                        <strong className="text-green-700">
                          {stockError.availableStock}
                        </strong>
                      </div>
                    </div>

                    <p>
                      لطفاً تعداد محصول را در سبد خرید اصلاح کن.
                    </p>

                    <Link
                      href="/cart"
                      className="inline-flex w-full items-center justify-center rounded-lg bg-[#70543F] px-4 py-3 font-semibold text-white transition hover:bg-[#513B2D]"
                    >
                      اصلاح تعداد در سبد خرید
                    </Link>
                  </div>
                )}
              </div>
            )}

            <p className="mt-4 text-xs leading-6 text-[#9A8B7D]">
              Your order will be saved with pending status.
              Payment is not processed yet.
            </p>

            <div className="mt-6 rounded-xl bg-[#F0EAE1] px-4 py-3">
              <p className="text-center text-[11px] leading-6 text-[#806B58]">
                Your order details will be saved securely.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
