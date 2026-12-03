import { maxCompareResumeSize, type ResumeComparison } from "@/lib/resume-compare"
import { requireUser } from "@/lib/server/auth"
import { parseWithFirecrawl } from "@/lib/server/firecrawl-parse"
import { ApiError, checkOrigin, errorResponse, privateJson } from "@/lib/server/http"
import { extractResumePdf } from "@/lib/server/resume-pdf"
import { describeResumeOutput } from "@/lib/server/resume-suggestions"

export const maxDuration = 60

export async function POST(request: Request) {
  try {
    checkOrigin(request)
    await requireUser()
    if (request.headers.get("content-type") !== "application/pdf") {
      throw new ApiError("Choose a PDF to compare.", 415)
    }
    if (Number(request.headers.get("content-length")) > maxCompareResumeSize) {
      throw new ApiError("The comparison accepts PDFs up to 4 MB. Choose a smaller copy.", 413)
    }

    const data = await request.arrayBuffer()
    if (data.byteLength > maxCompareResumeSize) {
      throw new ApiError("The comparison accepts PDFs up to 4 MB. Choose a smaller copy.", 413)
    }

    // PDF.js can transfer the input buffer. Keep independent bytes for the hosted parser.
    const compareHosted = new URL(request.url).searchParams.get("firecrawl") === "1"
    const upload = compareHosted ? new Blob([data], { type: "application/pdf" }) : undefined
    const localStart = performance.now()
    const { pageCount, text } = await extractResumePdf(new Uint8Array(data))
    const result: ResumeComparison = { pageCount, unpdf: describeResumeOutput(text, Math.round(performance.now() - localStart)) }
    if (upload) {
      const hostedStart = performance.now()
      try {
        const markdown = await parseWithFirecrawl(upload)
        result.firecrawl = describeResumeOutput(markdown, Math.round(performance.now() - hostedStart))
      } catch (error) {
        if (!(error instanceof ApiError)) throw error
        result.firecrawl = { error: error.message }
      }
    }

    return privateJson(result)
  } catch (error) {
    return errorResponse(error)
  }
}
