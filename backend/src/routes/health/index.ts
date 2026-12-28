import { Router } from "express";
import { ERROR_MESSAGES, HTTP_STATUS } from "../../utils/constants.js";

const router = Router();

router.get("/", (_req, res) => {
  res.status(HTTP_STATUS.OK).json({
    data: {
      status: "ok",
      message: ERROR_MESSAGES.HEALTH_OK,
    },
  });
});

export default router;
