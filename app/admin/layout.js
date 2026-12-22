
import { requireAdmin } from "@/lib/auth";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";

export const metadata = {
  title: {
    default: "Admin Panel | My Store",
    template: "%s | Admin Panel",
  },
  description: "My Store administration panel",
};

export const runtime = "nodejs";

export default async function AdminLayout({ children }) {
  const user = await requireAdmin();

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#F3F5F9] text-slate-800"
    >
      <div className="flex min-h-screen flex-col lg:flex-row">
        <AdminSidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <AdminHeader user={user} />

          <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
            <div className="mx-auto w-full max-w-[1600px]">
              {children}
            </div>
          </main>

          <footer className="border-t border-slate-200 bg-white px-6 py-4">
            <div className="mx-auto flex max-w-[1600px] flex-col justify-between gap-2 text-[11px] text-slate-400 sm:flex-row">
              <p>My Store Administration</p>
              <p>مدیریت فروشگاه</p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
