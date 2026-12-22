
"use client";

import { useState } from "react";
import AdminStatCard from "@/components/admin/AdminStatCard";
import AdminDataPage from "@/components/admin/AdminDataPage";
import { mockCategories } from "@/lib/admin/mock-data";

export default function CategoriesClient() {
  const [categories, setCategories] = useState(mockCategories);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    status: "active",
  });
  const [error, setError] = useState("");

  const activeCount = categories.filter(
    (item) => item.status === "active"
  ).length;

  const inactiveCount = categories.filter(
    (item) => item.status === "inactive"
  ).length;

  const totalProducts = categories.reduce(
    (sum, item) => sum + item.productsCount,
    0
  );

  function openCreate() {
    setEditing(null);
    setForm({
      name: "",
      slug: "",
      description: "",
      status: "active",
    });
    setError("");
    setModalOpen(true);
  }

  function openEdit(category) {
    setEditing(category);
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description,
      status: category.status,
    });
    setError("");
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditing(null);
    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    const name = form.name.trim();
    const slug = form.slug
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-");

    if (!name || !slug) {
      setError("Category name and slug are required.");
      return;
    }

    const duplicate = categories.some(
      (category) =>
        category.slug.toLowerCase() === slug.toLowerCase() &&
        category.id !== editing?.id
    );

    if (duplicate) {
      setError("This category slug already exists.");
      return;
    }

    if (editing) {
      setCategories((current) =>
        current.map((item) =>
          item.id === editing.id
            ? { ...item, ...form, name, slug }
            : item
        )
      );
    } else {
      setCategories((current) => [
        {
          id: Math.max(0, ...current.map((item) => item.id)) + 1,
          name,
          slug,
          description: form.description.trim(),
          productsCount: 0,
          status: form.status,
          createdAt: new Date().toISOString().slice(0, 10),
        },
        ...current,
      ]);
    }

    closeModal();
  }

  function handleDelete(category) {
    if (category.productsCount > 0) {
      window.alert(
        "This category contains products. Move or remove those products before deleting it."
      );
      return;
    }

    if (!window.confirm(`Delete "${category.name}"?`)) return;

    setCategories((current) =>
      current.filter((item) => item.id !== category.id)
    );
  }

  const columns = [
    {
      key: "name",
      label: "Category",
      render: (item) => (
        <div>
          <p className="font-semibold text-slate-800">{item.name}</p>
          <p className="mt-1 text-xs text-slate-400">{item.description}</p>
        </div>
      ),
    },
    {
      key: "slug",
      label: "Slug",
      render: (item) => (
        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs">
          {item.slug}
        </span>
      ),
    },
    {
      key: "productsCount",
      label: "Products",
      render: (item) => (
        <span className="font-semibold text-slate-700">
          {item.productsCount}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (item) => (
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            item.status === "active"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {item.status === "active" ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Created",
    },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs text-slate-400">Dashboard / Categories</p>
          <h1 className="mt-3 text-3xl font-bold text-slate-900">
            Categories
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Organize and manage your product catalog.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="rounded-xl bg-[#172033] px-5 py-3 text-sm font-semibold text-white hover:bg-[#26344F]"
        >
          + Add Category
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <AdminStatCard
          title="Total Categories"
          value={categories.length}
          description="All catalog categories"
          icon={<span className="text-lg">▦</span>}
        />
        <AdminStatCard
          title="Active Categories"
          value={activeCount}
          description="Visible in catalog"
          icon={<span className="text-lg">✓</span>}
        />
        <AdminStatCard
          title="Products Assigned"
          value={totalProducts}
          description={`${inactiveCount} inactive categories`}
          icon={<span className="text-lg">□</span>}
        />
      </div>

      <AdminDataPage
        title="Category Management"
        description="Search, review and manage your categories."
        data={categories}
        columns={columns}
        searchPlaceholder="Search category name or slug..."
        searchKeys={["name", "slug", "description"]}
        filters={[
          {
            key: "status",
            label: "All Statuses",
            options: [
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ],
          },
        ]}
        actions={(item) => (
          <>
            <button
              type="button"
              onClick={() => openEdit(item)}
              className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => handleDelete(item)}
              className="rounded-lg px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
            >
              Delete
            </button>
          </>
        )}
      />

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
          >
            <h2 className="text-lg font-bold text-slate-900">
              {editing ? "Edit Category" : "Create Category"}
            </h2>

            <div className="mt-5 space-y-4">
              <label className="block text-sm font-medium text-slate-700">
                Category Name
                <input
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      name: event.target.value,
                      slug: editing
                        ? current.slug
                        : event.target.value
                            .toLowerCase()
                            .trim()
                            .replace(/\s+/g, "-"),
                    }))
                  }
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#B99A65]"
                  placeholder="e.g. Accessories"
                  maxLength={80}
                />
              </label>

              <label className="block text-sm font-medium text-slate-700">
                Slug
                <input
                  value={form.slug}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      slug: event.target.value,
                    }))
                  }
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#B99A65]"
                  placeholder="e.g. accessories"
                  maxLength={100}
                />
              </label>

              <label className="block text-sm font-medium text-slate-700">
                Description
                <textarea
                  value={form.description}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  rows={3}
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-[#B99A65]"
                  placeholder="Describe this category..."
                  maxLength={300}
                />
              </label>

              <label className="block text-sm font-medium text-slate-700">
                Status
                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      status: event.target.value,
                    }))
                  }
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-[#B99A65]"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </label>
            </div>

            {error && (
              <p className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                {error}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#172033] px-5 py-3 text-sm font-semibold text-white"
              >
                Save Category
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
