
"use client";

import { useEffect, useRef, useState } from "react";
import { useCartStore } from "@/store/cartStore";

export default function CouponForm() {
  const appliedCoupon = useCartStore(
    (state) => state.appliedCoupon
  );

  const items = useCartStore((state) => state.items);

  const setAppliedCoupon = useCartStore(
    (state) => state.setAppliedCoupon
  );

  const clearAppliedCoupon = useCartStore(
    (state) => state.clearAppliedCoupon
  );

  const [code, setCode] = useState(
    appliedCoupon?.code || ""
  );

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const requestIdRef = useRef(0);

  // Calculate current cart subtotal.
  const cartSubtotal = items.reduce(
    (sum, item) =>
      sum + Number(item.price) * Number(item.quantity),
    0
  );

  // Validate coupon using the server.
  async function validateCoupon(couponCode) {
    const response = await fetch(
      "/api/coupons/validate",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
        body: JSON.stringify({
          code: couponCode,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.error || "Unable to apply coupon."
      );
    }

    return data;
  }

  // Apply coupon manually.
  async function handleApplyCoupon(event) {
    event.preventDefault();

    if (!code.trim() || isLoading) return;

    const currentRequestId = ++requestIdRef.current;

    try {
      setIsLoading(true);
      setError("");
      setMessage("");

      const data = await validateCoupon(code.trim());

      if (currentRequestId !== requestIdRef.current) {
        return;
      }

      setAppliedCoupon(data.coupon);
      setCode(data.coupon.code);
      setMessage("Coupon applied successfully.");
    } catch (error) {
      if (currentRequestId !== requestIdRef.current) {
        return;
      }

      clearAppliedCoupon();
      setError(error.message);
    } finally {
      if (currentRequestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }

  // Remove applied coupon.
  function handleRemoveCoupon() {
    requestIdRef.current += 1;

    clearAppliedCoupon();
    setCode("");
    setError("");
    setMessage("");
    setIsLoading(false);
  }

  // Revalidate applied coupon when cart subtotal changes.
  useEffect(() => {
    if (!appliedCoupon?.code) return;

    let cancelled = false;

    const currentRequestId = ++requestIdRef.current;

    async function revalidateCoupon() {
      try {
        const data = await validateCoupon(
          appliedCoupon.code
        );

        if (
          cancelled ||
          currentRequestId !== requestIdRef.current
        ) {
          return;
        }

        const nextCoupon = data.coupon;

        // Only update Zustand when coupon data actually changed.
        const hasChanged =
          Number(appliedCoupon.discountAmount) !==
            Number(nextCoupon.discountAmount) ||
          Number(appliedCoupon.discountValue) !==
            Number(nextCoupon.discountValue) ||
          appliedCoupon.discountType !==
            nextCoupon.discountType;

        if (hasChanged) {
          setAppliedCoupon(nextCoupon);
        }

        setError("");
        setMessage("Coupon applied successfully.");
      } catch (error) {
        if (
          cancelled ||
          currentRequestId !== requestIdRef.current
        ) {
          return;
        }

        clearAppliedCoupon();
        setError(error.message);
        setMessage("");
      }
    }

    revalidateCoupon();

    return () => {
      cancelled = true;
    };
  }, [
    appliedCoupon?.code,
    cartSubtotal,
  ]);

  return (
    <div className="mt-6 border-t border-[#EAE1D5] pt-5">
      <p className="mb-3 text-sm font-semibold text-[#49382B]">
        Discount Code
      </p>

      {appliedCoupon ? (
        <div className="rounded-xl border border-[#D8E6D8] bg-[#F3F8F1] p-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#426344]">
                {appliedCoupon.code}
              </p>

              <p className="mt-1 text-xs text-[#668268]">
                Coupon successfully applied
              </p>
            </div>

            <button
              type="button"
              onClick={handleRemoveCoupon}
              className="shrink-0 text-xs font-semibold text-[#9A5A4A] transition hover:text-[#743B30]"
            >
              Remove
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleApplyCoupon}
          className="flex gap-2"
        >
          <input
            type="text"
            value={code}
            onChange={(event) => {
              setCode(event.target.value.toUpperCase());
              setError("");
              setMessage("");
            }}
            placeholder="Enter coupon code"
            disabled={isLoading}
            className="min-w-0 flex-1 rounded-xl border border-[#EAE1D5] bg-white px-3 py-3 text-sm text-[#49382B] outline-none transition placeholder:text-[#B5A797] focus:border-[#A48669] disabled:opacity-60"
          />

          <button
            type="submit"
            disabled={isLoading || !code.trim()}
            className="rounded-xl bg-[#70543F] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#513B2D] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? "Checking..." : "Apply"}
          </button>
        </form>
      )}

      {error && (
        <p className="mt-2 text-xs leading-5 text-red-600">
          {error}
        </p>
      )}

      {message && appliedCoupon && !error && (
        <p className="mt-2 text-xs text-[#668268]">
          {message}
        </p>
      )}
    </div>
  );
}
