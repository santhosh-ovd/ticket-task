import type { Prisma } from "@prisma/client";
import { prisma } from "../../config/database.js";
import type { AssigneeDto } from "../tickets/interface.js";

export async function listUsers(): Promise<AssigneeDto[]> {
  return prisma.user.findMany({
    select: { id: true, name: true },
    orderBy: [{ name: "asc" }, { id: "asc" }],
  });
}

export async function findUserById(
  userId: number,
  client: Prisma.TransactionClient = prisma
): Promise<AssigneeDto | null> {
  return client.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true },
  });
}
