"use client"

import { Button } from "@teamofsilicons/silicon-ui/button"
import { Dialog, DialogContent, DialogTrigger } from "@teamofsilicons/silicon-ui/dialog"

const previewLength = 180

export function TableTextPreview({ text, title, buttonLabel }: { text: string; title: string; buttonLabel: string }) {
  if (text.length <= previewLength && text.split("\n").length <= 2) {
    return <span className="whitespace-pre-wrap">{text}</span>
  }

  const summary = text.replace(/\s+/g, " ").trim()
  const wordEnd = summary.lastIndexOf(" ", previewLength)
  const preview = summary.length > previewLength
    ? summary.slice(0, wordEnd > 0 ? wordEnd : previewLength) + "…"
    : summary

  return (
    <>
      {preview}{" "}
      <Dialog>
        <DialogTrigger asChild>
          <Button type="button" variant="link" size="sm" aria-label={buttonLabel}>Read more</Button>
        </DialogTrigger>
        <DialogContent title={title}>
          <p className="whitespace-pre-wrap text-sm leading-relaxed">{text}</p>
        </DialogContent>
      </Dialog>
    </>
  )
}
