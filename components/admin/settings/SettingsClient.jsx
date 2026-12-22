
"use client";

import { useEffect, useState } from "react";

const initialSettings = {
  storeName: "",
  storeEmail: "",
  storePhone: "",
  currency: "USD",
  timezone: "Europe/Berlin",
  storeDescription: "",
  maintenanceMode: false,
  emailNotifications: true,
  orderNotifications: true,
  autoConfirmOrders: false,
};

function SettingToggle({
  label,
  description,
  checked,
  onChange,
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <p className="text-sm font-semibold text-slate-800">
          {label}
        </p>

        <p className="mt-1 text-xs leading-5 text-slate-500">
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-[#9A7A48]" : "bg-slate-300"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}

export default function SettingsClient() {
  const [settings, setSettings] = useState(initialSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-[#B99A65] focus:ring-4 focus:ring-[#B99A65]/10";

  // دریافت تنظیمات از دیتابیس
  useEffect(() => {
    let active = true;

    async function loadSettings() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/api/admin/settings",
          {
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.error || "Failed to load settings."
          );
        }

        if (active) {
          setSettings(data.settings);
        }
      } catch (err) {
        if (active) {
          setError(
            err.message || "Failed to load settings."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadSettings();

    return () => {
      active = false;
    };
  }, []);

  // تغییر مقادیر فرم
  function updateField(field, value) {
    setSettings((current) => ({
      ...current,
      [field]: value,
    }));

    setSaved(false);
    setError("");
  }

  // ذخیره تنظیمات در دیتابیس
  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setSaving(true);
      setSaved(false);
      setError("");

      const response = await fetch(
        "/api/admin/settings",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(settings),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Failed to save settings."
        );
      }

      setSettings(data.settings);
      setSaved(true);
    } catch (err) {
      setError(
        err.message || "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  // برگشت به آخرین مقادیر ذخیره‌شده
  async function discardChanges() {
    try {
      setError("");
      setSaved(false);
      setLoading(true);

      const response = await fetch(
        "/api/admin/settings",
        {
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Failed to reload settings."
        );
      }

      setSettings(data.settings);
    } catch (err) {
      setError(
        err.message || "Failed to reload settings."
      );
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-[#9A7A48]" />

        <p className="mt-4 text-sm text-slate-500">
          Loading store settings...
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-7"
    >
      {/* Page Header */}
      <div>
        <p className="text-xs text-slate-400">
          Dashboard / Settings
        </p>

        <h1 className="mt-3 text-3xl font-bold text-slate-900">
          Settings
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Configure your store preferences and administration options.
        </p>
      </div>

      {/* General Information */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="border-b border-slate-100 pb-4">
          <h2 className="font-bold text-slate-900">
            General Information
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Basic information displayed for your store.
          </p>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-medium text-slate-700">
            Store Name

            <input
              name="storeName"
              value={settings.storeName}
              onChange={(event) =>
                updateField("storeName", event.target.value)
              }
              className={inputClass}
              maxLength={100}
              required
            />
          </label>

          <label className="text-sm font-medium text-slate-700">
            Store Email

            <input
              name="storeEmail"
              type="email"
              value={settings.storeEmail}
              onChange={(event) =>
                updateField("storeEmail", event.target.value)
              }
              className={inputClass}
              maxLength={150}
              required
            />
          </label>

          <label className="text-sm font-medium text-slate-700">
            Phone Number

            <input
              name="storePhone"
              type="tel"
              value={settings.storePhone}
              onChange={(event) =>
                updateField("storePhone", event.target.value)
              }
              className={inputClass}
              maxLength={40}
            />
          </label>

          <label className="text-sm font-medium text-slate-700">
            Currency

            <select
              name="currency"
              value={settings.currency}
              onChange={(event) =>
                updateField("currency", event.target.value)
              }
              className={inputClass}
            >
              <option value="USD">USD - US Dollar</option>
              <option value="EUR">EUR - Euro</option>
              <option value="GBP">GBP - British Pound</option>
              <option value="AZN">AZN - Azerbaijani Manat</option>
              <option value="IRR">IRR - Iranian Rial</option>
            </select>
          </label>

          <label className="text-sm font-medium text-slate-700 sm:col-span-2">
            Store Description

            <textarea
              name="storeDescription"
              rows={3}
              value={settings.storeDescription}
              onChange={(event) =>
                updateField(
                  "storeDescription",
                  event.target.value
                )
              }
              className={inputClass}
              maxLength={300}
            />
          </label>
        </div>
      </section>

      {/* Regional Settings */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="border-b border-slate-100 pb-4">
          <h2 className="font-bold text-slate-900">
            Regional Settings
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Configure the store timezone and regional preferences.
          </p>
        </div>

        <div className="mt-5 max-w-xl">
          <label className="text-sm font-medium text-slate-700">
            Timezone

            <select
              name="timezone"
              value={settings.timezone}
              onChange={(event) =>
                updateField("timezone", event.target.value)
              }
              className={inputClass}
            >
              <option value="Europe/Berlin">
                Europe/Berlin
              </option>

              <option value="Europe/London">
                Europe/London
              </option>

              <option value="America/New_York">
                America/New_York
              </option>

              <option value="Asia/Dubai">
                Asia/Dubai
              </option>

              <option value="UTC">UTC</option>
            </select>
          </label>
        </div>
      </section>

      {/* Notifications */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="border-b border-slate-100 pb-4">
          <h2 className="font-bold text-slate-900">
            Notifications
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Control which store events should trigger notifications.
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          <SettingToggle
            label="Email Notifications"
            description="Enable general store email notifications."
            checked={settings.emailNotifications}
            onChange={(value) =>
              updateField("emailNotifications", value)
            }
          />

          <SettingToggle
            label="Order Notifications"
            description="Receive notifications when a new order is placed."
            checked={settings.orderNotifications}
            onChange={(value) =>
              updateField("orderNotifications", value)
            }
          />
        </div>
      </section>

      {/* Order Preferences */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="border-b border-slate-100 pb-4">
          <h2 className="font-bold text-slate-900">
            Order Preferences
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Configure how incoming orders should be handled.
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          <SettingToggle
            label="Automatically Confirm Orders"
            description="Automatically mark new eligible orders as confirmed."
            checked={settings.autoConfirmOrders}
            onChange={(value) =>
              updateField("autoConfirmOrders", value)
            }
          />
        </div>
      </section>

      {/* Maintenance Mode */}
      <section className="rounded-2xl border border-rose-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="border-b border-rose-100 pb-4">
          <h2 className="font-bold text-rose-700">
            Maintenance Mode
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Enable this option when you want to temporarily disable public storefront access.
          </p>
        </div>

        <SettingToggle
          label="Enable Maintenance Mode"
          description="The setting is stored, but storefront access control must be implemented separately."
          checked={settings.maintenanceMode}
          onChange={(value) =>
            updateField("maintenanceMode", value)
          }
        />
      </section>

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* Save Changes */}
      <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div>
          {saved ? (
            <p className="text-sm font-semibold text-emerald-700">
              Settings saved successfully.
            </p>
          ) : (
            <p className="text-sm text-slate-500">
              Remember to save your changes.
            </p>
          )}

          <p className="mt-1 text-xs text-slate-400">
            Your settings are stored in the database.
          </p>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <button
            type="button"
            onClick={discardChanges}
            disabled={saving}
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Discard Changes
          </button>

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#172033] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#26344F] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </form>
  );
}
