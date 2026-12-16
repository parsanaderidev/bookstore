import type { Database } from "bun:sqlite";

interface SeedBook {
  title: string;
  author: string;
  price: number;
  stock: number;
  coverColor: string;
}

const SEED_BOOKS: readonly SeedBook[] = [
  { title: "The Great Gatsby", author: "F. Scott Fitzgerald", price: 10.99, stock: 5, coverColor: "blue" },
  { title: "To Kill a Mockingbird", author: "Harper Lee", price: 12.99, stock: 3, coverColor: "green" },
  { title: "1984", author: "George Orwell", price: 9.99, stock: 7, coverColor: "red" },
  { title: "Pride and Prejudice", author: "Jane Austen", price: 11.99, stock: 4, coverColor: "pink" },
  { title: "The Catcher in the Rye", author: "J.D. Salinger", price: 8.99, stock: 6, coverColor: "yellow" },
];

export function seedBooks(db: Database): void {
  const row = db.query("SELECT COUNT(*) AS count FROM books;").get() as { count: number };
  if (row.count > 0) return;

  const insert = db.prepare(
    "INSERT INTO books (title, author, price, stock, cover_color) VALUES (?, ?, ?, ?, ?);",
  );

  const insertMany = db.transaction((books: readonly SeedBook[]) => {
    for (const book of books) {
      insert.run(book.title, book.author, book.price, book.stock, book.coverColor);
    }
  });

  insertMany(SEED_BOOKS);
  console.log("Seeded books table with initial data.");
}
