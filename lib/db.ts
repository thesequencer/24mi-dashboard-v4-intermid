import { neon } from "@neondatabase/serverless";

// Reads the connection string from the environment variable you set
// in .env.local (locally) or in Vercel's dashboard (in production).
export function getDb() {
  if (!process.env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL is not set. Add it to .env.local (local dev) or your Vercel project's Environment Variables (production)."
    );
  }
  return neon(process.env.DATABASE_URL);
}

// Creates the single table this app needs, if it doesn't already exist.
// Called automatically the first time the API route runs.
export async function ensureTable() {
  const sql = getDb();
  await sql`
    CREATE TABLE IF NOT EXISTS dashboard_data (
      user_id TEXT PRIMARY KEY,
      data JSONB NOT NULL,
      updated_at TIMESTAMP DEFAULT NOW()
    )
  `;
}
