import { ErrorBanner } from "@/components/common/ErrorBanner";
import { ConflictBanner } from "@/components/detail/ConflictBanner";
import type { SaveStatus } from "@/hooks/useTicketUpdate";

interface UpdateFeedbackProps {
  saveStatus: SaveStatus;
  message: string | null;
  fieldErrors: string[];
  isReloading: boolean;
  onReload: () => void;
}

export function UpdateFeedback({
  saveStatus,
  message,
  fieldErrors,
  isReloading,
  onReload,
}: UpdateFeedbackProps) {
  if (!message) {
    return null;
  }

  if (saveStatus === "conflict") {
    return (
      <ConflictBanner
        message={message}
        onReload={onReload}
        isReloading={isReloading}
      />
    );
  }

  if (saveStatus === "error") {
    return <ErrorBanner message={message} details={fieldErrors} />;
  }

  if (saveStatus === "success") {
    return (
      <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
        {message}
      </p>
    );
  }

  return null;
}
