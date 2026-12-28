import { Badge } from "@/components/common/Badge";
import {
  PRIORITY_META,
  STATUS_META,
  UNASSIGNED_LABEL,
} from "@/constants/ticketConstants";
import type { TicketDetailDto } from "@/types/ticketTypes";
import { formatLocalDateTime } from "@/utils/date";

interface TicketMetaCardProps {
  ticket: TicketDetailDto;
}

export function TicketMetaCard({ ticket }: TicketMetaCardProps) {
  const metadataRows = [
    { label: "Ticket ID", value: `#${ticket.id}` },
    { label: "Version", value: `v${ticket.version}` },
    {
      label: "Assignee",
      value: ticket.assignee ? ticket.assignee.name : UNASSIGNED_LABEL,
    },
    { label: "Created", value: formatLocalDateTime(ticket.createdAt) },
    { label: "Last Updated", value: formatLocalDateTime(ticket.updatedAt) },
  ];

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge meta={PRIORITY_META[ticket.priority]} />
        <Badge meta={STATUS_META[ticket.status]} />
      </div>

      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
        Description
      </h2>
      <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
        {ticket.description}
      </p>

      <dl className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-3">
        {metadataRows.map((row) => (
          <div key={row.label}>
            <dt className="text-xs font-medium text-slate-500">{row.label}</dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-900">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
