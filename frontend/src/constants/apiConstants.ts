export const API_BASE_URL = "/api";

export const API_ROUTES = {
  TICKETS: "/tickets",
  TICKET_BY_ID: (ticketId: number) => `/tickets/${ticketId}`,
  USERS: "/users",
} as const;

export const HTTP_STATUS = {
  NOT_FOUND: 404,
  CONFLICT: 409,
} as const;

export const ERROR_CODES = {
  VERSION_CONFLICT: "VERSION_CONFLICT",
  TICKET_NOT_FOUND: "TICKET_NOT_FOUND",
  NETWORK_ERROR: "NETWORK_ERROR",
  INVALID_RESPONSE: "INVALID_RESPONSE",
} as const;
