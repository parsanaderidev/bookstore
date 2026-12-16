import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import { config } from "./config";
import { HttpError } from "./errors";
import { booksRouter } from "./routes/books";
import { healthRouter } from "./routes/health";
import { ordersRouter } from "./routes/orders";

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }

  // body-parser throws a SyntaxError when the request body is invalid JSON.
  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({ error: "Malformed JSON body." });
    return;
  }

  console.error(err);
  res.status(500).json({ error: "Internal server error." });
};

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json());

  app.use("/api/health", healthRouter);
  app.use("/api/books", booksRouter);
  app.use("/api/orders", ordersRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: "Route not found." });
  });
  app.use(errorHandler);

  return app;
}
