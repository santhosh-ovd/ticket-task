import {
  TICKET_PRIORITIES,
  TICKET_SORT_FIELDS,
  TICKET_STATUSES,
  type SortOrder,
  type TicketPriority,
  type TicketSortField,
  type TicketStatus,
} from "@/constants/ticketEnums";

export {
  SORT_ORDERS,
  TICKET_PRIORITIES,
  TICKET_SORT_FIELDS,
  TICKET_STATUSES,
} from "@/constants/ticketEnums";

export const PAGINATION_DEFAULTS = {
  INITIAL_PAGE: 1,
  PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 20] as const,
} as const;

export const SORT_DEFAULTS: { field: TicketSortField; orderBy: SortOrder } = {
  field: "updatedAt",
  orderBy: "desc",
};

export const UI_TIMING = {
  SEARCH_DEBOUNCE_MS: 300,
} as const;

export const UNASSIGNED_VALUE = "";
export const UNASSIGNED_LABEL = "Unassigned";

export const TICKET_TABLE_HEADERS = [
  "ID",
  "Title",
  "Priority",
  "Status",
  "Assignee",
  "Last Updated",
] as const;

export interface BadgeMeta {
  label: string;
  className: string;
}

export const STATUS_META: Record<TicketStatus, BadgeMeta> = {
  open: {
    label: "Open",
    className: "bg-sky-50 text-sky-700 ring-sky-200",
  },
  in_progress: {
    label: "In Progress",
    className: "bg-amber-50 text-amber-800 ring-amber-200",
  },
  resolved: {
    label: "Resolved",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
};

export const PRIORITY_META: Record<TicketPriority, BadgeMeta> = {
  low: {
    label: "Low",
    className: "bg-slate-100 text-slate-700 ring-slate-200",
  },
  medium: {
    label: "Medium",
    className: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  },
  high: {
    label: "High",
    className: "bg-orange-50 text-orange-700 ring-orange-200",
  },
  critical: {
    label: "Critical",
    className: "bg-rose-50 text-rose-700 ring-rose-200",
  },
};

const SORT_FIELD_LABELS: Record<TicketSortField, string> = {
  updatedAt: "Last Updated",
  createdAt: "Created Date",
  priority: "Priority",
  title: "Title",
  id: "Ticket ID",
};

export const STATUS_OPTIONS = TICKET_STATUSES.map((value) => ({
  value,
  label: STATUS_META[value].label,
}));

export const PRIORITY_OPTIONS = TICKET_PRIORITIES.map((value) => ({
  value,
  label: PRIORITY_META[value].label,
}));

export const SORT_OPTIONS = TICKET_SORT_FIELDS.map((value) => ({
  value,
  label: SORT_FIELD_LABELS[value],
}));
