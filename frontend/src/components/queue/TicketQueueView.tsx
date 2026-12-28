"use client";

import { EmptyState } from "@/components/common/EmptyState";
import { ErrorBanner } from "@/components/common/ErrorBanner";
import { LoadingState } from "@/components/common/LoadingState";
import { PageHeader } from "@/components/common/PageHeader";
import { PaginationBar } from "@/components/queue/PaginationBar";
import { TicketFilters } from "@/components/queue/TicketFilters";
import { TicketTable } from "@/components/queue/TicketTable";
import { useTicketQueue } from "@/hooks/useTicketQueue";

export function TicketQueueView() {
  const { filters, tickets, pagination, isLoading, error, updateFilters, clearFilters, retry } = useTicketQueue();

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <PageHeader
        title="Ticket Manager"
        subtitle="Browse, filter, search, and manage support tickets."
      />

      <TicketFilters
        filters={filters}
        onFilterChange={(patch) => updateFilters(patch, true)}
        onClear={clearFilters}
      />

      {isLoading ? (
        <LoadingState label="Loading tickets..." />
      ) : error ? (
        <ErrorBanner message={error} onRetry={retry} />
      ) : tickets.length === 0 ? (
        <EmptyState
          title="No matching tickets found"
          description="Try adjusting your search query or clearing active filters."
          actionLabel="Clear filters"
          onAction={clearFilters}
        />
      ) : (
        <>
          <TicketTable tickets={tickets} />
          <PaginationBar
            pagination={pagination}
            onPageChange={(nextPage) => updateFilters({ page: nextPage }, false)}
            onPageSizeChange={(nextPageSize) =>
              updateFilters({ pageSize: nextPageSize }, true)
            }
          />
        </>
      )}
    </main>
  );
}
