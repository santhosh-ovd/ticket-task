import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { z } from "zod";
import { createValidationError } from "../config/appError.js";
import type { ValidationDetail } from "../routes/tickets/interface.js";

export interface RequestValidationSchemas {
  params?: z.ZodType;
  query?: z.ZodType;
  body?: z.ZodType;
}

export interface ValidatedRequestData {
  params?: unknown;
  query?: unknown;
  body?: unknown;
}

function formatZodIssues(
  issues: z.core.$ZodIssue[],
  fallbackField: string
): ValidationDetail[] {
  return issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join(".") : fallbackField,
    message: issue.message,
  }));
}

export function validateRequest(
  schemas: RequestValidationSchemas
): RequestHandler {
  return (req: Request, res: Response, next: NextFunction): void => {
    const details: ValidationDetail[] = [];
    const validated: ValidatedRequestData = {};

    if (schemas.params) {
      const parsed = schemas.params.safeParse(req.params);
      if (!parsed.success) {
        details.push(...formatZodIssues(parsed.error.issues, "params"));
      } else {
        validated.params = parsed.data;
      }
    }

    if (schemas.query) {
      const parsed = schemas.query.safeParse(req.query);
      if (!parsed.success) {
        details.push(...formatZodIssues(parsed.error.issues, "query"));
      } else {
        validated.query = parsed.data;
      }
    }

    if (schemas.body) {
      const parsed = schemas.body.safeParse(req.body);
      if (!parsed.success) {
        details.push(...formatZodIssues(parsed.error.issues, "body"));
      } else {
        validated.body = parsed.data;
      }
    }

    if (details.length > 0) {
      next(createValidationError(details));
      return;
    }

    res.locals.validated = validated;
    next();
  };
}

export function getValidated<T>(
  res: Response,
  part: keyof ValidatedRequestData
): T {
  return (res.locals.validated as ValidatedRequestData)[part] as T;
}
