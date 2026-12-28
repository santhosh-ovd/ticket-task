import app from "./app.js";
import { APP_CONFIG } from "./utils/constants.js";
import { configureSqliteConnection, prisma } from "./config/database.js";

async function start(): Promise<void> {
  await configureSqliteConnection(prisma);

  const server = app.listen(APP_CONFIG.PORT, () => {
    console.log(
      `Ticket Queue API listening on http://localhost:${APP_CONFIG.PORT}${APP_CONFIG.API_BASE_PATH}`
    );
  });

  async function shutdown(): Promise<void> {
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  }

  process.on("SIGINT", () => void shutdown());
  process.on("SIGTERM", () => void shutdown());
}

start().catch(async (error: unknown) => {
  console.error("Failed to start Ticket Queue API:", error);
  await prisma.$disconnect();
  process.exit(1);
});
