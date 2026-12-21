
"use client";

import Link from "next/link";

export default function CartSummary({
  totalQuantity,
  subtotal,
}) {
  const shipping = 0;
  const total = subtotal + shipping;

  return (
    <aside className="rounded-[24px] border border-[#EAE1D5] bg-[#FDFBF7] p-6 shadow-[0_8px_30px_rgba(73,56,43,0.035)] lg:sticky lg:top-28">

      <div className="border-b border-[#EAE1D5] pb-5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A48669]">
          Checkout
        </p>

        <h2 className="mt-2 text-xl font-bold text-[#49382B]">
          Order Summary
        </h2>
      </div>

      <div className="mt-6 space-y-5 text-sm">

        <div className="flex items-center justify-between">
          <span className="text-[#8F8174]">
            Items
          </span>

          <span className="font-semibold tabular-nums text-[#49382B]">
            {totalQuantity}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[#8F8174]">
            Subtotal
          </span>

          <span className="font-semibold tabular-nums text-[#49382B]">
            ${subtotal.toFixed(2)}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[#8F8174]">
            Shipping
          </span>

          <span className="font-medium text-[#70543F]">
            Free
          </span>
        </div>

      </div>

      <div className="my-6 border-t border-dashed border-[#DCCFBE]" />

      <div className="flex items-center justify-between gap-3">
        <span className="font-semibold text-[#49382B]">
          Total
        </span>

        <div className="text-right">
          <p className="text-2xl font-bold tabular-nums tracking-tight text-[#49382B]">
            ${total.toFixed(2)}
          </p>

          <p className="mt-1 text-[10px] text-[#9A8B7D]">
            Including shipping
          </p>
        </div>
      </div>

      <Link
        href="/checkout"
        className="mt-7 flex w-full items-center justify-center rounded-xl bg-[#70543F] px-5 py-3.5 text-sm font-semibold text-white transition duration-300 hover:bg-[#513B2D] hover:shadow-lg hover:shadow-[#70543F]/10"
      >
        Proceed to Checkout
      </Link>

      <Link
        href="/product"
        className="mt-4 block text-center text-xs font-medium text-[#8F8174] transition hover:text-[#49382B]"
      >
        Continue Shopping
      </Link>

      <div className="mt-6 rounded-xl bg-[#F0EAE1] px-4 py-3">
        <p className="text-center text-[11px] leading-6 text-[#806B58]">
          A carefully selected collection, ready for you.
        </p>
      </div>

    </aside>
  );
}
