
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

  const inputClass =
    "w-full rounded-xl border border-[#EAE1D5] bg-[#FDFBF7] px-4 py-3 text-sm text-[#49382B] outline-none transition placeholder:text-[#B5A797] focus:border-[#A48669] focus:ring-2 focus:ring-[#A48669]/15 disabled:cursor-not-allowed disabled:bg-[#F0EAE1]";

  const labelClass =
    "mb-2 block text-sm font-medium text-[#49382B]";

  const primaryButtonClass =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-[#49382B] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#513B2D] disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <main
      dir="rtl"
      className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8"
    >
      {/* Header */}
      <header className="mb-8 flex flex-wrap items-center justify-between gap-5">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-[#A48669]">
            <span className="h-px w-6 bg-[#A48669]" />
            ADDRESS BOOK
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-[#49382B] sm:text-3xl">
            آدرس‌های من
          </h1>

          <p className="mt-2 text-sm leading-7 text-[#8D7B6A]">
            آدرس‌های ارسال سفارش خود را مدیریت کنید.
          </p>
        </div>

        {!formOpen && (
          <button
            type="button"
            onClick={openAddForm}
            className={primaryButtonClass}
          >
            <span className="text-lg leading-none">+</span>
            افزودن آدرس جدید
          </button>
        )}
      </header>

      {/* Messages */}
      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-4 text-sm leading-6 text-red-700"
        >
          <span className="mt-0.5">!</span>
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mb-5 flex items-start gap-3 rounded-xl border border-[#D8E5D5] bg-[#F1F6EF] px-4 py-4 text-sm leading-6 text-[#54734F]"
        >
          <span className="mt-0.5">✓</span>
          {success}
        </div>
      )}

      {/* Add / Edit Form */}
      {formOpen && (
        <section className="mb-8 overflow-hidden rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] shadow-[0_8px_30px_rgba(73,56,43,0.04)]">
          <div className="flex items-center justify-between gap-4 border-b border-[#EAE1D5] bg-[#F0EAE1]/60 px-5 py-5 sm:px-7">
            <div>
              <p className="mb-1 text-[10px] font-semibold tracking-[0.16em] text-[#A48669]">
                ADDRESS DETAILS
              </p>

              <h2 className="text-lg font-semibold text-[#49382B]">
                {editingId !== null
                  ? "ویرایش آدرس"
                  : "ثبت آدرس جدید"}
              </h2>
            </div>

            <button
              type="button"
              onClick={closeForm}
              disabled={saving}
              className="rounded-lg px-3 py-2 text-sm text-[#8D7B6A] transition hover:bg-[#EAE1D5] hover:text-[#49382B] disabled:opacity-50"
            >
              انصراف
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-5 sm:p-7">
            <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {formFields.map((field) => (
                <div key={field.name}>
                  <label
                    htmlFor={field.name}
                    className={labelClass}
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
                    className={inputClass}
                  />
                </div>
              ))}

              <div className="sm:col-span-2">
                <label
                  htmlFor="full_address"
                  className={labelClass}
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
                  className={`${inputClass} min-h-28 resize-y leading-7`}
                />
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="mb-4 text-sm leading-6 text-red-600"
              >
                {error}
              </p>
            )}

            <div className="flex flex-wrap gap-3 border-t border-[#EAE1D5] pt-5">
              <button
                type="submit"
                disabled={saving}
                className={primaryButtonClass}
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
                className="rounded-xl border border-[#DCCFC0] bg-transparent px-5 py-3 text-sm font-medium text-[#70543F] transition hover:bg-[#F0EAE1] disabled:opacity-50"
              >
                انصراف
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Address List */}
      <section aria-label="فهرست آدرس‌ها">
        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] px-5 py-14 text-center">
            <div className="mb-4 h-8 w-8 animate-spin rounded-full border-2 border-[#EAE1D5] border-t-[#70543F]" />

            <p className="text-sm text-[#8D7B6A]">
              در حال دریافت آدرس‌ها...
            </p>
          </div>
        ) : addresses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#DCCFC0] bg-[#FDFBF7] px-5 py-14 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F0EAE1] text-2xl text-[#70543F]">
              ⌖
            </div>

            <h2 className="text-lg font-semibold text-[#49382B]">
              هنوز آدرسی ثبت نکرده‌اید.
            </h2>

            <p className="mt-2 text-sm leading-7 text-[#8D7B6A]">
              برای شروع، اولین آدرس خود را اضافه کنید.
            </p>

            {!formOpen && (
              <button
                type="button"
                onClick={openAddForm}
                className={`${primaryButtonClass} mt-6`}
              >
                <span className="text-lg leading-none">+</span>
                افزودن اولین آدرس
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {addresses.map((address) => (
              <article
                key={address.id}
                className="group rounded-2xl border border-[#EAE1D5] bg-[#FDFBF7] p-5 shadow-[0_5px_20px_rgba(73,56,43,0.025)] transition duration-300 hover:-translate-y-0.5 hover:border-[#DCCFC0] hover:shadow-[0_12px_30px_rgba(73,56,43,0.07)] sm:p-6"
              >
                {/* Card Header */}
                <div className="mb-5 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0EAE1] text-lg text-[#70543F]">
                      ⌖
                    </div>

                    <div>
                      <h2 className="pt-1 font-semibold text-[#49382B]">
                        {address.title}
                      </h2>

                      {address.is_default && (
                        <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#F0EAE1] px-3 py-1 text-[11px] font-medium text-[#70543F]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#A48669]" />
                          آدرس پیش‌فرض
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="rounded-lg bg-[#F7F4EE] px-2.5 py-1.5 text-[11px] text-[#A48669]">
                    #{address.id}
                  </span>
                </div>

                {/* Card Details */}
                <div className="space-y-4 border-t border-[#EAE1D5] pt-5 text-sm leading-6">
                  <div>
                    <p className="mb-1 text-xs text-[#A48669]">
                      تحویل‌گیرنده
                    </p>
                    <p className="font-medium text-[#49382B]">
                      {address.recipient_name}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="mb-1 text-xs text-[#A48669]">
                        شماره موبایل
                      </p>
                      <p
                        dir="ltr"
                        className="text-left font-medium text-[#49382B]"
                      >
                        {address.phone}
                      </p>
                    </div>

                    <div>
                      <p className="mb-1 text-xs text-[#A48669]">
                        استان و شهر
                      </p>
                      <p className="font-medium text-[#49382B]">
                        {address.province}، {address.city}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-[#A48669]">
                      نشانی کامل
                    </p>
                    <p className="text-[#70543F]">
                      {address.full_address}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-xs text-[#A48669]">
                      کد پستی
                    </p>
                    <p
                      dir="ltr"
                      className="text-right font-medium text-[#49382B]"
                    >
                      {address.postal_code}
                    </p>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="mt-6 flex gap-3 border-t border-[#EAE1D5] pt-4">
                  <button
                    type="button"
                    onClick={() => openEditForm(address)}
                    disabled={saving || deletingId !== null}
                    className="flex-1 rounded-xl border border-[#DCCFC0] px-4 py-2.5 text-sm font-medium text-[#70543F] transition hover:border-[#A48669] hover:bg-[#F0EAE1] disabled:opacity-50"
                  >
                    ویرایش آدرس
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(address)}
                    disabled={
                      saving ||
                      deletingId !== null ||
                      String(deletingId) === String(address.id)
                    }
                    className="rounded-xl border border-[#E8D6D1] px-4 py-2.5 text-sm font-medium text-[#A45F52] transition hover:border-[#D8B6AD] hover:bg-[#FBF1EE] disabled:opacity-50"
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
