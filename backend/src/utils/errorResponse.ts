import type {
  ApiErrorResponse,
  ErrorCode,
  ValidationDetail,
} from "../routes/tickets/interface.js";

export function buildErrorResponse(
  code: ErrorCode,
  message: string,
  details?: ValidationDetail[]
): ApiErrorResponse {
  return {
    error: {
      code,
      message,
      ...(details && details.length > 0 ? { details } : {}),
    },
  };
}
