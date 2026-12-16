import path from "node:path";

const packageRoot = path.resolve(import.meta.dir, "..");

function parsePort(value: string | undefined, fallback: number): number {
  if (!value) return fallback;

  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT "${value}". Expected an integer between 1 and 65535.`);
  }

  return port;
}

function resolveDatabasePath(value: string | undefined): string {
  if (!value) return path.join(packageRoot, "data", "bookstore.sqlite");
  return path.resolve(packageRoot, value);
}

export const config = {
  port: parsePort(process.env.PORT, 4000),
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:3000",
  databasePath: resolveDatabasePath(process.env.DATABASE_PATH),
} as const;
