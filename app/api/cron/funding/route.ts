import { timingSafeEqual } from "node:crypto"
import { refreshCatalog } from "@/lib/server/catalog"
import { errorResponse, privateJson } from "@/lib/server/http"
import { cleanExpiredResumes } from "@/lib/server/resumes"

export const maxDuration = 240

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret) return privateJson({ error: "Funding sync is not configured." }, 503)
  const received = Buffer.from(request.headers.get("authorization") ?? "")
  const expected = Buffer.from("Bearer " + secret)
  if (received.byteLength !== expected.byteLength || !timingSafeEqual(received, expected)) {
    return privateJson({ error: "Unauthorized." }, 401)
  }

  try {
    const [funding, cleanup] = await Promise.allSettled([refreshCatalog(), cleanExpiredResumes()])
    if (cleanup.status === "rejected") console.error("Expired résumé cleanup failed.")
    if (funding.status === "rejected") throw funding.reason
    const catalog = funding.value
    return privateJson(catalog ? { rounds: catalog.rounds.length, importedAt: catalog.importedAt, publishedDates: false } : { skipped: true })
  } catch (error) {
    return errorResponse(error)
  }
}
