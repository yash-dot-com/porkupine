import type { ResumeSuggestions } from "./profile"

export const maxCompareResumeSize = 4 * 1024 * 1024

export type ParserOutput = {
  text: string
  characterCount: number
  durationMs?: number
  suggestions: ResumeSuggestions
}

export type ResumeComparison = {
  pageCount: number
  unpdf: ParserOutput
  firecrawl?: ParserOutput | { error: string }
}
