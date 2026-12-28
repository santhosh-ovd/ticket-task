import type { SortOrder } from "@/types/ticketTypes";

interface FilterActionsProps {
  orderBy: SortOrder;
  hasActiveFilters: boolean;
  onToggleOrder: () => void;
  onClear: () => void;
}

export function FilterActions({ orderBy, hasActiveFilters, onToggleOrder, onClear }: FilterActionsProps) {
  return (
    <div className="flex gap-2 md:col-span-2">
      <button type="button" onClick={onToggleOrder} className="flex-1 rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100">
        {orderBy === "asc" ? "Asc ↑" : "Desc ↓"}
      </button>
      <button type="button" onClick={onClear} disabled={!hasActiveFilters} className="rounded-md border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40">
        Clear
      </button>
    </div>
  );
}
