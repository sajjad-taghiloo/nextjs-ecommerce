
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { adminNavigation } from "@/lib/admin/navigation";

const icons = {
  dashboard: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  ),

  products: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9Z" />
      <path d="m4.5 7.5 7.5 4 7.5-4M12 12v9" />
    </svg>
  ),

  orders: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M5 4h14v16H5z" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </svg>
  ),

  coupons: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m19 5-14 14" />
      <circle cx="7" cy="7" r="3" />
      <circle cx="17" cy="17" r="3" />
    </svg>
  ),

  users: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5.5a3.5 3.5 0 0 1 0 6.8M17 14a5.5 5.5 0 0 1 4.5 5.5" />
    </svg>
  ),

  categories: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="8" height="8" rx="1.5" />
      <rect x="13" y="3" width="8" height="8" rx="1.5" />
      <rect x="3" y="13" width="8" height="8" rx="1.5" />
      <rect x="13" y="13" width="8" height="8" rx="1.5" />
    </svg>
  ),

  analytics: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 20h18M6 16v-5M12 16V4M18 16V8" />
    </svg>
  ),

  settings: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="3" />
      <path
        d="m19.4 15 .1.1 1.4 1.1-1.5 2.6-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-3l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.5-2.6 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.5-2.6 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h3l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.5 2.6-1.4 1.1a7 7 0 0 1 0 1.8Z"
        transform="translate(-1 -1) scale(1.08)"
      />
    </svg>
  ),
};

function isActivePath(pathname, href) {
  if (href === "/admin") {
    return pathname === "/admin";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-full shrink-0 bg-[#111827] text-white lg:sticky lg:top-0 lg:h-screen lg:w-[270px]">
      <div className="flex h-full flex-col">
        <Link
          href="/admin"
          className="flex h-[76px] items-center gap-3 border-b border-white/10 px-6"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C5A46D] text-lg font-bold text-[#111827]">
            M
          </div>

          <div>
            <p className="text-base font-bold tracking-wide">
              MY STORE
            </p>
            <p className="mt-0.5 text-[10px] uppercase tracking-[0.2em] text-slate-400">
              Administration
            </p>
          </div>
        </Link>

        <nav className="flex-1 space-y-7 overflow-x-auto px-4 py-6 lg:overflow-y-auto">
          {adminNavigation.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = isActivePath(pathname, item.href);

                  const className = `flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                    active
                      ? "bg-[#C5A46D] font-semibold text-[#111827] shadow-sm"
                      : item.enabled
                        ? "text-slate-300 hover:bg-white/10 hover:text-white"
                        : "cursor-not-allowed text-slate-500"
                  }`;

                  const content = (
                    <>
                      <span className="h-5 w-5 shrink-0">
                        {icons[item.icon]}
                      </span>

                      <span className="flex-1">{item.label}</span>

                      {!item.enabled && (
                        <span className="text-[9px] uppercase tracking-wide text-slate-500">
                          Soon
                        </span>
                      )}
                    </>
                  );

                  return item.enabled ? (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={className}
                    >
                      {content}
                    </Link>
                  ) : (
                    <div
                      key={item.href}
                      aria-disabled="true"
                      className={className}
                    >
                      {content}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="hidden border-t border-white/10 p-4 lg:block">
          <div className="rounded-xl bg-white/5 px-4 py-3">
            <p className="text-xs font-semibold text-slate-300">
              Admin Workspace
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Store management panel
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
