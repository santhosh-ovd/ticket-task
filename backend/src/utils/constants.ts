import path from "node:path";
import type {
  SortOrder,
  TicketPriority,
  TicketSortField,
} from "../routes/tickets/interface.js";

export const APP_CONFIG = {
  PORT: 4000,
  FRONTEND_URL: "http://localhost:3000",
  DATABASE_PATH: path.resolve(process.cwd(), "database/ticket-assessment-data.sqlite"),
  API_BASE_PATH: "/api",
  SQLITE_BUSY_TIMEOUT_MS: 5000,
} as const;

export const PAGINATION_CONFIG = {
  DEFAULT_PAGE: 1,
  MIN_PAGE: 1,
  DEFAULT_PAGE_SIZE: 10,
  MIN_PAGE_SIZE: 10,
  MAX_PAGE_SIZE: 20,
} as const;

export const HTTP_STATUS = {
  OK: 200,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export const ERROR_CODES = {
  VALIDATION_ERROR: "VALIDATION_ERROR",
  INVALID_JSON: "INVALID_JSON",
  TICKET_NOT_FOUND: "TICKET_NOT_FOUND",
  USER_NOT_FOUND: "USER_NOT_FOUND",
  ROUTE_NOT_FOUND: "ROUTE_NOT_FOUND",
  VERSION_CONFLICT: "VERSION_CONFLICT",
  INTERNAL_ERROR: "INTERNAL_ERROR",
} as const;

export const ERROR_MESSAGES = {
  VALIDATION_FAILED: "The request contains invalid values.",
  INVALID_JSON: "Request body must be valid JSON.",
  TICKET_NOT_FOUND: "Ticket not found.",
  USER_NOT_FOUND: "Referenced assignee user does not exist.",
  ROUTE_NOT_FOUND: "The requested API endpoint does not exist.",
  VERSION_CONFLICT:
    "This ticket was changed by another user. Reload the latest ticket before saving again.",
  INTERNAL_ERROR: "An unexpected server error occurred.",
  HEALTH_OK: "Ticket Queue API is running",
} as const;

export const PRIORITY_RANK_MAP: Record<TicketPriority, number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

export const DEFAULT_SORT_FIELD: TicketSortField = "updatedAt";
export const DEFAULT_SORT_ORDER: SortOrder = "desc";

export function toSqliteDatabaseUrl(filePath: string): string {
  return `file:${filePath}`;
}
