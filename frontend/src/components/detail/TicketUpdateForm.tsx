"use client";

import { SelectField } from "@/components/common/SelectField";
import { UpdateFeedback } from "@/components/detail/UpdateFeedback";
import { STATUS_OPTIONS, TICKET_STATUSES } from "@/constants/ticketConstants";
import { useTicketFormState } from "@/hooks/useTicketFormState";
import type { SaveStatus } from "@/hooks/useTicketUpdate";
import type {
  AssigneeDto,
  TicketDetailDto,
  UpdateTicketRequest,
} from "@/types/ticketTypes";
import { assertOneOf } from "@/utils/validation";

interface TicketUpdateFormProps {
  ticket: TicketDetailDto;
  users: AssigneeDto[];
  saveStatus: SaveStatus;
  feedbackMessage: string | null;
  fieldErrors: string[];
  isSaving: boolean;
  onSubmit: (payload: UpdateTicketRequest) => Promise<void>;
  onReload: () => Promise<void>;
}

export function TicketUpdateForm({
  ticket,
  users,
  saveStatus,
  feedbackMessage,
  fieldErrors,
  isSaving,
  onSubmit,
  onReload,
}: TicketUpdateFormProps) {
  const form = useTicketFormState({ ticket, users, onSubmit, onReload });

  return (
    <form
      onSubmit={form.handleSubmit}
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-900">
          Update Ticket
        </h2>
        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
          v{ticket.version}
        </span>
      </div>

      <UpdateFeedback
        saveStatus={saveStatus}
        message={feedbackMessage}
        fieldErrors={fieldErrors}
        isReloading={form.isReloading}
        onReload={form.handleReload}
      />

      <SelectField
        label="Status"
        value={form.status}
        options={STATUS_OPTIONS}
        disabled={isSaving}
        onChange={(value) =>
          form.setStatus(assertOneOf(value, TICKET_STATUSES, "status"))
        }
      />

      <SelectField
        label="Assignee"
        value={form.assigneeValue}
        options={form.assigneeOptions}
        disabled={isSaving}
        onChange={form.setAssigneeValue}
      />

      <button
        type="submit"
        disabled={isSaving}
        className="w-full rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSaving ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
}
