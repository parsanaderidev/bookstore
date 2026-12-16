import type { Book } from "@bookstore/shared";
import { Router } from "express";
import { db } from "../db";
import { HttpError } from "../errors";

export const booksRouter = Router();

const listBooks = db.query("SELECT * FROM books ORDER BY id ASC");
const getBookById = db.query("SELECT * FROM books WHERE id = ?");

// GET /api/books
booksRouter.get("/", (_req, res) => {
  res.json(listBooks.all() as Book[]);
});

// GET /api/books/:id
booksRouter.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(400, "Book id must be a positive integer.");
  }

  const book = getBookById.get(id) as Book | null;
  if (!book) {
    throw new HttpError(404, "Book not found.");
  }

  res.json(book);
});
