import { API_BASE_URL, ERROR_CODES } from "@/constants/apiConstants";
import type { ApiErrorPayload, ApiErrorResponse } from "@/types/ticketTypes";

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: ApiErrorPayload["details"];

  constructor(status: number, payload: ApiErrorPayload) {
    super(payload.message);
    this.name = "ApiError";
    this.status = status;
    this.code = payload.code;
    this.details = payload.details;
  }
}

function isApiErrorResponse(value: unknown): value is ApiErrorResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof (value as ApiErrorResponse).error?.message === "string" &&
    typeof (value as ApiErrorResponse).error?.code === "string"
  );
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiError(0, {
      code: ERROR_CODES.NETWORK_ERROR,
      message: "Unable to reach the server. Please verify the API is running.",
    });
  }

  let body: unknown = null;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      body = await response.json();
    } catch {
      throw new ApiError(response.status, {
        code: ERROR_CODES.INVALID_RESPONSE,
        message: "Received an unreadable JSON response from the server.",
      });
    }
  }

  if (!response.ok) {
    if (isApiErrorResponse(body)) {
      throw new ApiError(response.status, body.error);
    }
    throw new ApiError(response.status, {
      code: ERROR_CODES.INVALID_RESPONSE,
      message: `Request failed with status ${response.status}.`,
    });
  }

  if (body === null) {
    throw new ApiError(response.status, {
      code: ERROR_CODES.INVALID_RESPONSE,
      message: "Server returned an unexpected empty response.",
    });
  }

  return body as T;
}

export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return fallback;
}
