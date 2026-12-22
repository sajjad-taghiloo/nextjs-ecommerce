
"use client";

import { useEffect, useMemo, useState } from "react";

const PAGE_SIZE = 8;

export default function AdminDataPage({
  title,
  description,
  data,
  columns,
  searchPlaceholder = "Search...",
  searchKeys = [],
  filters = [],
  actions,
  emptyMessage = "No records found.",
}) {
  const [search, setSearch] = useState("");
  const [filterValues, setFilterValues] = useState({});
  const [page, setPage] = useState(1);

  const filteredData = useMemo(() => {
    let result = [...data];

    const term = search.trim().toLowerCase();

    if (term) {
      result = result.filter((item) =>
        searchKeys.some((key) =>
          String(item[key] ?? "")
            .toLowerCase()
            .includes(term)
        )
      );
    }

    filters.forEach((filter) => {
      const selected = filterValues[filter.key];

      if (selected && selected !== "all") {
        result = result.filter(
          (item) => String(item[filter.key]) === selected
        );
      }
    });

    return result;
  }, [data, search, searchKeys, filters, filterValues]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredData.length / PAGE_SIZE)
  );

  const safePage = Math.min(page, totalPages);

  const visibleData = filteredData.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  useEffect(() => {
    setPage(1);
  }, [search, filterValues]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 p-5 sm:p-6">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            {title}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {description}
          </p>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(220px,1fr)_repeat(2,minmax(150px,0.7fr))]">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#B99A65] focus:ring-4 focus:ring-[#B99A65]/10"
          />

          {filters.map((filter) => (
            <select
              key={filter.key}
              value={filterValues[filter.key] || "all"}
              onChange={(event) =>
                setFilterValues((current) => ({
                  ...current,
                  [filter.key]: event.target.value,
                }))
              }
              className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-[#B99A65]"
            >
              <option value="all">{filter.label}</option>
              {filter.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          ))}
        </div>

        <p className="mt-4 text-xs text-slate-500">
          {filteredData.length} records found
        </p>
      </div>

      {visibleData.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <p className="text-sm font-semibold text-slate-700">
            {emptyMessage}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Try changing your search or filters.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
            <thead>
              <tr className="border-y border-slate-100 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                {columns.map((column) => (
                  <th key={column.key} className="px-5 py-4">
                    {column.label}
                  </th>
                ))}

                {actions && (
                  <th className="px-5 py-4 text-right">
                    Actions
                  </th>
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {visibleData.map((item) => (
                <tr
                  key={item.id}
                  className="transition hover:bg-slate-50/70"
                >
                  {columns.map((column) => (
                    <td
  key={column.key}
  className={`px-5 py-4 align-middle text-sm text-slate-600 ${
    column.className || ""
  }`}
>
                      {column.render
                        ? column.render(item)
                        : item[column.key] ?? "—"}
                    </td>
                  ))}

                  {actions && (
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        {actions(item)}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row">
        <p className="text-xs text-slate-500">
          Showing{" "}
          {filteredData.length === 0
            ? 0
            : (safePage - 1) * PAGE_SIZE + 1}
          {" "}to{" "}
          {Math.min(safePage * PAGE_SIZE, filteredData.length)}
          {" "}of {filteredData.length}
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage === 1}
            onClick={() => setPage((current) => current - 1)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
          >
            Previous
          </button>

          <span className="min-w-20 text-center text-xs text-slate-600">
            Page {safePage} of {totalPages}
          </span>

          <button
            type="button"
            disabled={safePage === totalPages}
            onClick={() => setPage((current) => current + 1)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  );
}
