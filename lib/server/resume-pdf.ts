import { ApiError } from "./http"

export const maxResumeTextLength = 14_000

export async function extractResumePdf(data: Uint8Array<ArrayBuffer>) {
  if (new TextDecoder().decode(data.subarray(0, 5)) !== "%PDF-") {
    throw new ApiError("This file couldn’t be read as a PDF. Choose another PDF.", 422)
  }

  try {
    const { extractText, getDocumentProxy } = await import("unpdf")
    const pdf = await getDocumentProxy(data, { maxImageSize: 16_777_216 })
    try {
      if (pdf.numPages > 20) throw new ApiError("Choose a PDF with 20 pages or fewer.", 422)
      const { text } = await extractText(pdf, { mergePages: true })
      return { pageCount: pdf.numPages, text: text.trim() }
    } finally {
      await pdf.cleanup()
    }
  } catch (error) {
    if (error instanceof ApiError) throw error
    throw new ApiError("We couldn’t read this PDF. Try an unlocked copy or export it as a new PDF.", 422)
  }
}
