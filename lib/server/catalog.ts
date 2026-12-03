import { randomUUID } from "node:crypto"
import type { FundingCatalog } from "../funding"
import { database } from "./db"
import { fetchFundingCatalog } from "./funding-sync"

export async function readCatalog(): Promise<FundingCatalog | null> {
  const sql = database()
  const [row] = await sql`SELECT payload FROM brickbybrick.funding_catalog WHERE id = 1`
  return row?.payload ?? null
}

export async function refreshCatalog() {
  const sql = database()
  const token = randomUUID()
  const [lock] = await sql`
    INSERT INTO brickbybrick.funding_catalog (id, refresh_token, refresh_started_at) VALUES (1, ${token}, now())
    ON CONFLICT (id) DO UPDATE SET refresh_token = EXCLUDED.refresh_token, refresh_started_at = now()
    WHERE funding_catalog.refresh_started_at < now() - interval '6 minutes'
    RETURNING payload
  `
  if (!lock) return null

  const catalog = await fetchFundingCatalog(lock.payload)
  await sql`
    UPDATE brickbybrick.funding_catalog SET payload = ${JSON.stringify(catalog)}::jsonb
    WHERE id = 1 AND refresh_token = ${token}
  `
  return catalog
}
