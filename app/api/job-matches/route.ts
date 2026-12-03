import { requireUser } from "@/lib/server/auth"
import { ApiError, checkOrigin, errorResponse, privateJson, readJson } from "@/lib/server/http"
import { jobMatchState } from "@/lib/server/job-matches"
import { jobSources, type JobFilters } from "@/lib/yc-jobs"

export const maxDuration = 90

export async function GET() {
  try {
    const user = await requireUser()
    return privateJson(await jobMatchState(user.id))
  } catch (error) {
    return errorResponse(error)
  }
}

export async function POST(request: Request) {
  try {
    checkOrigin(request)
    const user = await requireUser()
    const body = await readJson(request)
    if (!body || typeof body !== "object" || !("source" in body) || typeof body.source !== "string" ||
      (body.source !== "all" && !Object.hasOwn(jobSources, body.source)) ||
      !("indiaOnly" in body) || typeof body.indiaOnly !== "boolean") {
      throw new ApiError("Choose a valid job source and location filter.", 400)
    }
    const filters = { source: body.source as JobFilters["source"], indiaOnly: body.indiaOnly }
    return privateJson(await jobMatchState(user.id, filters))
  } catch (error) {
    return errorResponse(error)
  }
}
