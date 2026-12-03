import { readFile } from "node:fs/promises"
import { neon } from "@neondatabase/serverless"

try {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL
  if (!url) throw new Error("Set DATABASE_URL before applying the schema.")
  const source = await readFile(new URL("../db/schema.sql", import.meta.url), "utf8")
  const statements = source.split(";").map((statement) => statement.trim()).filter(Boolean)
  const sql = neon(url)
  await sql.transaction(statements.map((statement) => sql.query(statement)))
  console.log("Brick by Brick schema applied.")
} catch (error) {
  console.error(error instanceof Error ? error.message : "Migration failed.")
  process.exitCode = 1
}
