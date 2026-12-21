
"use client";

import { useState } from "react";

export default function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus({ type: "", message: "" });

    if (newPassword.length < 8 || newPassword.length > 72) {
      setStatus({
        type: "error",
        message: "رمز جدید باید بین ۸ تا ۷۲ کاراکتر باشد.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setStatus({
        type: "error",
        message: "تکرار رمز جدید با رمز واردشده مطابقت ندارد.",
      });
      return;
    }

    if (currentPassword === newPassword) {
      setStatus({
        type: "error",
        message: "رمز جدید باید با رمز فعلی متفاوت باشد.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/change-password", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setStatus({
          type: "error",
          message:
            response.status === 401
              ? "نشست شما منقضی شده است؛ دوباره وارد شوید."
              : response.status === 400 &&
                  data.error === "Current password is incorrect"
                ? "رمز فعلی اشتباه است."
                : data.error || "تغییر رمز عبور ناموفق بود.",
        });
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setStatus({
        type: "success",
        message: "رمز عبور با موفقیت تغییر کرد.",
      });
    } catch {
      setStatus({
        type: "error",
        message: "ارتباط با سرور برقرار نشد. دوباره تلاش کنید.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-[#EAE1D5] bg-[#FDFBF7] px-4 py-3 text-sm text-[#49382B] outline-none transition placeholder:text-[#B2A393] focus:border-[#A48669] focus:ring-4 focus:ring-[#A48669]/10 disabled:opacity-60";

  return (
    <section
      dir="rtl"
      className="overflow-hidden rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] shadow-sm"
    >
      {/* Header */}
      <div className="border-b border-[#EAE1D5] bg-gradient-to-l from-[#F0EAE1] to-[#FDFBF7] px-5 py-5 sm:px-7">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/80 text-[#70543F] shadow-sm">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className="h-5 w-5"
            >
              <rect x="4" y="10" width="16" height="11" rx="2" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              <path d="M12 14v3" />
            </svg>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A48669]">
              Security Settings
            </p>

            <h2 className="mt-1 text-lg font-bold text-[#49382B]">
              تغییر رمز عبور
            </h2>

            <p className="mt-1 text-sm leading-6 text-[#8A7868]">
              برای امنیت حساب، ابتدا رمز فعلی و سپس رمز جدید را وارد کن.
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-7">

        {/* Current Password */}
        <div className="space-y-2">
          <label
            htmlFor="current-password"
            className="block text-sm font-semibold text-[#49382B]"
          >
            رمز عبور فعلی
          </label>

          <input
            id="current-password"
            type="password"
            autoComplete="current-password"
            required
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            disabled={isSubmitting}
            className={inputClass}
            placeholder="رمز فعلی را وارد کن"
          />
        </div>

        {/* New Password */}
        <div className="space-y-2">
          <label
            htmlFor="new-password"
            className="block text-sm font-semibold text-[#49382B]"
          >
            رمز عبور جدید
          </label>

          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            disabled={isSubmitting}
            className={inputClass}
            placeholder="حداقل ۸ کاراکتر"
          />

          <p className="text-xs leading-5 text-[#A09283]">
            رمز عبور باید حداقل ۸ و حداکثر ۷۲ کاراکتر باشد.
          </p>
        </div>

        {/* Confirm Password */}
        <div className="space-y-2">
          <label
            htmlFor="confirm-password"
            className="block text-sm font-semibold text-[#49382B]"
          >
            تکرار رمز عبور جدید
          </label>

          <input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            disabled={isSubmitting}
            className={inputClass}
            placeholder="رمز جدید را دوباره وارد کن"
          />
        </div>

        {/* Status Message */}
        {status.message && (
          <p
            role="status"
            aria-live="polite"
            className={`rounded-xl border px-4 py-3 text-sm leading-6 ${
              status.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {status.message}
          </p>
        )}

        {/* Submit */}
        <div className="border-t border-[#EAE1D5] pt-5">
          <button
            type="submit"
            disabled={
              isSubmitting ||
              !currentPassword ||
              !newPassword ||
              !confirmPassword
            }
            className="inline-flex w-full items-center justify-center rounded-xl bg-[#70543F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#513B2D] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {isSubmitting ? "در حال ذخیره..." : "تغییر رمز عبور"}
          </button>
        </div>

      </form>
    </section>
  );
}
