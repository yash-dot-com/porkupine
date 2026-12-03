import { requireUser } from "@/lib/server/auth"
import { ApiError, checkOrigin, errorResponse, privateJson, readJson } from "@/lib/server/http"
import { findProfile, parseProfileUpdate, publicProfile, updateProfile } from "@/lib/server/profiles"
import { readPendingResume } from "@/lib/server/resumes"

export const maxDuration = 60

export async function GET() {
  try {
    const user = await requireUser()
    const row = await findProfile(user.id)
    return privateJson({ profile: row ? publicProfile(row) : null })
  } catch (error) {
    return errorResponse(error)
  }
}

export async function PUT(request: Request) {
  try {
    checkOrigin(request)
    const user = await requireUser()
    const input = parseProfileUpdate(await readJson(request))
    const previous = await findProfile(user.id)
    if (input.revision !== (previous?.revision ?? 0)) {
      throw new ApiError("Your profile changed in another tab. Reload and try again.", 409)
    }
    const text = input.resume.action === "replace"
      ? await readPendingResume(user.id, input.resume.pathname)
      : undefined
    const profile = await updateProfile(user.id, previous, input, text)
    return privateJson({ profile })
  } catch (error) {
    return errorResponse(error)
  }
}
