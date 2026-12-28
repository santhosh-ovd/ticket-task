import { API_ROUTES } from "@/constants/apiConstants";
import type { AssigneeDto, TicketDetailDto, TicketFiltersState, TicketListResponse, UpdateTicketRequest, } from "@/types/ticketTypes";
import { apiRequest } from "./apiClient";
import { buildTicketsQueryString } from "./query";

export function fetchTickets(filters: TicketFiltersState): Promise<TicketListResponse> {
  const queryString = buildTicketsQueryString(filters);
  return apiRequest<TicketListResponse>(`${API_ROUTES.TICKETS}?${queryString}`);
}

export async function fetchTicketDetail(ticketId: number): Promise<TicketDetailDto> {
  const response = await apiRequest<{ data: TicketDetailDto }>(API_ROUTES.TICKET_BY_ID(ticketId));
  return response.data;
}

export async function fetchUsers(): Promise<AssigneeDto[]> {
  const response = await apiRequest<{ data: AssigneeDto[] }>(API_ROUTES.USERS);
  return response.data;
}

export async function updateTicket(ticketId: number, payload: UpdateTicketRequest): Promise<TicketDetailDto> {
  const response = await apiRequest<{ data: TicketDetailDto }>(API_ROUTES.TICKET_BY_ID(ticketId), {
    method: "PATCH",
    body: JSON.stringify(payload),
  }
  );
  return response.data;
}
