
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      

      if (!response.ok || !data.success) {
        setError(data.error || "Login failed. Please try again.");
        return;
      }

      // Redirect based on the user's database role
      const destination =
        data.user?.role === "admin" ? "/admin" : "/dashboard";

      router.replace(destination);
      router.refresh();

    } catch (err) {
      console.error("Login error:", err);
      setError("An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-xl bg-[--error]/10 border border-[--error]/30 px-4 py-3 text-sm text-[--error]">
          {error}
        </div>
      )}

      <div>
        <label
          htmlFor="email"
          className="block text-sm font-semibold text-[--mocha-900] mb-2"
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
          className="block text-sm font-semibold text-[--mocha-900] mb-2"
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
        className="w-full rounded-xl bg-[--mocha-500] py-3.5 text-sm font-bold text-white shadow-[--shadow-md] hover:bg-[--mocha-600] active:scale-98 disabled:cursor-not-allowed disabled:opacity-60 transition-all"
      >
        {isLoading ? "Signing in..." : "Sign In"}
      </button>

      <p className="text-center text-sm text-[--text-secondary]">
        Don't have an account?{" "}
        <Link
          href="/register"
          className="font-semibold text-[--gold] hover:text-[--gold-light] hover:underline transition-colors"
        >
          Sign up
        </Link>
      </p>
    </form>
  );
}
