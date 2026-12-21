
"use client";

import { useState } from "react";

export default function ProfileForm({ user }) {
  const [name, setName] = useState(user.name ?? "");
  const [status, setStatus] = useState({
    type: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setStatus({ type: "", message: "" });

    const cleanName = name.trim();

    if (cleanName.length < 2 || cleanName.length > 100) {
      setStatus({
        type: "error",
        message: "نام باید بین ۲ تا ۱۰۰ کاراکتر باشد.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: cleanName }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setStatus({
          type: "error",
          message:
            response.status === 401
              ? "نشست شما منقضی شده است؛ دوباره وارد شوید."
              : data.error || "ذخیره اطلاعات ناموفق بود.",
        });
        return;
      }

      setName(data.user.name);

      setStatus({
        type: "success",
        message: "نام شما با موفقیت ذخیره شد.",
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

  return (
    <section
      className="overflow-hidden rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] shadow-sm"
      dir="rtl"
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
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
            </svg>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A48669]">
              Account Settings
            </p>

            <h2 className="mt-1 text-lg font-bold text-[#49382B]">
              ویرایش اطلاعات حساب
            </h2>

            <p className="mt-1 text-sm leading-6 text-[#8A7868]">
              در این بخش می‌توانی نام نمایشی حساب خود را تغییر بدهی.
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-7">

        {/* Name */}
        <div className="space-y-2">
          <label
            htmlFor="profile-name"
            className="block text-sm font-semibold text-[#49382B]"
          >
            نام و نام خانوادگی
          </label>

          <input
            id="profile-name"
            type="text"
            autoComplete="name"
            maxLength={100}
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            disabled={isSubmitting}
            className="w-full rounded-xl border border-[#EAE1D5] bg-[#FDFBF7] px-4 py-3 text-sm text-[#49382B] outline-none transition placeholder:text-[#B2A393] focus:border-[#A48669] focus:ring-4 focus:ring-[#A48669]/10 disabled:opacity-60"
            placeholder="نام خود را وارد کن"
          />
        </div>

        {/* Email */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-[#49382B]">
            آدرس ایمیل
          </label>

          <div
            dir="ltr"
            className="rounded-xl border border-[#EAE1D5] bg-[#F0EAE1]/70 px-4 py-3 text-left text-sm text-[#8A7868]"
          >
            {user.email}
          </div>

          <p className="text-xs leading-5 text-[#A09283]">
            تغییر ایمیل در این بخش امکان‌پذیر نیست.
          </p>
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

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3 border-t border-[#EAE1D5] pt-5">
          <button
            type="submit"
            disabled={isSubmitting || name.trim() === user.name}
            className="inline-flex items-center justify-center rounded-xl bg-[#70543F] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#513B2D] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "در حال ذخیره..." : "ذخیره تغییرات"}
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => {
              setName(user.name ?? "");
              setStatus({ type: "", message: "" });
            }}
            className="rounded-xl border border-[#EAE1D5] bg-[#FDFBF7] px-5 py-3 text-sm font-medium text-[#70543F] transition hover:bg-[#F0EAE1] disabled:opacity-50"
          >
            بازگردانی
          </button>
        </div>

      </form>
    </section>
  );
}
