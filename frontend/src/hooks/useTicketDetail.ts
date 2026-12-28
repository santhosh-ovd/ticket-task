"use client";

import { useCallback, useEffect, useState } from "react";
import { ERROR_CODES, HTTP_STATUS } from "@/constants/apiConstants";
import type { AssigneeDto, TicketDetailDto } from "@/types/ticketTypes";
import { ApiError, getErrorMessage } from "@/utils/apiClient";
import { fetchTicketDetail, fetchUsers } from "@/utils/ticketApi";

export function useTicketDetail(ticketId: number) {
  const [ticket, setTicket] = useState<TicketDetailDto | null>(null);
  const [users, setUsers] = useState<AssigneeDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setIsNotFound(false);

    try {
      const [ticketData, userList] = await Promise.all([
        fetchTicketDetail(ticketId),
        fetchUsers(),
      ]);
      setTicket(ticketData);
      setUsers(userList);
    } catch (err) {
      if (
        err instanceof ApiError &&
        (err.status === HTTP_STATUS.NOT_FOUND ||
          err.code === ERROR_CODES.TICKET_NOT_FOUND)
      ) {
        setIsNotFound(true);
        setTicket(null);
      } else {
        setError(getErrorMessage(err, "Failed to load ticket details."));
      }
    } finally {
      setIsLoading(false);
    }
  }, [ticketId]);

  const reloadTicket = useCallback(async (): Promise<TicketDetailDto | null> => {
    setError(null);
    try {
      const freshTicket = await fetchTicketDetail(ticketId);
      setTicket(freshTicket);
      setIsNotFound(false);
      return freshTicket;
    } catch (err) {
      setError(getErrorMessage(err, "Failed to reload latest ticket."));
      return null;
    }
  }, [ticketId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  return {
    ticket,
    users,
    isLoading,
    isNotFound,
    error,
    setTicket,
    reloadTicket,
    retry: loadData,
  };
}
