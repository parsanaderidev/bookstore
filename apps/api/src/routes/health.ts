import type { HealthResponse } from "@bookstore/shared";
import { Router } from "express";
import { db } from "../db";

export const healthRouter = Router();

// GET /api/health
healthRouter.get("/", (_req, res) => {
  db.query("SELECT 1").get();
  const body: HealthResponse = { status: "ok" };
  res.json(body);
});
