import type { FundingRound } from "./funding"
import type { SavedProfile } from "./profile"

export type StartupMatch = { round: FundingRound; score: number; confidence?: number }
export type MatchPayload = { profile: SavedProfile | null; matches: StartupMatch[] | null; status: "ready" | "waiting-for-funding" | "needs-refresh" }
