export const TICKET_STATUSES = ["open", "in_progress", "resolved"] as const;
export const TICKET_PRIORITIES = [
  "low",
  "medium",
  "high",
  "critical",
] as const;

export const TICKET_SORT_FIELDS = [
  "updatedAt",
  "createdAt",
  "priority",
  "title",
  "id",
] as const;

export const SORT_ORDERS = ["asc", "desc"] as const;

export type TicketStatus = (typeof TICKET_STATUSES)[number];
export type TicketPriority = (typeof TICKET_PRIORITIES)[number];
export type TicketSortField = (typeof TICKET_SORT_FIELDS)[number];
export type SortOrder = (typeof SORT_ORDERS)[number];
