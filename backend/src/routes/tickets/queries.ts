import { Prisma } from "@prisma/client";
import { ERROR_CODES, ERROR_MESSAGES, PRIORITY_RANK_MAP } from "../../utils/constants.js";
import { prisma } from "../../config/database.js";
import { createNotFoundError, createValidationError, createVersionConflictError } from "../../config/appError.js";
import { getCurrentUtcIso, toIsoUtc } from "../../utils/date.js";
import { buildPaginationMeta, getPaginationOffset } from "../../utils/pagination.js";
import { assertOneOf } from "../../utils/validation.js";
import { findUserById } from "../users/queries.js";
import {
  SORT_ORDERS,
  TICKET_PRIORITIES,
  TICKET_SORT_FIELDS,
  TICKET_STATUSES,
  type AssigneeDto,
  type ListTicketsQuery,
  type TicketDetailDto,
  type TicketListResponse,
  type TicketSummaryDto,
  type UpdateTicketPayload,
} from "./interface.js";

const TICKET_SUMMARY_SELECT = {
  id: true,
  title: true,
  priority: true,
  status: true,
  updatedAt: true,
  assignee: { select: { id: true, name: true } },
} as const;

const makeFieldError = (field: string) => (message: string) =>
  createValidationError([{ field, message }]);

function mapAssignee(assignee: AssigneeDto | null): AssigneeDto | null {
  return assignee ? { id: assignee.id, name: assignee.name } : null;
}

function parseStoredStatus(value: unknown) {
  return assertOneOf(value, TICKET_STATUSES, "status");
}

function parseStoredPriority(value: unknown) {
  return assertOneOf(value, TICKET_PRIORITIES, "priority");
}

function validateQueryEnums(query: ListTicketsQuery): ListTicketsQuery {
  return {
    ...query,
    status:
      query.status !== undefined
        ? assertOneOf(
          query.status,
          TICKET_STATUSES,
          "status",
          makeFieldError("status")
        )
        : undefined,
    priority:
      query.priority !== undefined
        ? assertOneOf(
          query.priority,
          TICKET_PRIORITIES,
          "priority",
          makeFieldError("priority")
        )
        : undefined,
    sort: assertOneOf(
      query.sort,
      TICKET_SORT_FIELDS,
      "sort",
      makeFieldError("sort")
    ),
    orderBy: assertOneOf(
      query.orderBy,
      SORT_ORDERS,
      "orderBy",
      makeFieldError("orderBy")
    ),
  };
}

function mapSummary(ticket: { id: number; title: string; priority: string; status: string; updatedAt: string; assignee: AssigneeDto | null; }): TicketSummaryDto {
  return {
    id: ticket.id,
    title: ticket.title,
    priority: parseStoredPriority(ticket.priority),
    status: parseStoredStatus(ticket.status),
    assignee: mapAssignee(ticket.assignee),
    updatedAt: toIsoUtc(ticket.updatedAt),
  };
}

function buildPrismaWhere(query: ListTicketsQuery): Prisma.TicketWhereInput {
  const where: Prisma.TicketWhereInput = {};
  if (query.status !== undefined) where.status = query.status;
  if (query.priority !== undefined) where.priority = query.priority;
  if (query.search !== undefined && !/[%_]/.test(query.search)) {
    where.title = { contains: query.search };
  }
  return where;
}

function buildPrismaOrderBy(query: ListTicketsQuery): Prisma.TicketOrderByWithRelationInput[] {
  const direction: Prisma.SortOrder = query.orderBy === "asc" ? "asc" : "desc";
  switch (query.sort) {
    case "createdAt":
      return [{ createdAt: direction }, { id: "asc" }];
    case "title":
      return [{ title: direction }, { id: "asc" }];
    case "id":
      return [{ id: direction }];
    case "updatedAt":
      return [{ updatedAt: direction }, { id: "asc" }];
    case "priority":
      return [{ id: "asc" }];
  }
}

export async function listTickets(rawQuery: ListTicketsQuery): Promise<TicketListResponse> {
  const query = validateQueryEnums(rawQuery);
  const where = buildPrismaWhere(query);
  const orderBy = buildPrismaOrderBy(query);
  const offset = getPaginationOffset(query.page, query.pageSize);
  const needsInMemorySortOrLiteralFilter = query.sort === "priority" || (query.search !== undefined && /[%_]/.test(query.search));

  if (needsInMemorySortOrLiteralFilter) {
    const rows = await prisma.ticket.findMany({
      where,
      orderBy,
      select: TICKET_SUMMARY_SELECT,
    });

    const normalizedSearchTerm = query.search?.toLowerCase();
    const filtered = normalizedSearchTerm !== undefined ? rows.filter((row) => row.title.toLowerCase().includes(normalizedSearchTerm)) : rows;

    const sorted =
      query.sort === "priority"
        ? [...filtered].sort((a, b) => {
          const diff =
            PRIORITY_RANK_MAP[parseStoredPriority(a.priority)] -
            PRIORITY_RANK_MAP[parseStoredPriority(b.priority)];
          if (diff !== 0) {
            return query.orderBy === "asc" ? diff : -diff;
          }
          return a.id - b.id;
        })
        : filtered;

    const pageRows = sorted.slice(offset, offset + query.pageSize);
    return {
      data: pageRows.map(mapSummary),
      pagination: buildPaginationMeta(
        query.page,
        query.pageSize,
        sorted.length
      ),
    };
  }

  const [total, tickets] = await Promise.all([
    prisma.ticket.count({ where }),
    prisma.ticket.findMany({
      where,
      orderBy,
      skip: offset,
      take: query.pageSize,
      select: TICKET_SUMMARY_SELECT,
    }),
  ]);

  return {
    data: tickets.map(mapSummary),
    pagination: buildPaginationMeta(query.page, query.pageSize, total),
  };
}

export async function getTicketById(
  ticketId: number,
  client: Prisma.TransactionClient = prisma
): Promise<TicketDetailDto> {
  const ticket = await client.ticket.findUnique({
    where: { id: ticketId },
    select: {
      ...TICKET_SUMMARY_SELECT,
      description: true,
      createdAt: true,
      version: true,
      comments: {
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
        select: {
          id: true,
          body: true,
          createdAt: true,
          author: { select: { id: true, name: true } },
        },
      },
    },
  });

  if (!ticket) throw createNotFoundError(ERROR_CODES.TICKET_NOT_FOUND, ERROR_MESSAGES.TICKET_NOT_FOUND);

  return {
    ...mapSummary(ticket),
    description: ticket.description,
    createdAt: toIsoUtc(ticket.createdAt),
    version: ticket.version,
    comments: ticket.comments.map((comment) => ({
      id: comment.id,
      body: comment.body,
      createdAt: toIsoUtc(comment.createdAt),
      author: { id: comment.author.id, name: comment.author.name },
    })),
  };
}

export async function updateTicket(ticketId: number, payload: UpdateTicketPayload): Promise<TicketDetailDto> {
  const validatedStatus = assertOneOf(payload.status, TICKET_STATUSES, "status", makeFieldError("status"));
  const updatedAt = getCurrentUtcIso();

  return prisma.$transaction(async (tx) => {
    let updatedCount = 0;

    try {
      const result = await tx.ticket.updateMany({
        where: { id: ticketId, version: payload.version },
        data: {
          status: validatedStatus,
          assigneeId: payload.assigneeId,
          version: { increment: 1 },
          updatedAt,
        },
      });
      updatedCount = result.count;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
        throw createNotFoundError(ERROR_CODES.USER_NOT_FOUND, ERROR_MESSAGES.USER_NOT_FOUND);
      }
      throw error;
    }

    if (updatedCount === 0) {
      const existingTicket = await tx.ticket.findUnique({
        where: { id: ticketId },
        select: { id: true },
      });
      if (!existingTicket) {
        throw createNotFoundError(
          ERROR_CODES.TICKET_NOT_FOUND,
          ERROR_MESSAGES.TICKET_NOT_FOUND
        );
      }
      throw createVersionConflictError();
    }

    if (payload.assigneeId !== null) {
      const assignee = await findUserById(payload.assigneeId, tx);
      if (!assignee) {
        throw createNotFoundError(ERROR_CODES.USER_NOT_FOUND, ERROR_MESSAGES.USER_NOT_FOUND);
      }
    }

    return getTicketById(ticketId, tx);
  });
}
