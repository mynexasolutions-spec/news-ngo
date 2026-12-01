// Applies supabase/schema.sql to the database in Direct_connection_str.
// Usage: npm run db:migrate
import fs from "node:fs";
import pg from "pg";

process.loadEnvFile(".env");
const url = process.env.Direct_connection_str;
if (!url) {
  console.error("Direct_connection_str is missing from .env");
  process.exit(1);
}

const sql = fs.readFileSync(new URL("../supabase/schema.sql", import.meta.url), "utf8");
const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });
await client.connect();
try {
  await client.query(sql);
  const { rows } = await client.query(
    "select table_name from information_schema.tables where table_schema = 'public' order by 1",
  );
  console.log("Schema applied. Tables:", rows.map((r) => r.table_name).join(", "));
} finally {
  await client.end();
}
