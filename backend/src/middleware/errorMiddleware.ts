import type { NextFunction, Request, Response } from "express";
import {
  ERROR_CODES,
  ERROR_MESSAGES,
  HTTP_STATUS,
} from "../utils/constants.js";
import { AppError } from "../config/appError.js";
import { buildErrorResponse } from "../utils/errorResponse.js";

function isJsonSyntaxError(error: unknown): boolean {
  return (
    error instanceof SyntaxError &&
    "status" in error &&
    (error as { status?: number }).status === HTTP_STATUS.BAD_REQUEST &&
    "body" in error
  );
}

export function errorMiddleware(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (isJsonSyntaxError(error)) {
    res
      .status(HTTP_STATUS.BAD_REQUEST)
      .json(
        buildErrorResponse(
          ERROR_CODES.INVALID_JSON,
          ERROR_MESSAGES.INVALID_JSON
        )
      );
    return;
  }

  if (error instanceof AppError) {
    res
      .status(error.statusCode)
      .json(buildErrorResponse(error.code, error.message, error.details));
    return;
  }

  console.error("Unhandled API error:", error);
  res
    .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    .json(
      buildErrorResponse(
        ERROR_CODES.INTERNAL_ERROR,
        ERROR_MESSAGES.INTERNAL_ERROR
      )
    );
}
