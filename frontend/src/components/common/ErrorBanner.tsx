interface ErrorBannerProps {
  title?: string;
  message: string;
  details?: string[];
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorBanner({
  title = "Something went wrong",
  message,
  details,
  onRetry,
  retryLabel = "Retry",
}: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-semibold">{title}</p>
          <p className="mt-0.5 text-rose-700">{message}</p>
          {details && details.length > 0 && (
            <ul className="mt-2 list-disc pl-5 text-xs text-rose-700">
              {details.map((detail) => (
                <li key={detail}>{detail}</li>
              ))}
            </ul>
          )}
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="shrink-0 rounded-md border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
          >
            {retryLabel}
          </button>
        )}
      </div>
    </div>
  );
}
