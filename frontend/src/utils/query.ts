import type { TicketFiltersState } from "@/types/ticketTypes";

export function buildTicketsQueryString(filters: TicketFiltersState): string {
  const params = new URLSearchParams();
  params.set("page", String(filters.page));
  params.set("pageSize", String(filters.pageSize));
  params.set("sort", filters.sort);
  params.set("orderBy", filters.orderBy);

  if (filters.status) {
    params.set("status", filters.status);
  }
  if (filters.priority) {
    params.set("priority", filters.priority);
  }

  const trimmedSearch = filters.search.trim();
  if (trimmedSearch.length > 0) {
    params.set("search", trimmedSearch);
  }

  return params.toString();
}
