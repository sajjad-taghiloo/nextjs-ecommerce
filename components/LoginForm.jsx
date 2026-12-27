
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";

export default function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    if (isLoading) return;

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.error || "Login failed. Please try again.");
        return;
      }

      if (!data.user) {
        throw new Error("Invalid login response.");
      }

      // Restore the authenticated user's cart
      const cartResponse = await fetch("/api/cart", {
        method: "GET",
        cache: "no-store",
      });

      const cartData = await cartResponse.json();

      if (
        !cartResponse.ok ||
        !cartData.success ||
        !Array.isArray(cartData.items)
      ) {
        throw new Error(
          cartData.error || "Unable to restore your cart."
        );
      }

      useCartStore.getState().setItems(cartData.items);

      // Redirect according to database role
      const destination =
        data.user.role === "admin" ? "/admin" : "/dashboard";

      router.replace(destination);
      router.refresh();

    } catch (err) {
      console.error("Login error:", err);
      setError(
        err.message || "An unexpected error occurred."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-xl border border-[--error]/30 bg-[--error]/10 px-4 py-3 text-sm text-[--error]">
          {error}
        </div>
      )}

      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-sm font-semibold text-[--mocha-900]"
        >
          Email Address
        </label>

        <input
          type="email"
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full rounded-xl border border-[--border-dark] bg-white px-4 py-3 text-[--text-primary] shadow-[--shadow-sm] placeholder:text-[--text-tertiary] focus:border-[--gold] focus:outline-none focus:ring-2 focus:ring-[--gold]/20 transition-all"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-sm font-semibold text-[--mocha-900]"
        >
          Password
        </label>

        <input
          type="password"
          id="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full rounded-xl border border-[--border-dark] bg-white px-4 py-3 text-[--text-primary] shadow-[--shadow-sm] placeholder:text-[--text-tertiary] focus:border-[--gold] focus:outline-none focus:ring-2 focus:ring-[--gold]/20 transition-all"
          placeholder="Enter your password"
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full rounded-xl bg-[--mocha-500] py-3.5 text-sm font-bold text-white shadow-[--shadow-md] transition-all hover:bg-[--mocha-600] active:scale-98 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? "Signing in..." : "Sign In"}
      </button>

      <p className="text-center text-sm text-[--text-secondary]">
        Don't have an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-[--gold] transition-colors hover:text-[--gold-light] hover:underline"
        >
          Sign up
        </Link>
      </p>
    </form>
  );
}
