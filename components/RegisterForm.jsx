"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    if (isLoading) return;

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.error || "Registration failed. Please try again.");
        return;
      }

      router.push("/login");
    } catch (err) {
      console.error("Registration error:", err);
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
        <label htmlFor="name" className="block text-sm font-semibold text-[--mocha-900] mb-2">
          Full Name
        </label>
        <input
          type="text"
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full rounded-xl border border-[--border-dark] bg-white px-4 py-3 text-[--text-primary] shadow-[--shadow-sm] placeholder:text-[--text-tertiary] focus:border-[--gold] focus:outline-none focus:ring-2 focus:ring-[--gold]/20 transition-all"
          placeholder="John Doe"
        />
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-semibold text-[--mocha-900] mb-2">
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
        <label htmlFor="password" className="block text-sm font-semibold text-[--mocha-900] mb-2">
          Password
        </label>
        <input
          type="password"
          id="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          className="w-full rounded-xl border border-[--border-dark] bg-white px-4 py-3 text-[--text-primary] shadow-[--shadow-sm] placeholder:text-[--text-tertiary] focus:border-[--gold] focus:outline-none focus:ring-2 focus:ring-[--gold]/20 transition-all"
          placeholder="At least 6 characters"
        />
      </div>

      <div>
        <label htmlFor="confirmPassword" className="block text-sm font-semibold text-[--mocha-900] mb-2">
          Confirm Password
        </label>
        <input
          type="password"
          id="confirmPassword"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          className="w-full rounded-xl border border-[--border-dark] bg-white px-4 py-3 text-[--text-primary] shadow-[--shadow-sm] placeholder:text-[--text-tertiary] focus:border-[--gold] focus:outline-none focus:ring-2 focus:ring-[--gold]/20 transition-all"
          placeholder="Re-enter password"
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full rounded-xl bg-[--mocha-500] py-3.5 text-sm font-bold text-white shadow-[--shadow-md] hover:bg-[--mocha-600] active:scale-98 disabled:cursor-not-allowed disabled:opacity-60 transition-all"
      >
        {isLoading ? "Creating account..." : "Create Account"}
      </button>

      <p className="text-center text-sm text-[--text-secondary]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[--gold] hover:text-[--gold-light] hover:underline transition-colors"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
