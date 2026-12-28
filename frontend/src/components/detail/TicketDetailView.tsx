"use client";

import Link from "next/link";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorBanner } from "@/components/common/ErrorBanner";
import { LoadingState } from "@/components/common/LoadingState";
import { PageHeader } from "@/components/common/PageHeader";
import { CommentList } from "@/components/detail/CommentList";
import { TicketMetaCard } from "@/components/detail/TicketMetaCard";
import { TicketUpdateForm } from "@/components/detail/TicketUpdateForm";
import { useTicketDetail } from "@/hooks/useTicketDetail";
import { useTicketUpdate } from "@/hooks/useTicketUpdate";

interface TicketDetailViewProps {
  ticketId: number;
}

export function TicketDetailView({ ticketId }: TicketDetailViewProps) {
  const {
    ticket,
    users,
    isLoading,
    isNotFound,
    error,
    setTicket,
    reloadTicket,
    retry,
  } = useTicketDetail(ticketId);

  const updateState = useTicketUpdate(ticketId, setTicket);

  const handleReloadLatest = async () => {
    const fresh = await reloadTicket();
    if (fresh) {
      updateState.resetFeedback();
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <PageHeader
        title={ticket ? ticket.title : `Ticket #${ticketId}`}
        subtitle={
          ticket ? `Ticket #${ticket.id} · Version ${ticket.version}` : undefined
        }
        action={
          <Link
            href="/"
            className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            ← Back to Queue
          </Link>
        }
      />

      {isLoading ? (
        <LoadingState label="Loading ticket details..." />
      ) : isNotFound ? (
        <EmptyState
          title="Ticket not found"
          description={`Ticket #${ticketId} does not exist or could not be found.`}
        />
      ) : error && !ticket ? (
        <ErrorBanner message={error} onRetry={retry} />
      ) : ticket ? (
        <div className="space-y-4">
          {error && <ErrorBanner message={error} onRetry={handleReloadLatest} />}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <TicketMetaCard ticket={ticket} />
              <CommentList comments={ticket.comments} />
            </div>
            <div>
              <TicketUpdateForm
                ticket={ticket}
                users={users}
                saveStatus={updateState.saveStatus}
                feedbackMessage={updateState.feedbackMessage}
                fieldErrors={updateState.fieldErrors}
                isSaving={updateState.isSaving}
                onSubmit={updateState.submitUpdate}
                onReload={handleReloadLatest}
              />
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
