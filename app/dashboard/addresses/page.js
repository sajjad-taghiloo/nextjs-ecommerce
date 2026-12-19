
"use client";

import { useCallback, useEffect, useState } from "react";

const emptyForm = {
  title: "",
  recipient_name: "",
  phone: "",
  province: "",
  city: "",
  full_address: "",
  postal_code: "",
};

const formFields = [
  {
    name: "title",
    label: "عنوان آدرس",
    placeholder: "مثلاً خانه یا محل کار",
    maxLength: 100,
  },
  {
    name: "recipient_name",
    label: "نام تحویل‌گیرنده",
    placeholder: "نام و نام خانوادگی",
    maxLength: 150,
  },
  {
    name: "phone",
    label: "شماره موبایل",
    placeholder: "شماره تماس تحویل‌گیرنده",
    maxLength: 20,
    type: "tel",
  },
  {
    name: "province",
    label: "استان",
    placeholder: "مثلاً تهران",
    maxLength: 100,
  },
  {
    name: "city",
    label: "شهر",
    placeholder: "مثلاً تهران",
    maxLength: 100,
  },
  {
    name: "postal_code",
    label: "کد پستی",
    placeholder: "کد پستی ۱۰ رقمی",
    maxLength: 20,
  },
];

async function readApiResponse(response) {
  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return response.json();
  }

  const text = await response.text();

  console.error("Non-JSON API response:", {
    status: response.status,
    body: text.slice(0, 500),
  });

  throw new Error(
    `سرور پاسخ JSON برنگرداند. کد وضعیت: ${response.status}`
  );
}

export default function AddressesPage() {
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadAddresses = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/addresses", {
        method: "GET",
        cache: "no-store",
      });

      const data = await readApiResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "دریافت آدرس‌ها ناموفق بود."
        );
      }

      setAddresses(data.addresses);
    } catch (error) {
      console.error("Load addresses error:", error);
      setError(
        error.message || "دریافت آدرس‌ها با خطا مواجه شد."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  function openAddForm() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
    setSuccess("");
    setFormOpen(true);
  }

  function openEditForm(address) {
    setEditingId(address.id);

    setForm({
      title: address.title ?? "",
      recipient_name: address.recipient_name ?? "",
      phone: address.phone ?? "",
      province: address.province ?? "",
      city: address.city ?? "",
      full_address: address.full_address ?? "",
      postal_code: address.postal_code ?? "",
    });

    setError("");
    setSuccess("");
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    setSaving(true);
    setError("");
    setSuccess("");

    const isEditing = editingId !== null;

    const url = isEditing
      ? `/api/addresses/${editingId}`
      : "/api/addresses";

    try {
      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await readApiResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "ذخیره آدرس ناموفق بود."
        );
      }

      setSuccess(data.message || "آدرس ذخیره شد.");

      // پاسخ API شامل آدرس ذخیره‌شده است؛
      // فهرست را از سرور دوباره دریافت می‌کنیم.
      await loadAddresses();

      setFormOpen(false);
      setEditingId(null);
      setForm({ ...emptyForm });
    } catch (error) {
      console.error("Save address error:", error);

      setError(
        error.message || "ذخیره آدرس با خطا مواجه شد."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(address) {
    const confirmed = window.confirm(
      `آدرس «${address.title}» حذف شود؟`
    );

    if (!confirmed || deletingId !== null) return;

    setDeletingId(address.id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `/api/addresses/${address.id}`,
        {
          method: "DELETE",
        }
      );

      const data = await readApiResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "حذف آدرس ناموفق بود."
        );
      }

      setAddresses((previousAddresses) =>
        previousAddresses.filter(
          (item) => String(item.id) !== String(address.id)
        )
      );

      setSuccess(data.message || "آدرس حذف شد.");

      if (String(editingId) === String(address.id)) {
        closeForm();
      }
    } catch (error) {
      console.error("Delete address error:", error);

      setError(
        error.message || "حذف آدرس با خطا مواجه شد."
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main
      dir="rtl"
      className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6"
    >
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            آدرس‌های من
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            آدرس‌های ارسال سفارش خود را مدیریت کنید.
          </p>
        </div>

        {!formOpen && (
          <button
            type="button"
            onClick={openAddForm}
            className="rounded-lg bg-gray-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-700"
          >
            افزودن آدرس جدید
          </button>
        )}
      </header>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          {success}
        </div>
      )}

      {formOpen && (
        <section className="mb-8 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-gray-900">
              {editingId !== null
                ? "ویرایش آدرس"
                : "ثبت آدرس جدید"}
            </h2>

            <button
              type="button"
              onClick={closeForm}
              disabled={saving}
              className="text-sm text-gray-500 hover:text-gray-900 disabled:opacity-50"
            >
              انصراف
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {formFields.map((field) => (
                <div key={field.name}>
                  <label
                    htmlFor={field.name}
                    className="mb-2 block text-sm font-medium text-gray-700"
                  >
                    {field.label}
                  </label>

                  <input
                    id={field.name}
                    name={field.name}
                    type={field.type || "text"}
                    value={form[field.name]}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    maxLength={field.maxLength}
                    required
                    disabled={saving}
                    autoComplete="off"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-gray-900 focus:ring-1 focus:ring-gray-900 disabled:bg-gray-100"
                  />
                </div>
              ))}

              <div className="sm:col-span-2">
                <label
                  htmlFor="full_address"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  نشانی کامل
                </label>

                <textarea
                  id="full_address"
                  name="full_address"
                  value={form.full_address}
                  onChange={handleChange}
                  placeholder="خیابان، کوچه، پلاک، واحد و سایر جزئیات"
                  maxLength={2000}
                  rows={4}
                  required
                  disabled={saving}
                  className="w-full resize-y rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-gray-900 focus:ring-1 focus:ring-gray-900 disabled:bg-gray-100"
                />
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="mt-4 text-sm text-red-600"
              >
                {error}
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-gray-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "در حال ذخیره..."
                  : editingId !== null
                    ? "ذخیره تغییرات"
                    : "ثبت آدرس"}
              </button>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
              >
                انصراف
              </button>
            </div>
          </form>
        </section>
      )}

      <section aria-label="فهرست آدرس‌ها">
        {loading ? (
          <div className="rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-500">
            در حال دریافت آدرس‌ها...
          </div>
        ) : addresses.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 px-5 py-12 text-center">
            <h2 className="font-semibold text-gray-800">
              هنوز آدرسی ثبت نکرده‌اید.
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              برای شروع، اولین آدرس خود را اضافه کنید.
            </p>

            {!formOpen && (
              <button
                type="button"
                onClick={openAddForm}
                className="mt-5 rounded-lg bg-gray-900 px-5 py-3 text-sm font-medium text-white hover:bg-gray-700"
              >
                افزودن اولین آدرس
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {addresses.map((address) => (
              <article
                key={address.id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-gray-900">
                      {address.title}
                    </h2>

                    {address.is_default && (
                      <span className="mt-2 inline-block rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">
                        آدرس پیش‌فرض
                      </span>
                    )}
                  </div>

                  <span className="text-xs text-gray-400">
                    #{address.id}
                  </span>
                </div>

                <div className="space-y-3 text-sm leading-6 text-gray-600">
                  <p>
                    <span className="font-medium text-gray-800">
                      تحویل‌گیرنده:
                    </span>{" "}
                    {address.recipient_name}
                  </p>

                  <p>
                    <span className="font-medium text-gray-800">
                      موبایل:
                    </span>{" "}
                    <span dir="ltr" className="inline-block">
                      {address.phone}
                    </span>
                  </p>

                  <p>
                    <span className="font-medium text-gray-800">
                      استان و شهر:
                    </span>{" "}
                    {address.province}، {address.city}
                  </p>

                  <p>
                    <span className="font-medium text-gray-800">
                      نشانی:
                    </span>{" "}
                    {address.full_address}
                  </p>

                  <p>
                    <span className="font-medium text-gray-800">
                      کد پستی:
                    </span>{" "}
                    <span dir="ltr" className="inline-block">
                      {address.postal_code}
                    </span>
                  </p>
                </div>

                <div className="mt-5 flex gap-3 border-t border-gray-100 pt-4">
                  <button
                    type="button"
                    onClick={() => openEditForm(address)}
                    disabled={saving || deletingId !== null}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  >
                    ویرایش
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(address)}
                    disabled={
                      saving ||
                      deletingId !== null ||
                      String(deletingId) === String(address.id)
                    }
                    className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    {String(deletingId) === String(address.id)
                      ? "در حال حذف..."
                      : "حذف"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
