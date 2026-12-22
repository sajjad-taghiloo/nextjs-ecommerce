
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCartStore } from "@/store/cartStore";

export default function Navbar({ user, storeName = "My Store" }) {
  const router = useRouter();

  const [loggingOut, setLoggingOut] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hasHydrated, setHasHydrated] = useState(false);

  // دریافت تعداد کل محصولات از Zustand
  const cartCount = useCartStore((state) =>
    state.items.reduce(
      (total, item) => total + (Number(item.quantity) || 0),
      0
    )
  );

  // جلوگیری از نمایش مقدار اشتباه قبل از بازیابی localStorage
  useEffect(() => {
    setHasHydrated(true);
  }, []);

  const dashboardHref =
    user?.role === "admin" ? "/admin" : "/dashboard";

  async function handleLogout() {
    if (loggingOut) return;

    try {
      setLoggingOut(true);

      const response = await fetch("/api/logout", {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Logout failed");
      }

      setMobileMenuOpen(false);
      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
      alert("Unable to logout. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  const navLinkClass =
    "text-sm font-medium text-[#70543F] transition hover:text-[#49382B]";

  const mobileLinkClass =
    "rounded-lg px-4 py-3 text-sm text-[#70543F] transition hover:bg-[#F0EAE1]";

  // کامپوننت نمایش سبد خرید
  function CartLink({ mobile = false, onClick }) {
    const count = hasHydrated ? cartCount : 0;

    return (
      <Link
        href="/cart"
        onClick={onClick}
        aria-label={`Cart, ${count} items`}
        className={`relative inline-flex items-center gap-2 font-medium text-[#70543F] transition hover:text-[#49382B] ${
          mobile
            ? "rounded-lg px-4 py-3 text-sm hover:bg-[#F0EAE1]"
            : "text-sm"
        }`}
      >
        {/* Cart Icon */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="21"
          height="21"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 2-1.6L22 8H6" />
          <circle cx="10" cy="21" r="1" />
          <circle cx="19" cy="21" r="1" />
        </svg>

        <span>Cart</span>

        {/* Cart Badge */}
        {count > 0 && (
          <span
            className="absolute -right-3 -top-2 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-[#70543F] px-1 text-[10px] font-bold leading-none text-white shadow-sm"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </Link>
    );
  }

  return (
    <header
      dir="ltr"
      className="sticky top-0 z-50 border-b border-[#EAE1D5] bg-[#F7F4EE]/95 backdrop-blur-md"
    >
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">

        {/* Logo */}
        <Link href="/" className="...">
  {storeName}
</Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 md:flex">
          <Link href="/" className={navLinkClass}>
            Home
          </Link>

          <Link href="/product" className={navLinkClass}>
            Products
          </Link>

          <Link href="/about" className={navLinkClass}>
            About
          </Link>

          <Link href="/contactus" className={navLinkClass}>
            Contact
          </Link>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-5 md:flex">

          <CartLink />

          {user ? (
            <div className="flex items-center gap-3">
              <Link
                href={dashboardHref}
                className="rounded-full border border-[#D8C8B7] bg-[#FDFBF7] px-5 py-2.5 text-sm font-semibold text-[#49382B] transition hover:border-[#70543F] hover:bg-[#F0EAE1]"
              >
                {user.name || "My Account"}
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-full border border-[#D8C8B7] px-5 py-2.5 text-sm font-semibold text-[#70543F] transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="text-sm font-medium text-[#70543F] transition hover:text-[#49382B]"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="rounded-full bg-[#70543F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#49382B]"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu */}
        <div className="relative md:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EAE1D5] text-[#49382B] transition hover:bg-[#F0EAE1]"
          >
            {mobileMenuOpen ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>

          {mobileMenuOpen && (
            <div className="absolute right-0 top-14 w-64 rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] p-4 shadow-xl">
              <nav className="flex flex-col gap-1">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className={mobileLinkClass}
                >
                  Home
                </Link>

                <Link
                  href="/products"
                  onClick={() => setMobileMenuOpen(false)}
                  className={mobileLinkClass}
                >
                  Products
                </Link>

                <Link
                  href="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className={mobileLinkClass}
                >
                  About
                </Link>

                <Link
                  href="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className={mobileLinkClass}
                >
                  Contact
                </Link>

                <CartLink
                  mobile
                  onClick={() => setMobileMenuOpen(false)}
                />

                <div className="my-2 border-t border-[#EAE1D5]" />

                {user ? (
                  <>
                    <Link
                      href={dashboardHref}
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-lg bg-[#F0EAE1] px-4 py-3 text-sm font-semibold text-[#49382B] transition hover:bg-[#EAE1D5]"
                    >
                      {user.name || "My Account"}
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="rounded-lg px-4 py-3 text-left text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      {loggingOut ? "Logging out..." : "Logout"}
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className={mobileLinkClass}
                    >
                      Login
                    </Link>

                    <Link
                      href="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-lg bg-[#70543F] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#49382B]"
                    >
                      Register
                    </Link>
                  </>
                )}
              </nav>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
