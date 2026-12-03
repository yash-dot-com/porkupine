import { randomUUID } from "node:crypto"

import type { FundingCatalog } from "../funding"
import type { MatchPayload } from "../matches"
import { readCatalog } from "./catalog"
import { database } from "./db"
import { DecisionServiceError } from "./decisions"
import { ApiError } from "./http"
import { findProfile, publicProfile, type ProfileRow } from "./profiles"
import { rankingVersion, rankStartups, type CachedScores, type RankResult } from "./ranking"

type StoredRun = { matches: RankResult[] | null; scores: CachedScores; rankingVersion?: string }
type StoredResult = StoredRun | RankResult[] | null

function payload(profile: ProfileRow | null, catalog: FundingCatalog | null, result: RankResult[] | null): MatchPayload {
  const rounds = new Map(catalog?.rounds.map((round) => [round.id, round]))
  return {
    profile: profile ? publicProfile(profile) : null,
    matches: result?.flatMap(({ roundId, ...match }) => {
      const round = rounds.get(roundId)
      return round ? [{ round, ...match }] : []
    }) ?? null,
    status: !catalog ? "waiting-for-funding" : result === null ? "needs-refresh" : "ready",
  }
}

async function cached(userId: string, profile: ProfileRow, catalog: FundingCatalog): Promise<RankResult[] | null> {
  const sql = database()
  const [saved] = await sql`
    SELECT result FROM brickbybrick.match_runs WHERE user_id = ${userId}
      AND profile_revision = ${profile.revision} AND catalog_revision = ${catalog.revision}
  ` as { result: StoredResult }[]
  const result = saved?.result
  return result && !Array.isArray(result) && result.rankingVersion === rankingVersion ? result.matches : null
}

export async function matchState(userId: string, refresh = false) {
  const [profile, catalog] = await Promise.all([findProfile(userId), readCatalog()])
  if (!profile || !catalog) return payload(profile, catalog, null)
  const existing = await cached(userId, profile, catalog)
  if (existing || !refresh) return payload(profile, catalog, existing)
  if (!profile.role && !profile.skills && !profile.expertise && !profile.resume_text) {
    throw new ApiError("Add career details to your profile before finding matches.", 422)
  }
  const sql = database()
  const runId = randomUUID()
  const [lock] = await sql`
    INSERT INTO brickbybrick.match_runs (user_id, run_id, profile_revision, catalog_revision, started_at)
    SELECT ${userId}, ${runId}, ${profile.revision}, ${catalog.revision}, now()
    WHERE EXISTS (SELECT 1 FROM brickbybrick.profiles WHERE user_id = ${userId} AND revision = ${profile.revision})
      AND EXISTS (SELECT 1 FROM brickbybrick.funding_catalog WHERE id = 1 AND payload->>'revision' = ${catalog.revision})
    ON CONFLICT (user_id) DO UPDATE SET run_id = EXCLUDED.run_id, started_at = now(),
      profile_revision = EXCLUDED.profile_revision, catalog_revision = EXCLUDED.catalog_revision,
      result = CASE WHEN jsonb_typeof(match_runs.result) = 'object'
        THEN match_runs.result || '{"matches":null}'::jsonb END
    WHERE (match_runs.started_at < now() - interval '60 seconds'
        OR jsonb_typeof(COALESCE(match_runs.result->'matches', match_runs.result)) = 'array')
      AND (match_runs.profile_revision <> EXCLUDED.profile_revision OR match_runs.catalog_revision <> EXCLUDED.catalog_revision
        OR match_runs.result->>'rankingVersion' IS DISTINCT FROM ${rankingVersion}
        OR jsonb_typeof(COALESCE(match_runs.result->'matches', match_runs.result)) IS DISTINCT FROM 'array')
    RETURNING result
  ` as { result: StoredResult }[]
  if (!lock) {
    const finished = await cached(userId, profile, catalog)
    if (finished) return payload(profile, catalog, finished)
    throw new ApiError("A match refresh was started recently. Try again in a minute.", 429)
  }
  let result: StoredRun
  try {
    const saved = lock.result
    const ranked = await rankStartups(profile, catalog.rounds, Array.isArray(saved) ? undefined : saved?.scores)
    result = { ...ranked, rankingVersion }
  } catch (error) {
    if (error instanceof DecisionServiceError) throw new ApiError(error.message, error.status)
    throw error
  }
  const [stored] = await sql`
    WITH saved AS (
      UPDATE brickbybrick.match_runs SET result = ${JSON.stringify(result)}::jsonb
      WHERE user_id = ${userId} AND run_id = ${runId}
      RETURNING 1
    )
    SELECT EXISTS (SELECT 1 FROM brickbybrick.profiles WHERE user_id = ${userId} AND revision = ${profile.revision})
      AND EXISTS (SELECT 1 FROM brickbybrick.funding_catalog WHERE id = 1 AND payload->>'revision' = ${catalog.revision})
      AS is_current
    FROM saved
  `
  if (!stored?.is_current) throw new ApiError("Your profile or funding data changed during matching. Try again in a minute.", 409)
  return payload(profile, catalog, result.matches)
}
