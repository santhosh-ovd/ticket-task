"use client";

import { useCallback, useEffect, useState } from "react";
import { PAGINATION_DEFAULTS, SORT_DEFAULTS, UI_TIMING } from "@/constants/ticketConstants";
import type { PaginationMeta, TicketFiltersState, TicketSummaryDto } from "@/types/ticketTypes";
import { getErrorMessage } from "@/utils/apiClient";
import { fetchTickets } from "@/utils/ticketApi";
import { useDebouncedValue } from "./useDebouncedValue";

const INITIAL_FILTERS: TicketFiltersState = {
  status: "",
  priority: "",
  search: "",
  page: PAGINATION_DEFAULTS.INITIAL_PAGE,
  pageSize: PAGINATION_DEFAULTS.PAGE_SIZE,
  sort: SORT_DEFAULTS.field,
  orderBy: SORT_DEFAULTS.orderBy,
};

export function useTicketQueue() {
  const [filters, setFilters] = useState<TicketFiltersState>(INITIAL_FILTERS);
  const debouncedSearch = useDebouncedValue(filters.search, UI_TIMING.SEARCH_DEBOUNCE_MS);
  const [tickets, setTickets] = useState<TicketSummaryDto[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: INITIAL_FILTERS.page,
    pageSize: INITIAL_FILTERS.pageSize,
    total: 0,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    let isCancelled = false;
    setIsLoading(true);
    setError(null);

    fetchTickets({ ...filters, search: debouncedSearch })
      .then((response) => {
        if (isCancelled) return;
        setTickets(response.data);
        setPagination(response.pagination);
      })
      .catch((err) => {
        if (isCancelled) return;
        setError(getErrorMessage(err, "Failed to load tickets."));
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [
    filters.status,
    filters.priority,
    filters.page,
    filters.pageSize,
    filters.sort,
    filters.orderBy,
    debouncedSearch,
    reloadNonce,
  ]);

  const updateFilters = useCallback(
    (patch: Partial<TicketFiltersState>, resetPage = true) => {
      setFilters((current) => ({
        ...current,
        ...patch,
        page: resetPage ? PAGINATION_DEFAULTS.INITIAL_PAGE : (patch.page ?? current.page),
      }));
    },
    []
  );

  const retry = useCallback(() => setReloadNonce((n) => n + 1), []);
  const clearFilters = useCallback(() => setFilters(INITIAL_FILTERS), []);

  return {
    filters,
    tickets,
    pagination,
    isLoading,
    error,
    updateFilters,
    clearFilters,
    retry,
  };
}
