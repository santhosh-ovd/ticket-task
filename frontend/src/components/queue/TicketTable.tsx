import { TicketRow } from "@/components/queue/TicketRow";
import { TICKET_TABLE_HEADERS } from "@/constants/ticketConstants";
import type { TicketSummaryDto } from "@/types/ticketTypes";

interface TicketTableProps {
  tickets: TicketSummaryDto[];
}

export function TicketTable({ tickets }: TicketTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
      <table className="min-w-full border-collapse text-left">
        <thead className="bg-slate-50">
          <tr className="border-b border-slate-200">
            {TICKET_TABLE_HEADERS.map((label) => (
              <th key={label} scope="col" className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <TicketRow key={ticket.id} ticket={ticket} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
