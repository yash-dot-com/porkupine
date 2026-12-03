import { neon } from "@neondatabase/serverless"

export function databaseConfigured() {
  return Boolean(process.env.DATABASE_URL || process.env.POSTGRES_URL)
}

export function database() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL
  if (!url) throw new Error("Database is not configured.")
  return neon(url)
}
