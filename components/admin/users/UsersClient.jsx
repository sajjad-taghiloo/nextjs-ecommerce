
"use client";

import { useEffect, useMemo, useState } from "react";
import AdminStatCard from "@/components/admin/AdminStatCard";
import AdminDataPage from "@/components/admin/AdminDataPage";

function formatPrice(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) return "-";

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

export default function UsersClient() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  async function fetchUsers() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/admin/users", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to fetch users.");
      }

      setUsers(data.users || []);

    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  const totalUsers = users.length;

  const adminUsers = useMemo(
    () => users.filter((user) => user.role === "admin").length,
    [users]
  );

  const customerUsers = useMemo(
    () => users.filter((user) => user.role === "user").length,
    [users]
  );

  const totalSpent = useMemo(
    () => users.reduce(
      (sum, user) => sum + Number(user.spent || 0),
      0
    ),
    [users]
  );

  async function changeUserRole(user, nextRole) {
    const action =
      nextRole === "admin"
        ? "promote to administrator"
        : "change to customer";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.name}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(user.id);
      setError("");

      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user.id,
          role: nextRole,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to update user role.");
      }

      setUsers((current) =>
        current.map((item) =>
          item.id === user.id
            ? { ...item, role: data.user.role }
            : item
        )
      );

    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong.");
    } finally {
      setUpdatingId(null);
    }
  }

  const columns = [
    
{
  key: "name",
  label: "Customer",
  render: (item) => (
    <div className="flex min-w-[250px] items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8D8B9] text-sm font-bold text-[#49382B]">
        {item.name?.charAt(0).toUpperCase() || "U"}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate whitespace-nowrap font-semibold leading-5 text-slate-800">
          {item.name || "Unknown"}
        </p>

        <p className="mt-1 truncate whitespace-nowrap text-xs leading-4 text-slate-400">
          {item.email}
        </p>
      </div>
    </div>
  ),
}
,
    {
      key: "orders",
      label: "Orders",
      render: (item) => (
        <span className="font-semibold text-slate-700">
          {item.orders}
        </span>
      ),
    },
    {
      key: "spent",
      label: "Total Spent",
      render: (item) => (
        <span className="font-semibold text-slate-800">
          {formatPrice(item.spent)}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Joined",
      render: (item) => (
        <span className="text-sm text-slate-500">
          {formatDate(item.createdAt)}
        </span>
      ),
    },
    {
      key: "role",
      label: "Role",
      render: (item) => (
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            item.role === "admin"
              ? "bg-amber-50 text-amber-700"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {item.role === "admin" ? "Administrator" : "Customer"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-slate-400">
            Dashboard / Customers
          </p>

          <h1 className="mt-3 text-3xl font-bold text-slate-900">
            Customers
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            View customer accounts and manage user permissions.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchUsers}
          disabled={loading}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          title="Total Users"
          value={totalUsers}
          description="Registered accounts"
          icon={<span className="text-lg">♙</span>}
        />

        <AdminStatCard
          title="Customers"
          value={customerUsers}
          description="Regular user accounts"
          icon={<span className="text-lg">✓</span>}
        />

        <AdminStatCard
          title="Administrators"
          value={adminUsers}
          description="Accounts with admin access"
          icon={<span className="text-lg">♛</span>}
        />

        <AdminStatCard
          title="Total Spending"
          value={formatPrice(totalSpent)}
          description="Completed orders only"
          icon={<span className="text-lg">$</span>}
        />
      </div>

      {/* Loading */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-slate-700" />

          <p className="mt-4 text-sm text-slate-500">
            Loading customer accounts...
          </p>
        </div>
      ) : (
        <AdminDataPage
          title="Customer Directory"
          description="Search, review and manage registered accounts."
          data={users}
          columns={columns}
          searchPlaceholder="Search customer name or email..."
          searchKeys={["name", "email"]}
          filters={[
            {
              key: "role",
              label: "All Roles",
              options: [
                { value: "user", label: "Customer" },
                { value: "admin", label: "Administrator" },
              ],
            },
          ]}
          actions={(item) => (
            <button
              type="button"
              disabled={updatingId === item.id}
              onClick={() =>
                changeUserRole(
                  item,
                  item.role === "admin" ? "user" : "admin"
                )
              }
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                item.role === "admin"
                  ? "text-rose-600 hover:bg-rose-50"
                  : "text-amber-700 hover:bg-amber-50"
              }`}
            >
              {updatingId === item.id
                ? "Updating..."
                : item.role === "admin"
                  ? "Remove Admin"
                  : "Make Admin"}
            </button>
          )}
        />
      )}
    </div>
  );
}
