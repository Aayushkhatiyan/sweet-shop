import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";

const { Pool } = pg;

// For development, use SQLite if DATABASE_URL is not set
const useSQLite = !process.env.DATABASE_URL;

if (useSQLite) {
  console.log("Using SQLite for development (no DATABASE_URL set)");
  console.log("For production, set DATABASE_URL environment variable");
}

// Export pool and db based on environment
export const pool = !useSQLite ? new Pool({ connectionString: process.env.DATABASE_URL }) : null;
export const db = !useSQLite 
  ? drizzle(pool!, { schema })
  : null;

// SQLite setup for development
import Database from "better-sqlite3";
import { drizzle as drizzleSQLite } from "drizzle-orm/better-sqlite3";

export const sqlite = useSQLite ? new Database("dev.db") : null;
export const dbSQLite = useSQLite ? drizzleSQLite(sqlite, { schema }) : null;

// Export the appropriate db instance with proper typing
export const dbInstance = useSQLite ? dbSQLite! : db!;
