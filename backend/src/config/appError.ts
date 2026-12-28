import {
  ERROR_CODES,
  ERROR_MESSAGES,
  HTTP_STATUS,
} from "../utils/constants.js";
import type { ErrorCode, ValidationDetail } from "../routes/tickets/interface.js";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: ErrorCode;
  public readonly details?: ValidationDetail[];

  constructor(
    statusCode: number,
    code: ErrorCode,
    message: string,
    details?: ValidationDetail[]
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function createValidationError(
  details: ValidationDetail[],
  message: string = ERROR_MESSAGES.VALIDATION_FAILED
): AppError {
  return new AppError(
    HTTP_STATUS.BAD_REQUEST,
    ERROR_CODES.VALIDATION_ERROR,
    message,
    details
  );
}

export function createNotFoundError(
  code: typeof ERROR_CODES.TICKET_NOT_FOUND | typeof ERROR_CODES.USER_NOT_FOUND | typeof ERROR_CODES.ROUTE_NOT_FOUND,
  message: string
): AppError {
  return new AppError(HTTP_STATUS.NOT_FOUND, code, message);
}

export function createVersionConflictError(): AppError {
  return new AppError(
    HTTP_STATUS.CONFLICT,
    ERROR_CODES.VERSION_CONFLICT,
    ERROR_MESSAGES.VERSION_CONFLICT
  );
}
