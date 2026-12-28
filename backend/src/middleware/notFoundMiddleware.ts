import type { Request, Response } from "express";
import {
  ERROR_CODES,
  ERROR_MESSAGES,
  HTTP_STATUS,
} from "../utils/constants.js";
import { buildErrorResponse } from "../utils/errorResponse.js";

export function notFoundMiddleware(_req: Request, res: Response): void {
  res
    .status(HTTP_STATUS.NOT_FOUND)
    .json(
      buildErrorResponse(
        ERROR_CODES.ROUTE_NOT_FOUND,
        ERROR_MESSAGES.ROUTE_NOT_FOUND
      )
    );
}
