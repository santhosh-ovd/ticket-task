interface ConflictBannerProps {
  message: string;
  onReload: () => void;
  isReloading?: boolean;
}

export function ConflictBanner({
  message,
  onReload,
  isReloading = false,
}: ConflictBannerProps) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-semibold">Update conflict detected</p>
          <p className="mt-0.5 text-amber-800">{message}</p>
        </div>
        <button
          type="button"
          onClick={onReload}
          disabled={isReloading}
          className="shrink-0 rounded-md bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-700 disabled:opacity-50"
        >
          {isReloading ? "Reloading..." : "Reload latest ticket"}
        </button>
      </div>
    </div>
  );
}
