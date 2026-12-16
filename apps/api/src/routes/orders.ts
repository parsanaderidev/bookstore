import { Router } from "express";
import { placeOrder } from "../services/orders";
import { parseOrderPayload } from "../validation";

export const ordersRouter = Router();

// POST /api/orders
ordersRouter.post("/", (req, res) => {
  const payload = parseOrderPayload(req.body);
  const receipt = placeOrder(payload);
  res.status(201).json(receipt);
});
