import cors from "cors";
import express from "express";
import { APP_CONFIG } from "./utils/constants.js";
import { errorMiddleware } from "./middleware/errorMiddleware.js";
import { notFoundMiddleware } from "./middleware/notFoundMiddleware.js";
import healthRouter from "./routes/health/index.js";
import ticketsRouter from "./routes/tickets/index.js";
import usersRouter from "./routes/users/index.js";

const app = express();

app.use(
  cors({
    origin: APP_CONFIG.FRONTEND_URL,
  })
);
app.use(express.json());

app.use(`${APP_CONFIG.API_BASE_PATH}/health`, healthRouter);
app.use(`${APP_CONFIG.API_BASE_PATH}/users`, usersRouter);
app.use(`${APP_CONFIG.API_BASE_PATH}/tickets`, ticketsRouter);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
