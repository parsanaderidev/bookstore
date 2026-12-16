import { Database } from "bun:sqlite";

export const db = new Database("bookstore.sqlite", { create: true });

db.run("PRAGMA journal_mode = WAL;");
db.run("PRAGMA foreign_keys = ON;");

// Create Books Tables
db.run(`
    CREATE TABLE IF NOT EXISTS books (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        author TEXT NOT NULL,
        price REAL NOT NULL,
        stock INTEGER NOT NULL DEFAULT 0,
        cover_color TEXT NOT NULL
    );
`);

// Creating Books Orders
db.run(`
    CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_name TEXT NOT NULL,
        customer_email TEXT NOT NULL,
        total REAL NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
`);

// Creating Books Order Items
db.run(`
    CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        book_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        unit_price REAL NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id),
        FOREIGN KEY (book_id) REFERENCES books(id)
    );
`);

// Seed 
const count = db.query("SELECT COUNT(*) AS count FROM books;").get() as { count: number };

if (count.count === 0) {
    const insert = db.prepare("INSERT INTO books (title, author, price, stock, cover_color) VALUES (?, ?, ?, ?, ?);");

    const seedBooks = [
        ["The Great Gatsby", "F. Scott Fitzgerald", 10.99, 5, "blue"],
        ["To Kill a Mockingbird", "Harper Lee", 12.99, 3, "green"],
        ["1984", "George Orwell", 9.99, 7, "red"],
        ["Pride and Prejudice", "Jane Austen", 11.99, 4, "pink"],
        ["The Catcher in the Rye", "J.D. Salinger", 8.99, 6, "yellow"]
    ];

    const seedMany = db.transaction((books: (string | number)[][]) => {
        for (const book of books) insert.run(...book);
    });

    seedMany(seedBooks);
    console.log("Seeded books table with initial data!");
}