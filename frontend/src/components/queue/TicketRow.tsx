import Link from "next/link";
import { Badge } from "@/components/common/Badge";
import { PRIORITY_META, STATUS_META, UNASSIGNED_LABEL } from "@/constants/ticketConstants";
import type { TicketSummaryDto } from "@/types/ticketTypes";
import { formatLocalDateTime } from "@/utils/date";

interface TicketRowProps {
  ticket: TicketSummaryDto;
}

export function TicketRow({ ticket }: TicketRowProps) {
  return (
    <tr className="border-b border-slate-100 transition-colors last:border-b-0 hover:bg-slate-50">
      <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-slate-500">
        #{ticket.id}
      </td>
      <td className="px-4 py-3 text-sm font-medium text-slate-900">
        <Link
          href={`/tickets/${ticket.id}`}
          className="hover:text-sky-700 hover:underline"
        >
          {ticket.title}
        </Link>
      </td>
      <td className="whitespace-nowrap px-4 py-3">
        <Badge meta={PRIORITY_META[ticket.priority]} />
      </td>
      <td className="whitespace-nowrap px-4 py-3">
        <Badge meta={STATUS_META[ticket.status]} />
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
        {ticket.assignee ? (
          ticket.assignee.name
        ) : (
          <span className="italic text-slate-400">{UNASSIGNED_LABEL}</span>
        )}
      </td>
      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
        {formatLocalDateTime(ticket.updatedAt)}
      </td>
    </tr>
  );
}
