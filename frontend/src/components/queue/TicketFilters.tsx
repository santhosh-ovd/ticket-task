import { SelectField } from "@/components/common/SelectField";
import { FilterActions } from "@/components/queue/FilterActions";
import { PRIORITY_OPTIONS, SORT_OPTIONS, STATUS_OPTIONS, TICKET_PRIORITIES, TICKET_SORT_FIELDS, TICKET_STATUSES, } from "@/constants/ticketConstants";
import type { TicketFiltersState } from "@/types/ticketTypes";
import { assertOneOf, assertOptionalOneOf } from "@/utils/validation";

interface TicketFiltersProps {
  filters: TicketFiltersState;
  onFilterChange: (patch: Partial<TicketFiltersState>) => void;
  onClear: () => void;
}

export function TicketFilters({ filters, onFilterChange, onClear }: TicketFiltersProps) {
  const hasActiveFilters = Boolean(filters.status || filters.priority || filters.search.trim());

  return (
    <section aria-label="Ticket filters" className="mb-4 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs md:grid-cols-12">
      <input
        type="search"
        value={filters.search}
        onChange={(e) => onFilterChange({ search: e.target.value })}
        placeholder="Search by ticket title..."
        aria-label="Search tickets by title"
        className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs focus:border-slate-500 focus:outline-none md:col-span-4"
      />
      <SelectField
        value={filters.status}
        ariaLabel="Filter by status"
        placeholderOption="All Statuses"
        options={STATUS_OPTIONS}
        className="md:col-span-2"
        onChange={(value) =>
          onFilterChange({
            status: assertOptionalOneOf(value, TICKET_STATUSES, "status"),
          })
        }
      />
      <SelectField
        value={filters.priority}
        ariaLabel="Filter by priority"
        placeholderOption="All Priorities"
        options={PRIORITY_OPTIONS}
        className="md:col-span-2"
        onChange={(value) =>
          onFilterChange({
            priority: assertOptionalOneOf(value, TICKET_PRIORITIES, "priority"),
          })
        }
      />
      <SelectField
        value={filters.sort}
        ariaLabel="Sort tickets"
        options={SORT_OPTIONS.map((opt) => ({
          value: opt.value,
          label: `Sort: ${opt.label}`,
        }))}
        className="md:col-span-2"
        onChange={(value) =>
          onFilterChange({
            sort: assertOneOf(value, TICKET_SORT_FIELDS, "sort"),
          })
        }
      />
      <FilterActions
        orderBy={filters.orderBy}
        hasActiveFilters={hasActiveFilters}
        onToggleOrder={() =>
          onFilterChange({
            orderBy: filters.orderBy === "asc" ? "desc" : "asc",
          })
        }
        onClear={onClear}
      />
    </section>
  );
}
