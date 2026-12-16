import { Database } from "bun:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { config } from "../config";
import { SCHEMA_STATEMENTS } from "./schema";
import { seedBooks } from "./seed";

function openDatabase(databasePath: string): Database {
  mkdirSync(path.dirname(databasePath), { recursive: true });

  const database = new Database(databasePath, { create: true });
  database.run("PRAGMA journal_mode = WAL;");
  database.run("PRAGMA foreign_keys = ON;");

  for (const statement of SCHEMA_STATEMENTS) {
    database.run(statement);
  }
  seedBooks(database);

  return database;
}

export const db = openDatabase(config.databasePath);
