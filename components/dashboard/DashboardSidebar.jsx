
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { label: " اطلاعات حساب", href: "/dashboard", icon: "grid" },
  { label: "سفارش‌های من", href: "/dashboard/orders", icon: "package" },
  { label: "آدرس‌های من", href: "/dashboard/addresses", icon: "map" },
  { label: "علاقه‌مندی‌ها", href: "/dashboard/favorites", icon: "heart" },
];

function Icon({ name }) {
  const props = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  switch (name) {
    case "grid":
      return (
        <svg {...props}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );

    case "package":
      return (
        <svg {...props}>
          <path d="m12 3 9 5v8l-9 5-9-5V8l9-5Z" />
          <path d="m3.5 8 8.5 5 8.5-5M12 13v8M7.5 5.5l9 5" />
        </svg>
      );

    case "user":
      return (
        <svg {...props}>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 20v-1.5a7 7 0 0 1 14 0V20" />
        </svg>
      );

    case "map":
      return (
        <svg {...props}>
          <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z" />
          <path d="M9 3v15m6-12v15" />
        </svg>
      );

    case "heart":
      return (
        <svg {...props}>
          <path d="M20.8 8.8c0 5.2-8.8 10-8.8 10s-8.8-4.8-8.8-10A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z" />
        </svg>
      );

    default:
      return null;
  }
}

export default function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full shrink-0 overflow-hidden rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] text-[#49382B] shadow-sm lg:sticky lg:top-6 lg:w-72">

      {/* Sidebar Header */}
      <div className="border-b border-[#EAE1D5] bg-gradient-to-br from-[#F0EAE1] to-[#FDFBF7] px-6 py-7">
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-[#A48669]/20 bg-white/70 text-[#70543F] shadow-sm">
          <Icon name="user" />
        </div>

        <p className="text-[10px] font-semibold tracking-[0.3em] text-[#A48669]">
          MY ACCOUNT
        </p>

        <h2 className="mt-2 text-xl font-bold text-[#49382B]">
          حساب کاربری
        </h2>

        <p className="mt-2 text-sm leading-6 text-[#8A7868]">
          مدیریت حساب و تجربه خرید شما
        </p>
      </div>

      {/* Navigation */}
      <nav
        aria-label="منوی حساب کاربری"
        className="flex gap-2 overflow-x-auto p-3 lg:flex-col lg:gap-1.5 lg:p-4"
      >
        {links.map((link) => {
          const active =
            link.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname === link.href ||
                pathname.startsWith(`${link.href}/`);

          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`group relative flex shrink-0 items-center gap-3 rounded-xl border px-3 py-3 text-sm transition-all duration-200 ${
                active
                  ? "border-[#EAE1D5] bg-[#F0EAE1] font-semibold text-[#70543F]"
                  : "border-transparent text-[#8A7868] hover:border-[#EAE1D5] hover:bg-[#F7F4EE] hover:text-[#49382B]"
              }`}
            >
              {active && (
                <span className="absolute bottom-2 right-0 top-2 w-[3px] rounded-l-full bg-[#A48669]" />
              )}

              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                  active
                    ? "bg-[#FDFBF7] text-[#70543F]"
                    : "bg-[#F0EAE1] text-[#8A7868] group-hover:text-[#70543F]"
                }`}
              >
                <Icon name={link.icon} />
              </span>

              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Sidebar Information */}
      <div className="hidden px-4 pb-4 lg:block">
        <div className="rounded-xl border border-[#EAE1D5] bg-[#F7F4EE] p-4">
          <p className="text-xs font-semibold text-[#70543F]">
            فضای اختصاصی شما
          </p>

          <p className="mt-2 text-xs leading-6 text-[#8A7868]">
            حساب و خریدهای خود را در محیطی یکپارچه مدیریت کنید.
          </p>
        </div>
      </div>

      <div className="h-px bg-gradient-to-l from-transparent via-[#A48669]/40 to-transparent" />

    </aside>
  );
}
