import type {
  SortOrder,
  TicketPriority,
  TicketSortField,
  TicketStatus,
} from "@/constants/ticketEnums";

export type { SortOrder, TicketPriority, TicketSortField, TicketStatus };

export interface ValidationDetail {
  field: string;
  message: string;
}

export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: ValidationDetail[];
}

export interface ApiErrorResponse {
  error: ApiErrorPayload;
}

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

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface TicketListResponse {
  data: TicketSummaryDto[];
  pagination: PaginationMeta;
}

export interface TicketFiltersState {
  status: TicketStatus | "";
  priority: TicketPriority | "";
  search: string;
  page: number;
  pageSize: number;
  sort: TicketSortField;
  orderBy: SortOrder;
}

export interface UpdateTicketRequest {
  status: TicketStatus;
  assigneeId: number | null;
  version: number;
}
