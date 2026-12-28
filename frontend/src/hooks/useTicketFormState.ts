"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  UNASSIGNED_LABEL,
  UNASSIGNED_VALUE,
} from "@/constants/ticketConstants";
import type {
  AssigneeDto,
  TicketDetailDto,
  TicketStatus,
  UpdateTicketRequest,
} from "@/types/ticketTypes";

interface UseTicketFormStateOptions {
  ticket: TicketDetailDto;
  users: AssigneeDto[];
  onSubmit: (payload: UpdateTicketRequest) => Promise<void>;
  onReload: () => Promise<void>;
}

export function useTicketFormState({
  ticket,
  users,
  onSubmit,
  onReload,
}: UseTicketFormStateOptions) {
  const [status, setStatus] = useState<TicketStatus>(ticket.status);
  const [assigneeValue, setAssigneeValue] = useState<string>(
    ticket.assignee ? String(ticket.assignee.id) : UNASSIGNED_VALUE
  );
  const [isReloading, setIsReloading] = useState(false);

  useEffect(() => {
    setStatus(ticket.status);
    setAssigneeValue(
      ticket.assignee ? String(ticket.assignee.id) : UNASSIGNED_VALUE
    );
  }, [ticket.id, ticket.version, ticket.status, ticket.assignee]);

  const assigneeOptions = [
    { value: UNASSIGNED_VALUE, label: UNASSIGNED_LABEL },
    ...users.map((user) => ({ value: String(user.id), label: user.name })),
  ];

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const assigneeId =
      assigneeValue === UNASSIGNED_VALUE ? null : Number(assigneeValue);
    await onSubmit({ status, assigneeId, version: ticket.version });
  };

  const handleReload = async () => {
    setIsReloading(true);
    try {
      await onReload();
    } finally {
      setIsReloading(false);
    }
  };

  return {
    status,
    setStatus,
    assigneeValue,
    setAssigneeValue,
    assigneeOptions,
    isReloading,
    handleSubmit,
    handleReload,
  };
}
