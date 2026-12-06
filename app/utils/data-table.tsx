"use client";

import { useCallback } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  ColumnDef,
} from "@tanstack/react-table";
import { ChevronLeft, ChevronRight } from "lucide-react";

const DEFAULT_PAGE_SIZE = 10;

// ─── StatusBadge ─────────────────────────────────────────────────────

export function StatusBadge({ status }: { status: number }) {
  return status === 1 ? (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
      Activo
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-500 ring-1 ring-inset ring-gray-200">
      <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
      Inactivo
    </span>
  );
}

// ─── TablePagination ──────────────────────────────────────────────────

export function TablePagination({
  page,
  count,
  pageSize,
  onPage,
}: {
  page: number;
  count: number;
  pageSize: number;
  onPage: (p: number) => void;
}) {
  const totalPages = Math.ceil(count / pageSize);
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1,
  );

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-6 py-3.5 border-t border-gray-100 bg-gray-50/40">
      <p className="text-xs text-gray-500">
        Página <span className="font-medium text-gray-700">{page}</span> de{" "}
        <span className="font-medium text-gray-700">{totalPages}</span> ·{" "}
        {count} {count === 1 ? "registro" : "registros"}
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPage(page - 1)}
          disabled={page === 1}
          title="Anterior"
          className="p-1.5 rounded-md border border-gray-200 bg-white hover:bg-gray-100 hover:border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white transition-colors"
        >
          <ChevronLeft className="w-4 h-4 text-gray-600" />
        </button>

        {pages.map((p, i) => (
          <span key={p} className="flex items-center">
            {i > 0 && pages[i - 1] !== p - 1 && (
              <span className="px-1 text-xs text-gray-400">…</span>
            )}
            <button
              onClick={() => onPage(p)}
              className={`min-w-[32px] h-8 px-2 rounded-md text-xs font-medium transition-colors ${
                p === page
                  ? "bg-[#0056D2] text-white shadow-sm"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {p}
            </button>
          </span>
        ))}

        <button
          onClick={() => onPage(page + 1)}
          disabled={page === totalPages}
          title="Siguiente"
          className="p-1.5 rounded-md border border-gray-200 bg-white hover:bg-gray-100 hover:border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white transition-colors"
        >
          <ChevronRight className="w-4 h-4 text-gray-600" />
        </button>
      </div>
    </div>
  );
}

// ─── Filter types ─────────────────────────────────────────────────────

export interface SelectOption {
  value: string;
  label: string;
}

export interface FilterConfig {
  type: "search" | "select";
  key: string;
  placeholder?: string;
  options?: SelectOption[];
  defaultValue?: string;
}

// ─── DataTable ────────────────────────────────────────────────────────

export interface DataTableProps<T> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  columns: ColumnDef<T, any>[];
  data: T[];
  isLoading?: boolean;
  /** Total record count from the paginated API response */
  count?: number;
  pageSize?: number;
  filters?: FilterConfig[];
  emptyIcon?: React.ComponentType<{ className?: string }>;
  emptyMessage?: string;
  /** Controlled page — bypasses URL-based pagination when provided */
  controlledPage?: number;
  onPageChange?: (p: number) => void;
  /** Cuando se da, toda la fila abre el registro (sin botón "ver" aparte). */
  onRowClick?: (row: T) => void;
}

export function DataTable<T>({
  columns,
  data,
  isLoading = false,
  count = 0,
  pageSize = DEFAULT_PAGE_SIZE,
  filters,
  emptyIcon: EmptyIcon,
  emptyMessage = "No se encontraron resultados",
  controlledPage,
  onRowClick,
  onPageChange,
}: DataTableProps<T>) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlPage = Number(searchParams.get("page") ?? "1");
  const page = controlledPage ?? urlPage;

  const setParam = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([k, v]) => {
        if (!v || v === "all") params.delete(k);
        else params.set(k, v);
      });
      if (!("page" in updates)) params.delete("page");
      router.replace(`${pathname}?${params.toString()}`);
    },
    [router, pathname, searchParams],
  );

  const table = useReactTable({
    columns,
    data,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Filters */}
      {filters && filters.length > 0 && (
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/30 flex flex-col sm:flex-row gap-3">
          {filters.map((filter) => {
            if (filter.type === "search") {
              return (
                <div key={filter.key} className="relative flex-1 max-w-sm">
                  <input
                    type="text"
                    placeholder={filter.placeholder ?? "Buscar..."}
                    defaultValue={searchParams.get(filter.key) ?? ""}
                    onChange={(e) =>
                      setParam({ [filter.key]: e.target.value })
                    }
                    className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:border-[#0056D2] focus:ring-1 focus:ring-[#0056D2]/30 placeholder:text-gray-400 transition-shadow"
                  />
                  <svg
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
              );
            }

            if (filter.type === "select") {
              const fallback = filter.defaultValue ?? "all";
              return (
                <select
                  key={filter.key}
                  value={searchParams.get(filter.key) ?? fallback}
                  onChange={(e) =>
                    setParam({ [filter.key]: e.target.value })
                  }
                  className="text-sm border border-gray-200 rounded-lg bg-white px-3 py-2 focus:outline-none focus:border-[#0056D2] focus:ring-1 focus:ring-[#0056D2]/30 text-gray-600 transition-shadow"
                >
                  {filter.options?.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              );
            }

            return null;
          })}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50/70">
              {table.getHeaderGroups().map((hg) =>
                hg.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-6 py-3.5 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </th>
                )),
              )}
            </tr>
          </thead>
          <tbody>
            {isLoading &&
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="border-b border-gray-100">
                  {columns.map((_, j) => (
                    <td key={j} className="px-6 py-4">
                      <div
                        className="h-4 bg-gray-100 rounded animate-pulse"
                        style={{ animationDelay: `${i * 40}ms` }}
                      />
                    </td>
                  ))}
                </tr>
              ))}

            {!isLoading && data.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-6 py-20 text-center">
                  {EmptyIcon && (
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gray-50 mb-3">
                      <EmptyIcon className="w-7 h-7 text-gray-300" />
                    </div>
                  )}
                  <p className="text-sm font-medium text-gray-500">
                    {emptyMessage}
                  </p>
                </td>
              </tr>
            )}

            {!isLoading &&
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={
                    onRowClick ? () => onRowClick(row.original) : undefined
                  }
                  role={onRowClick ? "button" : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  onKeyDown={
                    onRowClick
                      ? (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            onRowClick(row.original);
                          }
                        }
                      : undefined
                  }
                  className={`group border-b border-gray-100 hover:bg-[#0056D2]/[0.03] transition-colors last:border-0 ${
                    onRowClick ? "cursor-pointer" : ""
                  }`}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className="px-6 py-4 text-sm text-gray-700 align-middle"
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {count > pageSize && (
        <TablePagination
          page={page}
          count={count}
          pageSize={pageSize}
          onPage={(p) => {
            if (onPageChange) {
              onPageChange(p);
            } else {
              setParam({ page: String(p) });
            }
          }}
        />
      )}
    </div>
  );
}