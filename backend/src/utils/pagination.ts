import type { PaginationMeta } from "../routes/tickets/interface.js";

export function buildPaginationMeta(
  page: number,
  pageSize: number,
  total: number
): PaginationMeta {
  return {
    page,
    pageSize,
    total,
    totalPages: total === 0 ? 0 : Math.ceil(total / pageSize),
  };
}

export function getPaginationOffset(page: number, pageSize: number): number {
  return (page - 1) * pageSize;
}
