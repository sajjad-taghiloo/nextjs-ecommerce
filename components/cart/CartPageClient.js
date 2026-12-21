
"use client";

import Link from "next/link";
import { useCartStore } from "@/store/cartStore";
import CartItem from "./CartItem";
import CartSummary from "./CartSummary";

export default function CartPageClient() {
  const items = useCartStore((state) => state.items);

  const totalQuantity = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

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
            className="mt-8 inline-flex items-center justify-center rounded-xl bg-[#70543F] px-8 py-3.5 text-sm font-medium text-white transition duration-300 hover:bg-[#513B2D] hover:shadow-lg hover:shadow-[#70543F]/10"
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
                {totalQuantity} {totalQuantity === 1 ? "item" : "items"} selected
              </p>
            </div>

            {items.map((item) => (
              <CartItem
                key={item.id}
                item={item}
              />
            ))}

          </div>

          <CartSummary
            totalQuantity={totalQuantity}
            subtotal={subtotal}
          />

        </div>
      </section>

    </main>
  );
}
