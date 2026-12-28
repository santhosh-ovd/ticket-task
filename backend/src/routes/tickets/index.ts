import { Router } from "express";
import { HTTP_STATUS } from "../../utils/constants.js";
import { getValidated, validateRequest } from "../../middleware/validateMiddleware.js";
import { ListTicketsQueryDto, TicketIdParamsDto, UpdateTicketBodyDto, type ListTicketsQueryDtoType, type TicketIdParams, type UpdateTicketBodyDtoType } from "./dto.js";
import { getTicketById, listTickets, updateTicket } from "./queries.js";

const router = Router();

router.get("/", validateRequest({ query: ListTicketsQueryDto }), async (_req, res) => {
  const query = getValidated<ListTicketsQueryDtoType>(res, "query");
  const result = await listTickets(query);
  res.status(HTTP_STATUS.OK).json(result);
});

router.get("/:ticketId", validateRequest({ params: TicketIdParamsDto }), async (_req, res) => {
  const { ticketId } = getValidated<TicketIdParams>(res, "params");
  const ticket = await getTicketById(ticketId);
  res.status(HTTP_STATUS.OK).json({ data: ticket });
});

router.patch("/:ticketId", validateRequest({ params: TicketIdParamsDto, body: UpdateTicketBodyDto }), async (_req, res) => {
  const { ticketId } = getValidated<TicketIdParams>(res, "params");
  const payload = getValidated<UpdateTicketBodyDtoType>(res, "body");
  const updated = await updateTicket(ticketId, payload);
  res.status(HTTP_STATUS.OK).json({ data: updated });
});

export default router;
