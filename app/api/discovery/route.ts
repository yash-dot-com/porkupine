import { discoveryPromptLimit, parseDiscoveryFilters } from "@/lib/discovery"
import { requireUser } from "@/lib/server/auth"
import { DecisionServiceError } from "@/lib/server/decisions"
import { interpretDiscoveryPrompt, readDiscoveryResults } from "@/lib/server/discovery"
import { ApiError, checkOrigin, errorResponse, privateJson, readJson } from "@/lib/server/http"

export async function POST(request: Request) {
  try {
    checkOrigin(request)
    const body = await readJson(request)
    const prompt = body && typeof body === "object" && "prompt" in body && typeof body.prompt === "string" ? body.prompt.trim() : ""
    if (!prompt || prompt.length > discoveryPromptLimit) {
      throw new ApiError(`Enter a prompt between 1 and ${discoveryPromptLimit} characters.`, 400)
    }
    await requireUser()
    return privateJson(await interpretDiscoveryPrompt(prompt))
  } catch (error) {
    if (error instanceof DecisionServiceError) {
      return privateJson({ error: "The search model is temporarily unavailable. Try again or browse the feeds directly." }, error.status)
    }
    if (error instanceof ApiError && error.status === 401) {
      return privateJson({ error: "Sign in to run your search. Your prompt will be here when you return." }, 401)
    }
    return errorResponse(error)
  }
}

export async function GET(request: Request) {
  try {
    const filters = parseDiscoveryFilters(new URL(request.url).searchParams)
    if (!filters) throw new ApiError("These filters could not be read. Run your search again.", 400)
    return privateJson(await readDiscoveryResults(filters))
  } catch (error) {
    return errorResponse(error)
  }
}
