import { Router } from "express";
import { HTTP_STATUS } from "../../utils/constants.js";
import { listUsers } from "./queries.js";

const router = Router();

router.get("/", async (_req, res) => {
  const users = await listUsers();
  res.status(HTTP_STATUS.OK).json({ data: users });
});

export default router;
