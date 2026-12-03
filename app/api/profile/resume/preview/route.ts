import { requireUser } from "@/lib/server/auth"
import { ApiError, checkOrigin, errorResponse, privateJson, readJson } from "@/lib/server/http"
import { findProfile } from "@/lib/server/profiles"
import { suggestResumeDetails } from "@/lib/server/resume-suggestions"
import { isResumePath, readPendingResume } from "@/lib/server/resumes"

export const maxDuration = 60

export async function POST(request: Request) {
  try {
    checkOrigin(request)
    const user = await requireUser()
    const body = await readJson(request) as { pathname?: unknown } | null
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new ApiError("Expected a résumé request.", 400)
    if (body.pathname !== undefined && !isResumePath(body.pathname)) throw new ApiError("Invalid résumé upload path.", 400)

    const text = body.pathname
      ? await readPendingResume(user.id, body.pathname)
      : (await findProfile(user.id))?.resume_text ?? ""
    return privateJson(suggestResumeDetails(text))
  } catch (error) {
    return errorResponse(error)
  }
}
