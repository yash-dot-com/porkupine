import { StartupIcon } from "@/components/startup-icon"
import type { FundingRound } from "@/lib/funding"

export function StartupName({ round }: { round: FundingRound }) {
  const website = round.website || (round.contact?.label === "Website" ? round.contact.url : undefined)
  const site = website ? URL.parse(website) : null
  const fallbackIcon = site && (site.protocol === "https:" || site.protocol === "http:")
    ? new URL("/favicon.ico", site.origin).href
    : undefined
  const name = (
    <>
      <StartupIcon
        key={JSON.stringify([round.favicon, fallbackIcon])}
        src={round.favicon ?? undefined}
        fallback={fallbackIcon}
        initials={round.initials}
        tone={round.tone}
      />
      <span>{round.company}</span>
    </>
  )
  return website ? (
    <a
      className="startup-name text-link"
      href={website}
      target="_blank"
      rel="noreferrer"
      aria-label={`${round.company} official website (opens in a new tab)`}
    >
      {name}
    </a>
  ) : (
    <span className="startup-name">{name}</span>
  )
}
