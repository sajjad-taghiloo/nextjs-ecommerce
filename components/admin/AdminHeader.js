
import Link from "next/link";

export default function AdminHeader({ user }) {
  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "A";

  return (
    <header className="sticky top-0 z-30 flex min-h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div>
        <p className="text-sm font-semibold text-slate-800">
          Administration
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Manage your online store
        </p>
      </div>

      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="hidden rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 sm:inline-flex"
        >
          View Store
        </Link>

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-slate-800">
              {user?.name || "Administrator"}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Administrator
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8D8B9] text-sm font-bold text-[#49382B]">
            {initial}
          </div>
        </div>
      </div>
    </header>
  );
}
