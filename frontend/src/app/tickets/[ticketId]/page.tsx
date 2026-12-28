import Link from "next/link";
import { EmptyState } from "@/components/common/EmptyState";
import { TicketDetailView } from "@/components/detail/TicketDetailView";

interface TicketPageProps {
  params: Promise<{ ticketId: string }>;
}

const POSITIVE_ID_REGEX = /^[1-9]\d*$/;

export default async function TicketPage({ params }: TicketPageProps) {
  const { ticketId } = await params;

  if (!POSITIVE_ID_REGEX.test(ticketId)) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12">
        <EmptyState title="Invalid ticket ID" description="Ticket IDs must be positive whole numbers." />
        <div className="mt-4 text-center">
          <Link href="/" className="text-sm font-medium text-sky-700 hover:underline">
            ← Back to Queue
          </Link>
        </div>
      </main>
    );
  }

  return <TicketDetailView ticketId={Number(ticketId)} />;
}
