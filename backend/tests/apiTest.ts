import assert from "node:assert/strict";
import fs from "node:fs";
import type { Server } from "node:http";
import os from "node:os";
import path from "node:path";
import { after, before, beforeEach, describe, it } from "node:test";
import type { PrismaClient } from "@prisma/client";
import app from "../src/app.js";
import { ERROR_CODES, HTTP_STATUS } from "../src/utils/constants.js";
import {
  configureSqliteConnection,
  createPrismaClient,
  setPrismaClient,
} from "../src/config/database.js";
import type {
  ApiErrorResponse,
  AssigneeDto,
  TicketDetailDto,
  TicketListResponse,
} from "../src/routes/tickets/interface.js";

const SOURCE_DB_PATH = path.resolve(
  process.cwd(),
  "database/ticket-assessment-data.sqlite"
);

describe("Ticket Queue REST API (Prisma)", () => {
  let tempDir = "";
  let tempDbPath = "";
  let prisma: PrismaClient;
  let server: Server;
  let baseUrl = "";

  async function startServerWithFreshDb(): Promise<void> {
    if (server) {
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      );
    }
    if (prisma) {
      await prisma.$disconnect();
    }

    fs.copyFileSync(SOURCE_DB_PATH, tempDbPath);
    prisma = createPrismaClient(tempDbPath);
    await configureSqliteConnection(prisma);
    setPrismaClient(prisma);

    await new Promise<void>((resolve) => {
      server = app.listen(0, "127.0.0.1", () => {
        const address = server.address();
        if (address && typeof address === "object") {
          baseUrl = `http://127.0.0.1:${address.port}/api`;
        }
        resolve();
      });
    });
  }

  before(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "ticket-queue-test-"));
    tempDbPath = path.join(tempDir, "test.sqlite");
  });

  beforeEach(async () => {
    await startServerWithFreshDb();
  });

  after(async () => {
    if (server) {
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve()))
      );
    }
    if (prisma) {
      await prisma.$disconnect();
    }
    if (tempDir && fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it("GET /api/health returns 200 ok", async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, HTTP_STATUS.OK);
    const body = (await res.json()) as {
      data: { status: string; message: string };
    };
    assert.equal(body.data.status, "ok");
  });

  it("GET /api/tickets defaults to 10 records per page and supports pageSize 20", async () => {
    const defaultRes = await fetch(`${baseUrl}/tickets`);
    assert.equal(defaultRes.status, HTTP_STATUS.OK);
    const defaultBody = (await defaultRes.json()) as TicketListResponse;
    assert.equal(defaultBody.data.length, 10);
    assert.deepEqual(defaultBody.pagination, {
      page: 1,
      pageSize: 10,
      total: 30,
      totalPages: 3,
    });
    assert.ok(!("description" in defaultBody.data[0]));

    const res20 = await fetch(`${baseUrl}/tickets?page=1&pageSize=20`);
    assert.equal(res20.status, HTTP_STATUS.OK);
    const body20 = (await res20.json()) as TicketListResponse;
    assert.equal(body20.data.length, 20);
    assert.equal(body20.pagination.totalPages, 2);
  });

  it("GET /api/tickets paginates cleanly with no duplicate IDs across pages", async () => {
    const [page1Res, page2Res, page3Res] = await Promise.all([
      fetch(`${baseUrl}/tickets?page=1&pageSize=10`),
      fetch(`${baseUrl}/tickets?page=2&pageSize=10`),
      fetch(`${baseUrl}/tickets?page=3&pageSize=10`),
    ]);
    assert.equal(page1Res.status, HTTP_STATUS.OK);
    assert.equal(page2Res.status, HTTP_STATUS.OK);
    assert.equal(page3Res.status, HTTP_STATUS.OK);

    const page1 = (await page1Res.json()) as TicketListResponse;
    const page2 = (await page2Res.json()) as TicketListResponse;
    const page3 = (await page3Res.json()) as TicketListResponse;
    const allIds = [...page1.data, ...page2.data, ...page3.data].map(
      (ticket) => ticket.id
    );
    assert.equal(new Set(allIds).size, 30);
  });

  it("GET /api/tickets filters by status, priority, title search, and sorts by priority logically", async () => {
    const statusRes = await fetch(`${baseUrl}/tickets?status=open&pageSize=20`);
    const statusBody = (await statusRes.json()) as TicketListResponse;
    assert.ok(statusBody.data.length > 0);
    assert.ok(statusBody.data.every((t) => t.status === "open"));

    const priorityRes = await fetch(
      `${baseUrl}/tickets?priority=critical&pageSize=20`
    );
    const priorityBody = (await priorityRes.json()) as TicketListResponse;
    assert.ok(priorityBody.data.length > 0);
    assert.ok(priorityBody.data.every((t) => t.priority === "critical"));

    const searchRes = await fetch(`${baseUrl}/tickets?search=login`);
    const searchBody = (await searchRes.json()) as TicketListResponse;
    assert.ok(searchBody.data.length > 0);
    assert.ok(
      searchBody.data.every((t) => t.title.toLowerCase().includes("login"))
    );

    const wildcardRes = await fetch(`${baseUrl}/tickets?search=%25`);
    const wildcardBody = (await wildcardRes.json()) as TicketListResponse;
    assert.equal(wildcardBody.data.length, 0);

    const sortAscRes = await fetch(
      `${baseUrl}/tickets?sort=priority&orderBy=asc&pageSize=20`
    );
    const sortAscBody = (await sortAscRes.json()) as TicketListResponse;
    assert.equal(sortAscBody.data[0].priority, "low");
  });

  it("GET /api/tickets rejects invalid query parameters", async () => {
    const invalidStatus = await fetch(`${baseUrl}/tickets?status=closed`);
    assert.equal(invalidStatus.status, HTTP_STATUS.BAD_REQUEST);
    const errBody = (await invalidStatus.json()) as ApiErrorResponse;
    assert.equal(errBody.error.code, ERROR_CODES.VALIDATION_ERROR);

    const invalidPriority = await fetch(`${baseUrl}/tickets?priority=urgent`);
    assert.equal(invalidPriority.status, HTTP_STATUS.BAD_REQUEST);

    const invalidSort = await fetch(`${baseUrl}/tickets?sort=email`);
    assert.equal(invalidSort.status, HTTP_STATUS.BAD_REQUEST);

    const invalidPageSize = await fetch(`${baseUrl}/tickets?pageSize=50`);
    assert.equal(invalidPageSize.status, HTTP_STATUS.BAD_REQUEST);
  });

  it("GET /api/tickets/:ticketId returns ticket detail with comments and version", async () => {
    const res = await fetch(`${baseUrl}/tickets/4`);
    assert.equal(res.status, HTTP_STATUS.OK);
    const body = (await res.json()) as { data: TicketDetailDto };
    assert.equal(body.data.id, 4);
    assert.equal(typeof body.data.version, "number");
    assert.ok(body.data.comments.length >= 1);
    assert.ok(body.data.comments[0].author.name.length > 0);
    assert.ok(!("email" in body.data.comments[0].author));
  });

  it("GET /api/tickets/:ticketId returns 404 for unknown ID and 400 for invalid ID", async () => {
    const missing = await fetch(`${baseUrl}/tickets/99999`);
    assert.equal(missing.status, HTTP_STATUS.NOT_FOUND);
    const missingBody = (await missing.json()) as ApiErrorResponse;
    assert.equal(missingBody.error.code, ERROR_CODES.TICKET_NOT_FOUND);

    const invalid = await fetch(`${baseUrl}/tickets/abc`);
    assert.equal(invalid.status, HTTP_STATUS.BAD_REQUEST);
    const invalidBody = (await invalid.json()) as ApiErrorResponse;
    assert.equal(invalidBody.error.code, ERROR_CODES.VALIDATION_ERROR);
  });

  it("GET /api/users returns candidate assignees without exposing email", async () => {
    const res = await fetch(`${baseUrl}/users`);
    assert.equal(res.status, HTTP_STATUS.OK);
    const body = (await res.json()) as { data: AssigneeDto[] };
    assert.equal(body.data.length, 5);
    assert.ok(body.data.every((u) => !("email" in u)));
  });

  it("PATCH /api/tickets/:ticketId updates status and assignee, supports null unassignment, and increments version", async () => {
    const initialRes = await fetch(`${baseUrl}/tickets/1`);
    const initial = ((await initialRes.json()) as { data: TicketDetailDto })
      .data;

    const patchRes = await fetch(`${baseUrl}/tickets/1`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "resolved",
        assigneeId: null,
        version: initial.version,
      }),
    });
    assert.equal(patchRes.status, HTTP_STATUS.OK);
    const updated = ((await patchRes.json()) as { data: TicketDetailDto }).data;
    assert.equal(updated.status, "resolved");
    assert.equal(updated.assignee, null);
    assert.equal(updated.version, initial.version + 1);
  });

  it("PATCH /api/tickets/:ticketId rejects invalid status, unsupported fields, malformed JSON, and unknown assignee without mutating DB", async () => {
    const initialRes = await fetch(`${baseUrl}/tickets/3`);
    const initial = ((await initialRes.json()) as { data: TicketDetailDto })
      .data;

    const invalidStatus = await fetch(`${baseUrl}/tickets/3`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "archived",
        assigneeId: 1,
        version: initial.version,
      }),
    });
    assert.equal(invalidStatus.status, HTTP_STATUS.BAD_REQUEST);

    const priorityAttempt = await fetch(`${baseUrl}/tickets/3`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "open",
        assigneeId: 1,
        priority: "critical",
        version: initial.version,
      }),
    });
    assert.equal(priorityAttempt.status, HTTP_STATUS.BAD_REQUEST);

    const unknownAssignee = await fetch(`${baseUrl}/tickets/3`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "open",
        assigneeId: 9999,
        version: initial.version,
      }),
    });
    assert.equal(unknownAssignee.status, HTTP_STATUS.NOT_FOUND);
    const unknownAssigneeBody =
      (await unknownAssignee.json()) as ApiErrorResponse;
    assert.equal(unknownAssigneeBody.error.code, ERROR_CODES.USER_NOT_FOUND);

    const badJson = await fetch(`${baseUrl}/tickets/3`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: "{bad json",
    });
    assert.equal(badJson.status, HTTP_STATUS.BAD_REQUEST);
    const badJsonBody = (await badJson.json()) as ApiErrorResponse;
    assert.equal(badJsonBody.error.code, ERROR_CODES.INVALID_JSON);

    const afterRes = await fetch(`${baseUrl}/tickets/3`);
    const afterTicket = ((await afterRes.json()) as { data: TicketDetailDto })
      .data;
    assert.equal(afterTicket.version, initial.version);
    assert.equal(afterTicket.status, initial.status);
    assert.equal(afterTicket.assignee?.id ?? null, initial.assignee?.id ?? null);
  });

  it("PATCH /api/tickets/:ticketId returns 409 VERSION_CONFLICT for stale update and preserves first write", async () => {
    const initialRes = await fetch(`${baseUrl}/tickets/1`);
    const initial = ((await initialRes.json()) as { data: TicketDetailDto })
      .data;

    const firstRes = await fetch(`${baseUrl}/tickets/1`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "resolved",
        assigneeId: 3,
        version: initial.version,
      }),
    });
    assert.equal(firstRes.status, HTTP_STATUS.OK);

    const secondRes = await fetch(`${baseUrl}/tickets/1`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "open",
        assigneeId: 1,
        version: initial.version,
      }),
    });
    assert.equal(secondRes.status, HTTP_STATUS.CONFLICT);
    const conflictBody = (await secondRes.json()) as ApiErrorResponse;
    assert.equal(conflictBody.error.code, ERROR_CODES.VERSION_CONFLICT);

    const latestRes = await fetch(`${baseUrl}/tickets/1`);
    const latest = ((await latestRes.json()) as { data: TicketDetailDto }).data;
    assert.equal(latest.version, initial.version + 1);
    assert.equal(latest.status, "resolved");
    assert.equal(latest.assignee?.id, 3);
  });

  it("PATCH /api/tickets/:ticketId handles concurrent updates atomically so exactly one succeeds and the other gets 409", async () => {
    const initialRes = await fetch(`${baseUrl}/tickets/1`);
    const initial = ((await initialRes.json()) as { data: TicketDetailDto })
      .data;

    const payloads = [
      { status: "in_progress", assigneeId: 1, version: initial.version },
      { status: "resolved", assigneeId: 3, version: initial.version },
    ] as const;

    const [resA, resB] = await Promise.all(
      payloads.map((payload) =>
        fetch(`${baseUrl}/tickets/1`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      )
    );

    const results = [
      { payload: payloads[0], res: resA },
      { payload: payloads[1], res: resB },
    ];
    const okResults = results.filter((r) => r.res.status === HTTP_STATUS.OK);
    const conflictResults = results.filter(
      (r) => r.res.status === HTTP_STATUS.CONFLICT
    );

    assert.equal(okResults.length, 1);
    assert.equal(conflictResults.length, 1);

    const conflictBody =
      (await conflictResults[0].res.json()) as ApiErrorResponse;
    assert.equal(conflictBody.error.code, ERROR_CODES.VERSION_CONFLICT);

    const winnerBody = (await okResults[0].res.json()) as {
      data: TicketDetailDto;
    };
    const winningPayload = okResults[0].payload;
    assert.equal(winnerBody.data.version, initial.version + 1);
    assert.equal(winnerBody.data.status, winningPayload.status);
    assert.equal(winnerBody.data.assignee?.id, winningPayload.assigneeId);

    const latestRes = await fetch(`${baseUrl}/tickets/1`);
    const latest = ((await latestRes.json()) as { data: TicketDetailDto }).data;
    assert.equal(latest.version, initial.version + 1);
    assert.equal(latest.status, winningPayload.status);
    assert.equal(latest.assignee?.id, winningPayload.assigneeId);
  });
});
