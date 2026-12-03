"use client"

import { Alert } from "@teamofsilicons/silicon-ui/alert"
import { Badge } from "@teamofsilicons/silicon-ui/badge"
import { Button } from "@teamofsilicons/silicon-ui/button"
import { EmptyState } from "@teamofsilicons/silicon-ui/empty-state"
import { Select } from "@teamofsilicons/silicon-ui/select"
import { Textarea } from "@teamofsilicons/silicon-ui/textarea"
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Circle, CircleCheck, Mic, Square } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useVoiceCommand } from "@/hooks/use-voice-command"
import { useRef, useState, useSyncExternalStore } from "react"

import {
  discoveryDraftKey, discoveryExamples, discoveryOptions, discoveryPromptLimit, parseDiscoveryFilters,
  type DiscoveryFilters, type DiscoveryResults,
} from "@/lib/discovery"

type Activity = { step: "interpret" } | { step: "lookup"; kind: DiscoveryFilters["kind"] }
type Failure = { message: string; signIn?: boolean; rephrase?: boolean; filters?: DiscoveryFilters }
type SearchResults = DiscoveryResults & { filters: DiscoveryFilters }

const destinations = new Map([
  ["jobs", "/yc-jobs"], ["funding", "/funding"], ["funding feed", "/funding"], ["hackathons", "/hackathons"],
  ["profile", "/profile"], ["matches", "/matches"], ["tracker", "/tracker"], ["job tracker", "/tracker"],
])

const subscribeDraft = () => () => {}

function readDraft() {
  try {
    return sessionStorage.getItem(discoveryDraftKey) ?? ""
  } catch {
    return ""
  }
}

function DiscoveryFilterControls({ filters, disabled, onChange }: {
  filters: DiscoveryFilters
  disabled: boolean
  onChange: (filters: DiscoveryFilters) => void
}) {
  const fields = filters.kind === "jobs" ? [
    { key: "source", label: "Source" }, { key: "category", label: "Category" }, { key: "location", label: "Location" },
  ] as const : [{ key: "period", label: "Period" }, { key: "stage", label: "Stage" }] as const
  const params = new URLSearchParams(filters)

  return (
    <fieldset className="discovery-filters">
      <legend className="sr-only">Refine search results</legend>
      {fields.map(({ key, label }) => (
        <Select key={key} label={label} value={params.get(key) ?? "all"} disabled={disabled}
          options={[...discoveryOptions[key]]} onValueChange={(value) => {
            const next = new URLSearchParams(filters)
            next.set(key, value)
            const parsed = parseDiscoveryFilters(next)
            if (parsed) onChange(parsed)
          }} />
      ))}
    </fieldset>
  )
}

export function DiscoveryComposer() {
  const router = useRouter()
  const savedDraft = useSyncExternalStore(subscribeDraft, readDraft, () => "")
  const [draft, setDraft] = useState<string | null>(null)
  const [activity, setActivity] = useState<Activity | null>(null)
  const [results, setResults] = useState<SearchResults | null>(null)
  const [failure, setFailure] = useState<Failure | null>(null)
  const promptField = useRef<HTMLTextAreaElement>(null)
  const interpretations = useRef(new Map<string, DiscoveryFilters>())
  const prompt = draft ?? savedDraft

  const voice = useVoiceCommand((command) => {
    setDraft(command)
    void search(command)
  })

  async function lookup(filters: DiscoveryFilters) {
    setActivity({ step: "lookup", kind: filters.kind })
    setFailure(null)
    try {
      const response = await fetch(`/api/discovery?${new URLSearchParams(filters)}`)
      const payload = await response.json()
      if (!response.ok) {
        setFailure({ message: payload.error ?? "Couldn’t load the listings. Try again.", filters })
        return
      }
      setResults({ ...payload, filters })
    } catch {
      setFailure({ message: "Couldn’t load the listings. Check your connection and try again.", filters })
    } finally {
      setActivity(null)
    }
  }

  async function search(value = prompt) {
    const input = value.trim()
    if (!input || activity) return
    if (input.length > discoveryPromptLimit) {
      setFailure({ message: `Shorten your command to ${discoveryPromptLimit} characters and try again.`, rephrase: true })
      return
    }
    const page = /^(?:open|go to|show me) (?:the |my )?([a-z ]+?)[.!?]?$/i.exec(input)?.[1]
    const destination = page && destinations.get(page.toLowerCase())
    if (destination) {
      router.push(destination)
      return
    }
    setFailure(null)
    const cached = interpretations.current.get(input)
    if (cached) {
      await lookup(cached)
      return
    }

    setActivity({ step: "interpret" })
    try {
      const response = await fetch("/api/discovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: input }),
      })
      const payload = await response.json()
      if (!response.ok) {
        setFailure({
          message: payload.error ?? "Couldn’t interpret the prompt. Try again.",
          signIn: response.status === 401,
          rephrase: response.status === 422,
        })
        return
      }
      const filters = parseDiscoveryFilters(new URLSearchParams(payload))
      if (!filters) {
        setFailure({ message: "The search returned filters we couldn’t read. Try again or rephrase your prompt." })
        return
      }
      interpretations.current.set(input, filters)
      setDraft(input)
      try { sessionStorage.removeItem(discoveryDraftKey) } catch {}
      await lookup(filters)
    } catch {
      setFailure({ message: "Couldn’t start the search. Check your connection and try again." })
    } finally {
      setActivity(null)
    }
  }

  return (
    <div className="discovery-page">
      <header className="discovery-heading">
        <h1>Discover startups</h1>
        <p>Speak or type a command. Say “Open hackathons” to browse, or sign in and ask “Which startups raised a seed round last month?”</p>
      </header>

      <form className="discovery-composer" onSubmit={(event) => { event.preventDefault(); if (!voice.listening) void search() }}>
        <Textarea ref={promptField} label="Search prompt" className="discovery-input" name="prompt" rows={3}
          placeholder="What kind of role or startup are you looking for?" maxLength={discoveryPromptLimit}
          readOnly={voice.listening || activity !== null} required value={prompt} onChange={(event) => setDraft(event.currentTarget.value)} onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && !event.nativeEvent.isComposing) {
              event.preventDefault()
              event.currentTarget.form?.requestSubmit()
            }
          }} />
        <div className="discovery-actions">
          <Button type="button" size="sm" variant="secondary" onClick={voice.toggle} disabled={activity !== null}>
            {voice.listening ? <Square size={15} aria-hidden="true" /> : <Mic size={16} aria-hidden="true" />}
            {voice.listening ? "Cancel listening" : "Speak a command"}
          </Button>
          <kbd aria-hidden="true">⌘ / Ctrl + Enter</kbd>
          <Button type="submit" size="sm" disabled={voice.listening || activity !== null || !prompt.trim()}>
            Search <ArrowUp size={16} aria-hidden="true" />
          </Button>
        </div>
      </form>

      <div className="discovery-status" role="status">{voice.notice}</div>

      <div className="discovery-examples" role="group" aria-label="Example searches">
        {discoveryExamples.map((example) => (
          <button key={example} type="button" disabled={voice.listening || activity !== null}
            onClick={() => { setDraft(example); promptField.current?.focus() }}>
            <ArrowRight size={14} aria-hidden="true" />{example}
          </button>
        ))}
      </div>

      <div className="discovery-status" role="status">
        {activity && (
          <div className="discovery-step" data-state="current">
            <Circle size={14} aria-hidden="true" />
            <span className="discovery-shimmer">
              {activity.step === "interpret" ? "Reading your prompt" : `Looking up ${activity.kind === "jobs" ? "jobs" : "funding rounds"}`}
            </span>
          </div>
        )}
        {!activity && results && !failure && (
          <div className="discovery-step" data-state="complete">
            <CircleCheck size={14} aria-hidden="true" />
            <a className="text-link" href="#discovery-results-title">
              {results.items.length}{results.more ? "+" : ""} {results.items.length === 1 && !results.more ? "result" : "results"}
              <ArrowDown size={14} aria-hidden="true" />
            </a>
          </div>
        )}
      </div>

      {failure && (
        <div>
          <Alert tone="warning" title={failure.signIn ? "Sign in to search" : failure.rephrase ? "Try a different search" : "Search interrupted"}>
            {failure.message}
          </Alert>
          {results && <p className="discovery-retained">Your previous results are still available.</p>}
          <div className="discovery-recovery">
            {failure.signIn ? <Link className="text-link" href="/sign-in?next=/discover" onClick={() => {
              try { sessionStorage.setItem(discoveryDraftKey, prompt) } catch {}
            }}>Sign in</Link> : (
              <Button size="xs" disabled={voice.listening || activity !== null} variant="secondary" onClick={() => {
                if (failure.rephrase) promptField.current?.focus()
                else if (failure.filters) void lookup(failure.filters)
                else void search()
              }}>{failure.rephrase ? "Edit prompt" : "Retry"}</Button>
            )}
            <Link className="text-link" href="/yc-jobs">Browse jobs</Link>
            <Link className="text-link" href="/funding">Browse funding</Link>
          </div>
        </div>
      )}

      {results && (
        <section className="results-panel" aria-labelledby="discovery-results-title" aria-busy={activity !== null}>
          <div className="results-toolbar">
            <h2 id="discovery-results-title" tabIndex={-1}>{results.filters.kind === "jobs" ? "Matching jobs" : "Matching funding rounds"}</h2>
            <DiscoveryFilterControls filters={results.filters} disabled={voice.listening || activity !== null} onChange={(filters) => void lookup(filters)} />
            {results.notice && <Alert title="Some job listings are unavailable" tone="warning">{results.notice}</Alert>}
          </div>
          {results.items.length === 0 ? (
            <EmptyState title="No results for these filters" description="Broaden the filters above or try a different prompt." />
          ) : (
            <ul>
              {results.items.map(({ id, title, url, detail, tags }) => (
                <li key={id} className="discovery-result">
                  <div>
                    <a href={url} target="_blank" rel="noreferrer" className="text-link"
                      aria-label={`${title} (opens in a new tab)`}>
                      {title} <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                    {detail && <p>{detail}</p>}
                  </div>
                  <div className="control-row">{tags.map((tag) => <Badge key={tag} size="sm">{tag}</Badge>)}</div>
                </li>
              ))}
            </ul>
          )}
          {results.more && <p className="discovery-more">
            Showing the first {results.items.length} results. Refine the filters, or{" "}
            <Link className="text-link" href={results.filters.kind === "jobs" ? "/yc-jobs" : "/funding"}>browse the full feed</Link>.
          </p>}
        </section>
      )}
    </div>
  )
}
