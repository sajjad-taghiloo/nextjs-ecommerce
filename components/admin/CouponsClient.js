"use client";

import { useCallback, useEffect, useState } from "react";

const initialForm = {
  code: "",
  description: "",
  discountType: "percentage",
  discountValue: "",
  minOrderAmount: 0,
  maxDiscountAmount: "",
  usageLimit: "",
  usageLimitPerUser: 1,
  expiresAt: "",
  isActive: true,
};

function formatPrice(value) {
  return `$${Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(value) {
  if (!value) return "No expiration";

  return new Date(value).toLocaleDateString("en-US");
}

export default function CouponsClient() {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState(initialForm);

  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadCoupons = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const params = new URLSearchParams({
        search,
        status,
      });

      const response = await fetch(
        `/api/admin/coupons?${params.toString()}`,
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error);
      }

      setCoupons(data.coupons);
    } catch (error) {
      setError(error.message || "Unable to load coupons.");
    } finally {
      setIsLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    const timeout = setTimeout(loadCoupons, 300);

    return () => clearTimeout(timeout);
  }, [loadCoupons]);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
  }

  function handleEdit(coupon) {
    setEditingId(coupon.id);

    setForm({
      code: coupon.code,
      description: coupon.description || "",
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minOrderAmount: coupon.minOrderAmount,
      maxDiscountAmount: coupon.maxDiscountAmount ?? "",
      usageLimit: coupon.usageLimit ?? "",
      usageLimitPerUser: coupon.usageLimitPerUser,
      expiresAt: coupon.expiresAt
        ? coupon.expiresAt.slice(0, 10)
        : "",
      isActive: coupon.isActive,
    });

    setError("");
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSaving) return;

    try {
      setIsSaving(true);
      setError("");
      setMessage("");

      const payload = {
        ...form,
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount),
        maxDiscountAmount:
          form.maxDiscountAmount === ""
            ? null
            : Number(form.maxDiscountAmount),
        usageLimit:
          form.usageLimit === ""
            ? null
            : Number(form.usageLimit),
        usageLimitPerUser: Number(form.usageLimitPerUser),
      };

      // Preserve the exact existing expiration if the date was not changed.
      if (editingId) {
        const currentCoupon = coupons.find(
          (coupon) => coupon.id === editingId
        );

        if (
          currentCoupon &&
          form.expiresAt === currentCoupon.expiresAt?.slice(0, 10)
        ) {
          delete payload.expiresAt;
        } else {
          payload.expiresAt = form.expiresAt
            ? new Date(`${form.expiresAt}T23:59:59`).toISOString()
            : null;
        }
      } else {
        payload.expiresAt = form.expiresAt
          ? new Date(`${form.expiresAt}T23:59:59`).toISOString()
          : null;
      }

      const response = await fetch(
        editingId
          ? `/api/admin/coupons/${editingId}`
          : "/api/admin/coupons",
        {
          method: editingId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error);
      }

      resetForm();
      setMessage(data.message);

      await loadCoupons();
    } catch (error) {
      setError(error.message || "Unable to save coupon.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeactivate(id) {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this coupon?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      const response = await fetch(
        `/api/admin/coupons/${id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error);
      }

      setMessage(data.message);

      if (editingId === id) {
        resetForm();
      }

      await loadCoupons();
    } catch (error) {
      setError(error.message || "Unable to deactivate coupon.");
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-slate-500";

  return (
    <div className="space-y-6 p-6 text-slate-800">
      <div>
        <h1 className="text-2xl font-bold">Coupons</h1>
        <p className="mt-1 text-sm text-slate-500">
          Create and manage store discount codes.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {/* Coupon form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5"
      >
        <h2 className="text-lg font-semibold">
          {editingId ? "Edit coupon" : "Create coupon"}
        </h2>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <label className="space-y-1">
            <span className="text-sm font-medium">Coupon code</span>
            <input
              name="code"
              value={form.code}
              onChange={handleChange}
              placeholder="SAVE20"
              required
              className={inputClass}
            />
          </label>

          <label className="space-y-1">
            <span className="text-sm font-medium">Discount type</span>
            <select
              name="discountType"
              value={form.discountType}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="percentage">Percentage</option>
              <option value="fixed">Fixed amount</option>
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-sm font-medium">
              {form.discountType === "percentage"
                ? "Discount percentage"
                : "Discount amount ($)"}
            </span>
            <input
              name="discountValue"
              type="number"
              min="0.01"
              max={
                form.discountType === "percentage"
                  ? 100
                  : undefined
              }
              step="0.01"
              value={form.discountValue}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </label>

          <label className="space-y-1">
            <span className="text-sm font-medium">
              Minimum order amount ($)
            </span>
            <input
              name="minOrderAmount"
              type="number"
              min="0"
              step="0.01"
              value={form.minOrderAmount}
              onChange={handleChange}
              className={inputClass}
            />
          </label>

          {form.discountType === "percentage" && (
            <label className="space-y-1">
              <span className="text-sm font-medium">
                Maximum discount ($)
              </span>
              <input
                name="maxDiscountAmount"
                type="number"
                min="0.01"
                step="0.01"
                value={form.maxDiscountAmount}
                onChange={handleChange}
                placeholder="No limit"
                className={inputClass}
              />
            </label>
          )}

          <label className="space-y-1">
            <span className="text-sm font-medium">
              Total usage limit
            </span>
            <input
              name="usageLimit"
              type="number"
              min="1"
              step="1"
              value={form.usageLimit}
              onChange={handleChange}
              placeholder="Unlimited"
              className={inputClass}
            />
          </label>

          <label className="space-y-1">
            <span className="text-sm font-medium">
              Usage limit per user
            </span>
            <input
              name="usageLimitPerUser"
              type="number"
              min="1"
              step="1"
              value={form.usageLimitPerUser}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </label>

          <label className="space-y-1">
            <span className="text-sm font-medium">
              Expiration date
            </span>
            <input
              name="expiresAt"
              type="date"
              value={form.expiresAt}
              onChange={handleChange}
              className={inputClass}
            />
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-sm font-medium">Description</span>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={2}
            className={inputClass}
          />
        </label>

        <label className="flex items-center gap-2 text-sm">
          <input
            name="isActive"
            type="checkbox"
            checked={form.isActive}
            onChange={handleChange}
          />
          Coupon is active
        </label>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {isSaving
              ? "Saving..."
              : editingId
              ? "Update coupon"
              : "Create coupon"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search coupon code..."
          className={inputClass}
        />

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
        >
          <option value="all">All statuses</option>
          <option value="active">Enabled</option>
          <option value="inactive">Disabled</option>
        </select>
      </div>

      {/* Coupons table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        {isLoading ? (
          <p className="p-6 text-sm text-slate-500">
            Loading coupons...
          </p>
        ) : coupons.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            No coupons found.
          </p>
        ) : (
          <table className="w-full whitespace-nowrap text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-4">Code</th>
                <th className="px-4 py-4">Discount</th>
                <th className="px-4 py-4">Minimum order</th>
                <th className="px-4 py-4">Usage limit</th>
                <th className="px-4 py-4">Expiration</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {coupons.map((coupon) => {
                const isExpired =
                  coupon.expiresAt &&
                  new Date(coupon.expiresAt) <= new Date();

                const isScheduled =
                  new Date(coupon.startsAt) > new Date();

                const displayStatus = !coupon.isActive
                  ? "Disabled"
                  : isExpired
                  ? "Expired"
                  : isScheduled
                  ? "Scheduled"
                  : "Active";

                return (
                  <tr key={coupon.id}>
                    <td className="px-4 py-4 font-semibold">
                      {coupon.code}
                    </td>

                    <td className="px-4 py-4">
                      {coupon.discountType === "percentage"
                        ? `${coupon.discountValue}%`
                        : formatPrice(coupon.discountValue)}
                    </td>

                    <td className="px-4 py-4">
                      {formatPrice(coupon.minOrderAmount)}
                    </td>

                    <td className="px-4 py-4">
                      {coupon.usageLimit ?? "Unlimited"}
                    </td>

                    <td className="px-4 py-4">
                      {formatDate(coupon.expiresAt)}
                    </td>

                    <td className="px-4 py-4">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs">
                        {displayStatus}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => handleEdit(coupon)}
                          className="text-blue-600 hover:underline"
                        >
                          Edit
                        </button>

                        {coupon.isActive && (
                          <button
                            type="button"
                            onClick={() =>
                              handleDeactivate(coupon.id)
                            }
                            className="text-red-600 hover:underline"
                          >
                            Disable
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}