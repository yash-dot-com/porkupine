export const stages = ["Saved", "Applied", "Interviewing", "Offer", "Rejected", "Withdrawn"] as const
export type Stage = typeof stages[number]
export type ApplicationDraft = {
  id: string
  revision: number
  role: string
  company: string
  stage: Stage
  url: string
  notes: string
}
export type Application = ApplicationDraft & { updated_at: string }
