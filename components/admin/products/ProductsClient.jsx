
"use client";

import { useEffect, useMemo, useState } from "react";
import AdminStatCard from "@/components/admin/AdminStatCard";
import { productStatuses } from "@/lib/admin/mock-products";

const ITEMS_PER_PAGE = 8;

const initialForm = {
  name: "",
  sku: "",
  category: "",
  price: "",
  stock: "",
  status: "active",
};

// --------------------------------------------------
// Helper Functions
// --------------------------------------------------

function formatPrice(price) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(price) || 0);
}

function formatDate(date) {
  if (!date) return "—";

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

function getStatusInfo(status) {
  const statuses = {
    active: {
      label: "Active",
      className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    },
    draft: {
      label: "Draft",
      className: "bg-slate-100 text-slate-600 ring-slate-500/20",
    },
    out_of_stock: {
      label: "Out of stock",
      className: "bg-rose-50 text-rose-700 ring-rose-600/20",
    },
  };

  return statuses[status] || statuses.draft;
}

// --------------------------------------------------
// Status Badge
// --------------------------------------------------

function StatusBadge({ status }) {
  const info = getStatusInfo(status);

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${info.className}`}
    >
      {info.label}
    </span>
  );
}

// --------------------------------------------------
// Product Modal
// --------------------------------------------------

function ProductModal({
  open,
  onClose,
  onSubmit,
  editingProduct,
  products,
  categories,
  saving,
}) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    setError("");

    if (editingProduct) {
      setForm({
        name: editingProduct.name,
        sku: editingProduct.sku,
        category: editingProduct.category,
        price: String(editingProduct.price),
        stock: String(editingProduct.stock),
        status: editingProduct.status,
      });
    } else {
      setForm({
        ...initialForm,
        category: categories[0] || "",
      });
    }
  }, [open, editingProduct, categories]);

  if (!open) return null;

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const name = form.name.trim();
    const sku = form.sku.trim();
    const price = Number(form.price);
    const stock = Number(form.stock);

    if (!name || !sku) {
      setError("Product name and SKU are required.");
      return;
    }

    if (
      form.price.trim() === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setError("Please enter a valid price.");
      return;
    }

    if (
      form.stock.trim() === "" ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      setError("Stock must be a non-negative whole number.");
      return;
    }

    if (!form.category) {
      setError("Please select a category.");
      return;
    }

    const duplicateSku = products.some(
      (product) =>
        product.sku.toLowerCase() === sku.toLowerCase() &&
        product.id !== editingProduct?.id
    );

    if (duplicateSku) {
      setError("This SKU is already in use.");
      return;
    }

    let status = form.status;

    if (stock === 0 && status === "active") {
      status = "out_of_stock";
    }

    try {
      const result = await onSubmit({
        name,
        sku,
        category: form.category,
        price,
        stock,
        status,
      });

      if (result?.error) {
        setError(result.error);
      }
    } catch (error) {
      setError(error.message || "Something went wrong.");
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#B99A65] focus:ring-4 focus:ring-[#B99A65]/10";

  const labelClass = "text-sm font-medium text-slate-700";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2
              id="product-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              {editingProduct ? "Edit Product" : "Add New Product"}
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Enter the product information below.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className={labelClass}>
              Product Name

              <input
                autoFocus
                type="text"
                value={form.name}
                onChange={(event) =>
                  updateField("name", event.target.value)
                }
                placeholder="e.g. Premium Leather Bag"
                className={inputClass}
                maxLength={120}
                required
              />
            </label>

            <label className={labelClass}>
              SKU

              <input
                type="text"
                value={form.sku}
                onChange={(event) =>
                  updateField("sku", event.target.value)
                }
                placeholder="e.g. BAG-1001"
                className={inputClass}
                maxLength={40}
                required
              />
            </label>

            <label className={labelClass}>
              Category

              <select
                value={form.category}
                onChange={(event) =>
                  updateField("category", event.target.value)
                }
                className={inputClass}
                required
              >
                <option value="" disabled>
                  Select category
                </option>

                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label className={labelClass}>
              Price (USD)

              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(event) =>
                  updateField("price", event.target.value)
                }
                placeholder="0.00"
                className={inputClass}
                required
              />
            </label>

            <label className={labelClass}>
              Stock Quantity

              <input
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={(event) =>
                  updateField("stock", event.target.value)
                }
                placeholder="0"
                className={inputClass}
                required
              />
            </label>

            <label className={labelClass}>
              Status

              <select
                value={form.status}
                onChange={(event) =>
                  updateField("status", event.target.value)
                }
                className={inputClass}
              >
                {productStatuses.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              {error}
            </p>
          )}

          <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#172033] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#26344F] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingProduct
                  ? "Save Changes"
                  : "Create Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// --------------------------------------------------
// Search Icon
// --------------------------------------------------

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-5 w-5"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m16 16 4 4" />
    </svg>
  );
}

// --------------------------------------------------
// Product Table
// --------------------------------------------------

function ProductTable({
  products,
  onEdit,
  onDelete,
  loading,
  deletingId,
}) {
  if (loading) {
    return (
      <div className="px-6 py-16 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-[#B99A65]" />

        <p className="mt-4 text-sm text-slate-500">
          Loading products...
        </p>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="px-6 py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            className="h-7 w-7"
          >
            <path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9Z" />
            <path d="m4.5 7.5 7.5 4 7.5-4" />
          </svg>
        </div>

        <h3 className="mt-4 text-sm font-semibold text-slate-800">
          No products found
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Try changing your search or filter criteria.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[850px] text-left">
        <thead>
          <tr className="border-y border-slate-100 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <th className="px-6 py-4">Product</th>
            <th className="px-4 py-4">SKU</th>
            <th className="px-4 py-4">Category</th>
            <th className="px-4 py-4">Price</th>
            <th className="px-4 py-4">Stock</th>
            <th className="px-4 py-4">Status</th>
            <th className="px-4 py-4">Created</th>
            <th className="px-6 py-4 text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {products.map((product) => (
            <tr
              key={product.id}
              className="transition hover:bg-slate-50/70"
            >
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0EAE1] text-sm font-bold text-[#70543F]">
                    {product.name.charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <p className="max-w-[210px] truncate text-sm font-semibold text-slate-800">
                      {product.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      ID: {product.id}
                    </p>
                  </div>
                </div>
              </td>

              <td className="px-4 py-4 text-sm text-slate-600">
                {product.sku}
              </td>

              <td className="px-4 py-4 text-sm text-slate-600">
                {product.category}
              </td>

              <td className="px-4 py-4 text-sm font-semibold text-slate-800">
                {formatPrice(product.price)}
              </td>

              <td className="px-4 py-4">
                <span
                  className={`text-sm font-semibold ${
                    product.stock === 0
                      ? "text-rose-600"
                      : product.stock <= 5
                        ? "text-amber-600"
                        : "text-slate-700"
                  }`}
                >
                  {product.stock}
                </span>

                <span className="ml-1 text-xs text-slate-400">
                  units
                </span>
              </td>

              <td className="px-4 py-4">
                <StatusBadge status={product.status} />
              </td>

              <td className="px-4 py-4 text-sm text-slate-500">
                {formatDate(product.createdAt)}
              </td>

              <td className="px-6 py-4">
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(product)}
                    className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(product)}
                    disabled={deletingId === product.id}
                    className="rounded-lg px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingId === product.id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// --------------------------------------------------
// Products Client
// --------------------------------------------------

export default function ProductsClient() {
  // Products from PostgreSQL
  const [products, setProducts] = useState([]);

  // Request states
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [pageError, setPageError] = useState("");

  // Filters and sorting
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Categories from actual products
  const categories = useMemo(() => {
    return [
      ...new Set(products.map((product) => product.category)),
    ]
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
  }, [products]);

  // --------------------------------------------------
  // Fetch Products
  // --------------------------------------------------

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProducts() {
      try {
        setIsLoading(true);
        setPageError("");

        const response = await fetch("/api/admin/products", {
          method: "GET",
          signal: controller.signal,
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.error || "Failed to fetch products"
          );
        }

        setProducts(data.products);
      } catch (error) {
        if (error.name === "AbortError") return;

        console.error("Fetch products error:", error);

        setPageError(
          error.message || "Failed to load products."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    fetchProducts();

    return () => controller.abort();
  }, []);

  // --------------------------------------------------
  // Statistics
  // --------------------------------------------------

  const stats = useMemo(() => {
    return {
      total: products.length,

      active: products.filter(
        (product) => product.status === "active"
      ).length,

      outOfStock: products.filter(
        (product) => product.status === "out_of_stock"
      ).length,

      lowStock: products.filter(
        (product) =>
          product.stock > 0 && product.stock <= 5
      ).length,
    };
  }, [products]);

  // --------------------------------------------------
  // Search, Filter and Sort
  // --------------------------------------------------

  const filteredProducts = useMemo(() => {
    let result = [...products];

    const normalizedSearch = search.trim().toLowerCase();

    if (normalizedSearch) {
      result = result.filter((product) => {
        return (
          product.name.toLowerCase().includes(normalizedSearch) ||
          product.sku.toLowerCase().includes(normalizedSearch) ||
          String(product.id).includes(normalizedSearch)
        );
      });
    }

    if (categoryFilter !== "all") {
      result = result.filter(
        (product) => product.category === categoryFilter
      );
    }

    if (statusFilter !== "all") {
      result = result.filter(
        (product) => product.status === statusFilter
      );
    }

    switch (sortBy) {
      case "name":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;

      case "price_low":
        result.sort((a, b) => a.price - b.price);
        break;

      case "price_high":
        result.sort((a, b) => b.price - a.price);
        break;

      case "stock":
        result.sort((a, b) => a.stock - b.stock);
        break;

      case "oldest":
        result.sort(
          (a, b) =>
            new Date(a.createdAt) - new Date(b.createdAt)
        );
        break;

      default:
        result.sort(
          (a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        );
    }

    return result;
  }, [
    products,
    search,
    categoryFilter,
    statusFilter,
    sortBy,
  ]);

  // --------------------------------------------------
  // Pagination
  // --------------------------------------------------

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedProducts = filteredProducts.slice(
    (safeCurrentPage - 1) * ITEMS_PER_PAGE,
    safeCurrentPage * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, categoryFilter, statusFilter, sortBy]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // --------------------------------------------------
  // Modal Actions
  // --------------------------------------------------

  function openCreateModal() {
    setEditingProduct(null);
    setModalOpen(true);
  }

  function openEditModal(product) {
    setEditingProduct(product);
    setModalOpen(true);
  }

  function closeModal() {
    if (isSaving) return;

    setModalOpen(false);
    setEditingProduct(null);
  }

  // --------------------------------------------------
  // Create and Update Product
  // --------------------------------------------------

  async function handleSaveProduct(formData) {
    try {
      setIsSaving(true);
      setPageError("");

      const isEditing = Boolean(editingProduct);

      const url = isEditing
        ? `/api/admin/products/${editingProduct.id}`
        : "/api/admin/products";

      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Failed to save product"
        );
      }

      const savedProduct = data.product;

      if (isEditing) {
        setProducts((current) =>
          current.map((product) =>
            product.id === savedProduct.id
              ? savedProduct
              : product
          )
        );
      } else {
        setProducts((current) => [
          savedProduct,
          ...current,
        ]);

        setCurrentPage(1);
      }

      setModalOpen(false);
      setEditingProduct(null);

      return { success: true };
    } catch (error) {
      console.error("Save product error:", error);

      return {
        error: error.message || "Failed to save product.",
      };
    } finally {
      setIsSaving(false);
    }
  }

  // --------------------------------------------------
  // Delete Product
  // --------------------------------------------------

  async function handleDeleteProduct(product) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(product.id);
      setPageError("");

      const response = await fetch(
        `/api/admin/products/${product.id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Failed to delete product"
        );
      }

      setProducts((current) =>
        current.filter((item) => item.id !== product.id)
      );
    } catch (error) {
      console.error("Delete product error:", error);

      setPageError(
        error.message || "Failed to delete product."
      );
    } finally {
      setDeletingId(null);
    }
  }

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  const selectClass =
    "rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-700 outline-none transition focus:border-[#B99A65] focus:ring-4 focus:ring-[#B99A65]/10";

  return (
    <div className="space-y-7">
      {/* Header */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <span>Dashboard</span>
            <span>/</span>
            <span className="text-slate-600">Products</span>
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Products
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your store inventory, product details and availability.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          disabled={isLoading || isSaving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#172033] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#26344F] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="text-lg leading-none">+</span>
          Add Product
        </button>
      </div>

      {/* Error Message */}

      {pageError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {pageError}
        </div>
      )}

      {/* Statistics */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          title="Total Products"
          value={isLoading ? "—" : stats.total}
          description="Products in catalog"
          trend="All items"
          trendType="neutral"
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
              <path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9Z" />
              <path d="m4.5 7.5 7.5 4 7.5-4" />
            </svg>
          }
        />

        <AdminStatCard
          title="Active Products"
          value={isLoading ? "—" : stats.active}
          description="Currently available"
          trend="Published"
          trendType="positive"
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
              <path d="m5 12 4 4L19 6" />
              <circle cx="12" cy="12" r="9" />
            </svg>
          }
        />

        <AdminStatCard
          title="Out of Stock"
          value={isLoading ? "—" : stats.outOfStock}
          description="Products unavailable"
          trend="Needs attention"
          trendType="negative"
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
              <circle cx="12" cy="12" r="9" />
              <path d="m9 9 6 6m0-6-6 6" />
            </svg>
          }
        />

        <AdminStatCard
          title="Low Stock"
          value={isLoading ? "—" : stats.lowStock}
          description="5 units or fewer"
          trend="Restock soon"
          trendType="negative"
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
              <path d="M12 3 2.8 19h18.4L12 3Z" />
              <path d="M12 9v4m0 3h.01" />
            </svg>
          }
        />
      </div>

      {/* Product Inventory */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Product Inventory
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Browse and manage all products in your catalog.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="rounded-lg bg-slate-100 px-3 py-2">
                {isLoading ? "Loading..." : `${filteredProducts.length} results`}
              </span>
            </div>
          </div>

          {/* Filters */}

          <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(220px,1.5fr)_1fr_1fr_1fr]">
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                <SearchIcon />
              </span>

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, SKU or ID..."
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#B99A65] focus:ring-4 focus:ring-[#B99A65]/10"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(event.target.value)
              }
              className={selectClass}
              aria-label="Filter by category"
            >
              <option value="all">All Categories</option>

              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              className={selectClass}
              aria-label="Filter by status"
            >
              <option value="all">All Statuses</option>

              {productStatuses.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              className={selectClass}
              aria-label="Sort products"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name">Name: A to Z</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
              <option value="stock">Lowest Stock</option>
            </select>
          </div>
        </div>

        {/* Table */}

        <ProductTable
          products={paginatedProducts}
          onEdit={openEditModal}
          onDelete={handleDeleteProduct}
          loading={isLoading}
          deletingId={deletingId}
        />

        {/* Pagination */}

        <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:px-6">
          <p className="text-xs text-slate-500">
            Showing{" "}
            {filteredProducts.length === 0
              ? 0
              : (safeCurrentPage - 1) * ITEMS_PER_PAGE + 1}
            {" "}to{" "}
            {Math.min(
              safeCurrentPage * ITEMS_PER_PAGE,
              filteredProducts.length
            )}
            {" "}of {filteredProducts.length} products
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
              disabled={safeCurrentPage === 1 || isLoading}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="min-w-20 text-center text-xs font-medium text-slate-600">
              Page {safeCurrentPage} of {totalPages}
            </span>

            <button
              type="button"
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
              disabled={safeCurrentPage === totalPages || isLoading}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {/* Product Modal */}

      <ProductModal
        open={modalOpen}
        onClose={closeModal}
        onSubmit={handleSaveProduct}
        editingProduct={editingProduct}
        products={products}
        categories={categories}
        saving={isSaving}
      />
    </div>
  );
}
