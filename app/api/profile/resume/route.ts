import { get } from "@vercel/blob"
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client"

import { maxResumeSize } from "@/lib/profile"
import { requireUser } from "@/lib/server/auth"
import { ApiError, checkOrigin, errorResponse, privateJson, readJson } from "@/lib/server/http"
import { findProfile } from "@/lib/server/profiles"
import { reserveResumeUpload } from "@/lib/server/resumes"

export async function POST(request: Request) {
  try {
    const body = await readJson(request) as HandleUploadBody
    if (!process.env.BLOB_READ_WRITE_TOKEN) throw new ApiError("Private résumé storage is not configured.", 503)
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        checkOrigin(request)
        const user = await requireUser()
        await reserveResumeUpload(user.id, pathname)
        return {
          allowedContentTypes: ["application/pdf"],
          maximumSizeInBytes: maxResumeSize,
          validUntil: Date.now() + 5 * 60_000,
          addRandomSuffix: false,
          allowOverwrite: false,
        }
      },
    })
    return privateJson(result)
  } catch (error) {
    return errorResponse(error)
  }
}

export async function GET() {
  try {
    const user = await requireUser()
    const profile = await findProfile(user.id)
    if (!profile?.resume_path || !profile.resume_name) throw new ApiError("No résumé is attached.", 404)
    const result = await get(profile.resume_path, { access: "private", useCache: false })
    if (!result || result.statusCode !== 200) throw new ApiError("The résumé is unavailable.", 404)
    const filename = encodeURIComponent(profile.resume_name).replace(/['()]/g, (c) => "%" + c.charCodeAt(0).toString(16))
    return new Response(result.stream, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": "attachment; filename=resume.pdf; filename*=UTF-8''" + filename,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    })
  } catch (error) {
    return errorResponse(error)
  }
}
