import { PrismaClient } from "@prisma/client";
import { APP_CONFIG, toSqliteDatabaseUrl } from "../utils/constants.js";

export function createPrismaClient(
  databasePath: string = APP_CONFIG.DATABASE_PATH
): PrismaClient {
  return new PrismaClient({
    datasources: {
      db: {
        url: toSqliteDatabaseUrl(databasePath),
      },
    },
  });
}

export async function configureSqliteConnection(
  client: PrismaClient = prisma
): Promise<void> {
  await client.$queryRawUnsafe(
    `PRAGMA busy_timeout = ${APP_CONFIG.SQLITE_BUSY_TIMEOUT_MS};`
  );
}

export let prisma: PrismaClient = createPrismaClient();

export function setPrismaClient(client: PrismaClient): void {
  prisma = client;
}

export default prisma;
