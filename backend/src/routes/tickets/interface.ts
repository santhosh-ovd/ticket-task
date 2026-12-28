import type { ERROR_CODES } from "../../utils/constants.js";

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
export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

export interface ValidationDetail {
  field: string;
  message: string;
}

export interface ApiErrorResponse {
  error: {
    code: ErrorCode;
    message: string;
    details?: ValidationDetail[];
  };
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

// Public API DTOs
export interface AssigneeDto {
  id: number;
  name: string;
}

export interface TicketSummaryDto {
  id: number;
  title: string;
  priority: TicketPriority;
  status: TicketStatus;
  assignee: AssigneeDto | null;
  updatedAt: string;
}

export interface TicketCommentDto {
  id: number;
  body: string;
  createdAt: string;
  author: AssigneeDto;
}

export interface TicketDetailDto extends TicketSummaryDto {
  description: string;
  createdAt: string;
  version: number;
  comments: TicketCommentDto[];
}

export interface TicketListResponse {
  data: TicketSummaryDto[];
  pagination: PaginationMeta;
}

// Validated request inputs
export interface ListTicketsQuery {
  status?: TicketStatus;
  priority?: TicketPriority;
  search?: string;
  page: number;
  pageSize: number;
  sort: TicketSortField;
  orderBy: SortOrder;
}

export interface UpdateTicketPayload {
  status: TicketStatus;
  assigneeId: number | null;
  version: number;
}
