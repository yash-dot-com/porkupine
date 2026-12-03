type ScoreLevel = { label: string; description: string }

export type DecisionQuestion =
  | { type: "score"; name: string; instructions: string; levels: ScoreLevel[] }
  | { type: "predicate"; name: string; instructions: string }
  | { type: "choice"; name: string; instructions: string; choices: { value: string; description: string }[] }

export type DecisionAnswer =
  | { type: "score"; name: string; score: number; confidence?: number }
  | { type: "predicate"; name: string; probability: number }
  | { type: "choice"; name: string; choice: string }
  | { type: "refusal"; name: string }

export const decisionModel = "gpt-6-luna"

export function redactDecisionText(text: string, name: string) {
  const literalName = name.replace(/[.*+?^$${}()|[\]\\]/g, "\\$&")
  const namePattern = name.length > 1
    ? new RegExp(`(?<![\\p{L}\\p{N}])${literalName}(?![\\p{L}\\p{N}])`, "giu")
    : null
  return (namePattern ? text.replace(namePattern, "") : text)
    .replace(/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/gi, "")
    .replace(/(?:https?:\/\/|www\.)\S+/gi, "")
    .replace(/(?<!\w)(?:\+?\d[(). -]*){8,15}(?!\w)/g, "")
    .trim()
}

export class DecisionServiceError extends Error {
  constructor(message: string, public readonly status = 503) {
    super(message)
  }
}

function parseAnswer(value: unknown, question: DecisionQuestion): DecisionAnswer {
  if (!value || typeof value !== "object") throw new DecisionServiceError("Invalid decision answer.", 502)
  const answer = value as Record<string, unknown>
  if (answer.type === "refusal") return { type: "refusal", name: question.name }

  if (question.type === "choice" && answer.type === "choice") {
    const { choice } = answer
    if (typeof choice === "string" && question.choices.some((option) => option.value === choice)) {
      return { type: "choice", name: question.name, choice }
    }
  }

  if (question.type === "score" && answer.type === "score") {
    const { score, confidence } = answer
    if (typeof score === "number" && Number.isFinite(score) && score >= 0 && score <= question.levels.length - 1) {
      return {
        type: "score", name: question.name, score,
        confidence: typeof confidence === "number" && confidence >= 0 && confidence <= 1 ? confidence : undefined,
      }
    }
  }

  if (question.type === "predicate" && answer.type === "predicate") {
    const { probability } = answer
    if (typeof probability === "number" && probability >= 0 && probability <= 1) {
      return { type: "predicate", name: question.name, probability }
    }
  }

  throw new DecisionServiceError("Invalid decision answer.", 502)
}

export async function askDecisions(input: string, questions: DecisionQuestion[]): Promise<Map<string, DecisionAnswer>> {
  if (questions.length === 0) return new Map()

  const key = process.env.OPENAI_API_KEY
  if (!key) throw new DecisionServiceError("OpenAI Decisions is not configured.")

  let response: Response
  try {
    response = await fetch("https://api.openai.com/v1/decisions", {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
      body: JSON.stringify({ model: decisionModel, input, questions }),
      signal: AbortSignal.timeout(35_000),
      cache: "no-store",
    })
  } catch {
    throw new DecisionServiceError("OpenAI Decisions could not be reached.", 502)
  }

  if (!response.ok) {
    const requestId = response.headers.get("x-request-id")
    console.error("OpenAI Decisions request failed", { status: response.status, requestId })
    throw new DecisionServiceError(
      response.status === 429 ? "OpenAI Decisions is temporarily rate limited." : "OpenAI Decisions could not complete this request.",
      response.status === 429 ? 429 : 502,
    )
  }

  const result = await response.json().catch(() => null) as { answers?: unknown[] } | null
  if (!Array.isArray(result?.answers)) throw new DecisionServiceError("OpenAI Decisions returned an invalid response.", 502)
  const returned = new Map(result.answers.flatMap((value): [string, unknown][] => {
    if (!value || typeof value !== "object" || !("name" in value) || typeof value.name !== "string") return []
    return [[value.name, value]]
  }))

  return new Map(questions.map((question) => [question.name, parseAnswer(returned.get(question.name), question)]))
}
