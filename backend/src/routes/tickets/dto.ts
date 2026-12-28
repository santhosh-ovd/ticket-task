import { z } from "zod";
import { DEFAULT_SORT_FIELD, DEFAULT_SORT_ORDER, PAGINATION_CONFIG } from "../../utils/constants.js";
import { parsePositiveIntegerString } from "../../utils/validation.js";
import { SORT_ORDERS, TICKET_PRIORITIES, TICKET_SORT_FIELDS, TICKET_STATUSES } from "./interface.js";

function preprocessOptionalQueryParam(value: unknown): unknown {
  if (value === undefined) return undefined;
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  return value;
}

function positiveIntFromString(field: string) {
  return z.string().transform((raw, ctx) => {
    const parsed = parsePositiveIntegerString(raw);
    if (parsed === null) {
      ctx.addIssue({ code: "custom", message: `${field} must be a positive integer.` });
      return z.NEVER;
    }
    return parsed;
  });
}

const positiveSafeInt = z.number().int().safe().min(1);

export const TicketIdParamsDto = z.strictObject({
  ticketId: positiveIntFromString("ticketId"),
});

export const ListTicketsQueryDto = z.strictObject({
  status: z.preprocess(
    preprocessOptionalQueryParam,
    z.enum(TICKET_STATUSES).optional()
  ),
  priority: z.preprocess(
    preprocessOptionalQueryParam,
    z.enum(TICKET_PRIORITIES).optional()
  ),
  search: z.preprocess(preprocessOptionalQueryParam, z.string().optional()),
  page: z
    .preprocess(
      preprocessOptionalQueryParam,
      positiveIntFromString("page")
        .pipe(z.number().min(PAGINATION_CONFIG.MIN_PAGE))
        .optional()
    )
    .transform((value) => value ?? PAGINATION_CONFIG.DEFAULT_PAGE),
  pageSize: z
    .preprocess(
      preprocessOptionalQueryParam,
      positiveIntFromString("pageSize")
        .pipe(
          z
            .number()
            .min(PAGINATION_CONFIG.MIN_PAGE_SIZE)
            .max(PAGINATION_CONFIG.MAX_PAGE_SIZE)
        )
        .optional()
    )
    .transform((value) => value ?? PAGINATION_CONFIG.DEFAULT_PAGE_SIZE),
  sort: z
    .preprocess(
      preprocessOptionalQueryParam,
      z.enum(TICKET_SORT_FIELDS).optional()
    )
    .transform((value) => value ?? DEFAULT_SORT_FIELD),
  orderBy: z
    .preprocess((value) => {
      const normalized = preprocessOptionalQueryParam(value);
      return typeof normalized === "string"
        ? normalized.toLowerCase()
        : normalized;
    }, z.enum(SORT_ORDERS).optional())
    .transform((value) => value ?? DEFAULT_SORT_ORDER),
});

export const UpdateTicketBodyDto = z.strictObject({
  status: z.enum(TICKET_STATUSES),
  assigneeId: positiveSafeInt.nullable(),
  version: positiveSafeInt,
});

export type TicketIdParams = z.infer<typeof TicketIdParamsDto>;
export type ListTicketsQueryDtoType = z.infer<typeof ListTicketsQueryDto>;
export type UpdateTicketBodyDtoType = z.infer<typeof UpdateTicketBodyDto>;
