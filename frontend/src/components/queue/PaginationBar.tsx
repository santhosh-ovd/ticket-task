import { PAGINATION_DEFAULTS } from "@/constants/ticketConstants";
import type { PaginationMeta } from "@/types/ticketTypes";

interface PaginationBarProps {
  pagination: PaginationMeta;
  onPageChange: (nextPage: number) => void;
  onPageSizeChange: (nextPageSize: number) => void;
}

const BUTTON_CLASS =
  "rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

export function PaginationBar({ pagination, onPageChange, onPageSizeChange }: PaginationBarProps) {
  const { page, pageSize, total, totalPages } = pagination;
  const isFirstPage = page <= 1;
  const isLastPage = totalPages === 0 || page >= totalPages;

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-xs">
      <p className="text-xs sm:text-sm">
        Showing page <span className="font-semibold">{totalPages === 0 ? 0 : page}</span> of{" "}
        <span className="font-semibold">{totalPages}</span> ({total} total tickets)
      </p>

      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2 text-xs text-slate-500">
          Rows
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            aria-label="Tickets per page"
            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-800"
          >
            {PAGINATION_DEFAULTS.PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isFirstPage}
            onClick={() => onPageChange(page - 1)}
            className={BUTTON_CLASS}
          >
            Previous
          </button>
          <button
            type="button"
            disabled={isLastPage}
            onClick={() => onPageChange(page + 1)}
            className={BUTTON_CLASS}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
