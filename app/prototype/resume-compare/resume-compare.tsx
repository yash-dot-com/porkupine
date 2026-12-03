"use client"

import { Alert } from "@teamofsilicons/silicon-ui/alert"
import { Button } from "@teamofsilicons/silicon-ui/button"
import { Card } from "@teamofsilicons/silicon-ui/card"
import { ScrollArea } from "@teamofsilicons/silicon-ui/scroll-area"
import Link from "next/link"
import { useState, type FormEvent } from "react"

import { ResumeFileSelector } from "@/components/resume-file-selector"
import { ClientApiError, requestJson } from "@/lib/client-api"
import { validateResume } from "@/lib/profile"
import { maxCompareResumeSize, type ParserOutput, type ResumeComparison } from "@/lib/resume-compare"

function ParserPanel({ name, format, output, emptyMessage }: {
  name: string
  format: string
  output?: ParserOutput | { error: string }
  emptyMessage: string
}) {
  const parsed = output && "text" in output ? output : undefined
  const error = output && "error" in output ? output.error : undefined

  return (
    <Card title={name} description={format}>
      <div className="form-stack">
        {error && (
          <Alert tone="warning" title="Firecrawl couldn’t finish">{error} The UnPDF result is still available.</Alert>
        )}
        {!error && !parsed && <p className="text-muted-foreground">{emptyMessage}</p>}
        {parsed && (
          <>
            <p className="text-sm text-muted-foreground">
              {parsed.characterCount.toLocaleString("en-IN")} characters
              {parsed.durationMs !== undefined && ` · ${(parsed.durationMs / 1000).toFixed(2)} seconds`}
            </p>
            {parsed.text ? (
              <>
                <details className="rounded-lg border bg-background">
                  <summary className="cursor-pointer px-3 py-2 font-medium">Suggested profile fields</summary>
                  <dl className="grid gap-3 px-3 pt-1 pb-3 break-words">
                    <div><dt className="font-semibold">Roles</dt><dd>{parsed.suggestions.roles.join(", ") || "No roles suggested"}</dd></div>
                    <div><dt className="font-semibold">Skills</dt><dd>{parsed.suggestions.skills || "No skills suggested"}</dd></div>
                    <div><dt className="font-semibold">Experience</dt><dd className="whitespace-pre-wrap">{parsed.suggestions.expertise || "No experience suggested"}</dd></div>
                  </dl>
                </details>
                <div className="flex flex-col gap-2">
                  <h3 className="font-semibold">Extracted text</h3>
                  <ScrollArea label={`${name} extracted text`} maxHeight="min(28rem, 70dvh)" scrollbars="always" className="resume-preview">
                    <pre className="p-3 text-sm/6 whitespace-pre-wrap wrap-anywhere">{parsed.text}</pre>
                  </ScrollArea>
                  {parsed.text.length < parsed.characterCount && <p className="text-muted-foreground">Showing the first 100,000 characters.</p>}
                </div>
              </>
            ) : <p className="text-muted-foreground">No text was extracted. If this PDF is a scan, try a copy with selectable text.</p>}
          </>
        )}
      </div>
    </Card>
  )
}

export function ResumeCompare({ benchmarks, firecrawlConfigured }: {
  benchmarks: { name: string; comparison: ResumeComparison }[]
  firecrawlConfigured: boolean
}) {
  const [file, setFile] = useState<File>()
  const [pending, setPending] = useState<"local" | "both">()
  const [result, setResult] = useState<ResumeComparison>()
  const [benchmarkIndex, setBenchmarkIndex] = useState<number | undefined>(0)
  const [error, setError] = useState<{ message: string; signIn?: boolean }>()
  const benchmark = benchmarkIndex === undefined ? undefined : benchmarks[benchmarkIndex]
  const comparison = benchmark?.comparison ?? result

  async function run(compareBoth: boolean) {
    if (!file || pending) return
    setError(undefined)
    setPending(compareBoth ? "both" : "local")
    try {
      const validation = await validateResume(file)
      if (validation) throw new Error(validation)
      if (file.size > maxCompareResumeSize) throw new Error("The comparison accepts PDFs up to 4 MB. Choose a smaller copy.")

      const comparison = await requestJson<ResumeComparison>(`/api/profile/resume/compare${compareBoth ? "?firecrawl=1" : ""}`, {
        method: "POST",
        headers: { "Content-Type": "application/pdf" },
        body: file,
      })
      setResult(comparison)
      setBenchmarkIndex(undefined)
    } catch (error) {
      const signIn = error instanceof ClientApiError && error.status === 401
      setError({
        message: signIn ? "Sign in, then return to this page and choose your PDF again." :
          error instanceof Error ? error.message : "Try again or choose a different PDF.",
        signIn,
      })
    } finally {
      setPending(undefined)
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void run(false)
  }

  return (
    <div className="page-stack">
      <Card title="Compare a PDF">
        <form onSubmit={onSubmit} className="form-stack" aria-busy={Boolean(pending)}>
          <ResumeFileSelector label="Choose PDF résumé" maxSize={maxCompareResumeSize} disabled={Boolean(pending)}
            description="PDF up to 4 MB · Up to 20 pages" onFileChange={(next) => {
              setFile(next)
              setResult(undefined)
              setBenchmarkIndex(undefined)
              setError(undefined)
            }} />
          <p className="text-muted-foreground">Comparing both sends the PDF to Firecrawl and may use credits. The comparison won’t save the file to your profile.</p>
          <div className="control-row">
            <Button type="submit" disabled={!file || Boolean(pending)} loading={pending === "local"}>Run UnPDF</Button>
            <Button type="button" variant="secondary" disabled={!file || Boolean(pending) || !firecrawlConfigured}
              loading={pending === "both"} onClick={() => void run(true)}>Compare both</Button>
            {result && <p role="status" className="text-sm text-muted-foreground">{result.pageCount} {result.pageCount === 1 ? "page" : "pages"} processed</p>}
          </div>
          {!firecrawlConfigured && <Alert tone="info" title="Firecrawl is unavailable for new uploads">You can still run UnPDF or compare the saved results below.</Alert>}
          {error && <Alert tone="danger" title="Comparison couldn’t start">
            {error.message}{" "}{error.signIn && <Link href="/sign-in" className="text-link">Sign in</Link>}
          </Alert>}
        </form>
      </Card>
      <div className="flex flex-col gap-2">
        <div className="control-row" role="group" aria-label="Comparison examples">
          {benchmarks.map(({ name }, index) => (
            <Button key={name} type="button" variant={index === benchmarkIndex ? "primary" : "secondary"}
              aria-pressed={index === benchmarkIndex} disabled={Boolean(pending)} onClick={() => setBenchmarkIndex(index)}>{name}</Button>
          ))}
          {result && <Button type="button" variant={benchmarkIndex === undefined ? "primary" : "secondary"}
            aria-pressed={benchmarkIndex === undefined} disabled={Boolean(pending)} onClick={() => setBenchmarkIndex(undefined)}>My PDF</Button>}
        </div>
        <p className="text-sm text-muted-foreground">
          {benchmark && `Showing saved results from the ${benchmark.name.toLowerCase()}. Viewing them uses no credits. `}
          Compare the reading order, missing lines, and suggested fields. Markdown symbols count toward Firecrawl’s character total.
        </p>
      </div>
      <div className="section-stack lg:grid-cols-2">
        <ParserPanel name="UnPDF" format="Plain text extracted on our server" output={comparison?.unpdf}
          emptyMessage="Choose a PDF and run UnPDF to see the extracted text." />
        <ParserPanel name="Firecrawl" format="Markdown returned by the Parse API" output={comparison?.firecrawl}
          emptyMessage={firecrawlConfigured ? "Choose Compare both to run Firecrawl on the same PDF." : "Select a saved sample above to inspect Firecrawl’s output."} />
      </div>
    </div>
  )
}
