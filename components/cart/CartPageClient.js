
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";
import CartItem from "./CartItem";
import CartSummary from "./CartSummary";

export default function CartPageClient() {
  const items = useCartStore((state) => state.items);
  const setItems = useCartStore((state) => state.setItems);

  const appliedCoupon = useCartStore(
    (state) => state.appliedCoupon
  );

  const setAppliedCoupon = useCartStore(
    (state) => state.setAppliedCoupon
  );

  const clearAppliedCoupon = useCartStore(
    (state) => state.clearAppliedCoupon
  );

  const clearCart = useCartStore(
    (state) => state.clearCart
  );

  const [couponCode, setCouponCode] = useState("");
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [couponError, setCouponError] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  // Load authenticated user's cart
  useEffect(() => {
    let isMounted = true;

    async function loadCart() {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch("/api/cart", {
          method: "GET",
          cache: "no-store",
        });

        const data = await response.json();

        // User is not authenticated
        if (response.status === 401) {
          if (isMounted) {
            clearCart();
            setError("");
          }

          return;
        }

        if (!response.ok || !data.success) {
          throw new Error(
            data.error || "Unable to load cart"
          );
        }

        if (!Array.isArray(data.items)) {
          throw new Error("Invalid cart response");
        }

        if (isMounted) {
          setItems(data.items);

          if (data.items.length === 0) {
            clearAppliedCoupon();
          }
        }
      } catch (error) {
        console.error("Load cart error:", error);

        if (isMounted) {
          setError(
            "دریافت اطلاعات سبد خرید انجام نشد. دوباره تلاش کن."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadCart();

    return () => {
      isMounted = false;
    };
  }, [
    setItems,
    clearAppliedCoupon,
    clearCart,
    retry,
  ]);

  const totalQuantity = items.reduce(
    (total, item) =>
      total + Number(item.quantity || 0),
    0
  );

  const subtotal = items.reduce(
    (total, item) =>
      total +
      Number(item.price || 0) *
        Number(item.quantity || 0),
    0
  );

  // Apply coupon
  async function handleApplyCoupon() {
    const code = couponCode.trim().toUpperCase();

    if (!code) {
      setCouponError("Please enter a discount code.");
      return;
    }

    try {
      setIsApplyingCoupon(true);
      setCouponError("");

      const response = await fetch(
        "/api/coupons/validate",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ code }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Invalid coupon code."
        );
      }

      if (!data.coupon) {
        throw new Error("Invalid coupon response.");
      }

      setAppliedCoupon(data.coupon);
      setCouponCode(data.coupon.code || code);
      setCouponError("");
    } catch (error) {
      setCouponError(error.message);
    } finally {
      setIsApplyingCoupon(false);
    }
  }

  // Remove coupon
  function handleRemoveCoupon() {
    clearAppliedCoupon();
    setCouponCode("");
    setCouponError("");
  }

  const cartSignature = JSON.stringify(
    items.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      price: item.price,
    }))
  );

  // Revalidate coupon whenever cart contents change
  useEffect(() => {
    if (
      !appliedCoupon?.code ||
      isLoading ||
      items.length === 0
    ) {
      return;
    }

    let isMounted = true;

    async function revalidateCoupon() {
      try {
        setCouponError("");

        const response = await fetch(
          "/api/coupons/validate",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              code: appliedCoupon.code,
            }),
          }
        );

        const data = await response.json();

        if (
          !response.ok ||
          !data.success ||
          !data.coupon
        ) {
          throw new Error(
            data.error || "Coupon is no longer valid."
          );
        }

        if (isMounted) {
          setAppliedCoupon(data.coupon);
        }
      } catch (error) {
        if (isMounted) {
          clearAppliedCoupon();
          setCouponCode("");
          setCouponError(error.message);
        }
      }
    }

    revalidateCoupon();

    return () => {
      isMounted = false;
    };
  }, [
    cartSignature,
    appliedCoupon?.code,
    isLoading,
    items.length,
    setAppliedCoupon,
    clearAppliedCoupon,
  ]);

  if (isLoading) {
    return (
      <main className="flex min-h-[75vh] items-center justify-center bg-[#F7F4EE] px-6">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#E3D8CA] border-t-[#70543F]" />

          <p className="mt-5 text-sm text-[#8F8174]">
            Loading your cart...
          </p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-[75vh] items-center justify-center bg-[#F7F4EE] px-6 py-16">
        <section className="w-full max-w-xl rounded-[28px] border border-[#EAE1D5] bg-[#FDFBF7] px-6 py-14 text-center shadow-sm">
          <h1 className="text-2xl font-bold text-[#49382B]">
            Unable to load your cart
          </h1>

          <p className="mt-3 text-sm text-[#8F8174]">
            {error}
          </p>

          <button
            type="button"
            onClick={() =>
              setRetry((value) => value + 1)
            }
            className="mt-8 rounded-xl bg-[#70543F] px-8 py-3.5 text-sm font-medium text-white transition hover:bg-[#513B2D]"
          >
            Try Again
          </button>
        </section>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="flex min-h-[75vh] items-center justify-center bg-[#F7F4EE] px-6 py-16">
        <section className="flex w-full max-w-xl flex-col items-center rounded-[28px] border border-[#EAE1D5] bg-[#FDFBF7] px-6 py-14 text-center shadow-[0_12px_40px_rgba(73,56,43,0.04)] sm:px-12">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#F0EAE1] text-3xl">
            🛒
          </div>

          <p className="mt-7 text-xs font-semibold uppercase tracking-[0.22em] text-[#A48669]">
            Shopping Cart
          </p>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#49382B] sm:text-3xl">
            Your cart is empty
          </h1>

          <p className="mt-3 max-w-sm text-sm leading-7 text-[#8F8174]">
            You haven't added any products to your cart yet.
            Explore our collection and find something you love.
          </p>

          <Link
            href="/product"
            className="mt-8 inline-flex items-center justify-center rounded-xl bg-[#70543F] px-8 py-3.5 text-sm font-medium text-white transition duration-300 hover:bg-[#513B2D]"
          >
            Continue Shopping
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F4EE]">
      <section className="border-b border-[#EAE1D5] bg-[#F0EAE1]">
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-16">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A48669]">
            Your Selection
          </p>

          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-[#49382B] sm:text-4xl">
                Your Cart
              </h1>

              <p className="mt-3 text-sm text-[#8F8174]">
                Review your selected products before checkout.
              </p>
            </div>

            <div className="rounded-xl border border-[#E3D8CA] bg-[#FDFBF7]/70 px-4 py-3">
              <p className="text-xs text-[#9A8B7D]">
                Items in your cart
              </p>

              <p className="mt-1 text-lg font-semibold tabular-nums text-[#49382B]">
                {totalQuantity}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10 lg:px-8 lg:py-14">
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_380px]">
          <div className="rounded-[24px] border border-[#EAE1D5] bg-[#FDFBF7] px-5 shadow-[0_8px_30px_rgba(73,56,43,0.035)] sm:px-7">
            <div className="border-b border-[#EAE1D5] py-5">
              <h2 className="text-base font-semibold text-[#49382B]">
                Cart Items
              </h2>

              <p className="mt-1 text-xs text-[#9A8B7D]">
                {totalQuantity}{" "}
                {totalQuantity === 1 ? "item" : "items"} selected
              </p>
            </div>

            {items.map((item) => (
              <CartItem key={item.id} item={item} />
            ))}
          </div>

          <CartSummary
            totalQuantity={totalQuantity}
            subtotal={subtotal}
            couponCode={couponCode}
            setCouponCode={setCouponCode}
            onApplyCoupon={handleApplyCoupon}
            onRemoveCoupon={handleRemoveCoupon}
            appliedCoupon={appliedCoupon}
            isApplyingCoupon={isApplyingCoupon}
            couponError={couponError}
          />
        </div>
      </section>
    </main>
  );
}
