"use client";

import { useCallback, useState } from "react";
import { ERROR_CODES, HTTP_STATUS } from "@/constants/apiConstants";
import type { TicketDetailDto, UpdateTicketRequest, } from "@/types/ticketTypes";
import { ApiError, getErrorMessage } from "@/utils/apiClient";
import { updateTicket } from "@/utils/ticketApi";

export type SaveStatus = "idle" | "saving" | "success" | "conflict" | "error";

export function useTicketUpdate(ticketId: number, onSuccess: (updated: TicketDetailDto) => void) {
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<string[]>([]);

  const resetFeedback = useCallback(() => {
    setSaveStatus("idle");
    setFeedbackMessage(null);
    setFieldErrors([]);
  }, []);

  const submitUpdate = useCallback(
    async (payload: UpdateTicketRequest) => {
      setSaveStatus("saving");
      setFeedbackMessage(null);
      setFieldErrors([]);

      try {
        const updated = await updateTicket(ticketId, payload);
        onSuccess(updated);
        setSaveStatus("success");
        setFeedbackMessage(`Saved successfully (now version ${updated.version}).`);
      } catch (err) {
        if (
          err instanceof ApiError &&
          (err.status === HTTP_STATUS.CONFLICT ||
            err.code === ERROR_CODES.VERSION_CONFLICT)
        ) {
          setSaveStatus("conflict");
          setFeedbackMessage(err.message);
          return;
        }
        setSaveStatus("error");
        setFeedbackMessage(getErrorMessage(err, "Failed to update ticket."));
        if (err instanceof ApiError && err.details?.length) {
          setFieldErrors(err.details.map((d) => `${d.field}: ${d.message}`));
        }
      }
    },
    [ticketId, onSuccess]
  );

  return {
    saveStatus,
    feedbackMessage,
    fieldErrors,
    isSaving: saveStatus === "saving",
    submitUpdate,
    resetFeedback,
  };
}
