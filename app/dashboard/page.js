
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import ProfileForm from "@/components/dashboard/ProfileForm";
import ChangePasswordForm from "@/components/dashboard/ChangePasswordForm";

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const details = [
    { label: "نام کاربر", value: user.name },
    { label: "آدرس ایمیل", value: user.email },
    { label: "نوع حساب", value: user.role },
  ];

  return (
    <div className="space-y-5">

      {/* Account Information */}
      <section className="overflow-hidden rounded-[24px] border border-[#EAE1D5] bg-[#FDFBF7] shadow-[0_8px_30px_rgba(73,56,43,0.035)]">

        <div className="flex items-center gap-4 border-b border-[#EAE1D5] px-5 py-5 sm:px-7">

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#DCCFBE] bg-[#F0EAE1] text-[#70543F]">
            <svg
              width="23"
              height="23"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="3.5" />
              <path d="M5 20v-1.5a7 7 0 0 1 14 0V20" />
            </svg>
          </div>

          <div>
            <h2 className="text-lg font-bold text-[#49382B]">
              اطلاعات حساب
            </h2>

            <p className="mt-1 text-xs leading-5 text-[#9A8B7D]">
              اطلاعات پایه حساب کاربری شما
            </p>
          </div>

        </div>

        <div className="divide-y divide-[#EAE1D5]">

          <ProfileForm user={user} />

          <ChangePasswordForm />

        </div>

        {/* Account Details */}
        <div className="grid gap-px bg-[#EAE1D5] sm:grid-cols-2">

          {details.map((item) => (
            <div
              key={item.label}
              className="min-w-0 bg-[#FDFBF7] px-5 py-5 sm:px-7"
            >
              <p className="text-xs font-medium text-[#9A8B7D]">
                {item.label}
              </p>

              <p className="mt-2 break-words text-sm font-semibold text-[#49382B]">
                {item.value}
              </p>
            </div>
          ))}

          <div className="bg-[#FDFBF7] px-5 py-5 sm:col-span-2 sm:px-7">

            <p className="text-xs font-medium text-[#9A8B7D]">
              وضعیت حساب
            </p>

            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#DCCFBE] bg-[#F0EAE1] px-3 py-1.5">

              <span className="h-1.5 w-1.5 rounded-full bg-[#8A9B70]" />

              <span className="text-xs font-semibold text-[#70543F]">
                {user.role}
              </span>

            </div>

          </div>

        </div>
      </section>

      {/* Account Welcome */}
      <section className="relative overflow-hidden rounded-[24px] border border-[#EAE1D5] bg-[#F0EAE1] p-5 sm:p-7">

        <div className="pointer-events-none absolute -left-10 -top-16 h-40 w-40 rounded-full bg-[#A48669]/10 blur-2xl" />

        <div className="relative flex items-start gap-4">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#DCCFBE] bg-[#FDFBF7]/70 text-[#70543F]">

            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M12 3 14.8 8.7 21 9.6l-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
            </svg>

          </div>

          <div>
            <h3 className="text-sm font-bold text-[#49382B]">
              فضای اختصاصی شما
            </h3>

            <p className="mt-2 text-sm leading-7 text-[#806B58]">
              در ادامه، تاریخچه سفارش‌ها، مجموع خریدها و ابزارهای مدیریت حساب را به این داشبورد اضافه خواهیم کرد.
            </p>
          </div>

        </div>
      </section>

    </div>
  );
}
