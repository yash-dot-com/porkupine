import Link from "next/link"
import { ArrowRight, BriefcaseBusiness, CodeXml, Layers3, Search } from "lucide-react"

import { Badge } from "@/components/data-app-badge"

import styles from "./landing.module.css"

const previewLinks = [
  { label: "Discover", href: "/discover", icon: Search },
  { label: "Funding feed", href: "/funding", icon: Layers3 },
  { label: "Jobs", href: "/yc-jobs", icon: BriefcaseBusiness },
  { label: "Hackathons", href: "/hackathons", icon: CodeXml },
]

const rounds = [
  { company: "AidenAI", initials: "AI", stage: "Series A", amount: "$32M", tone: "violet" },
  { company: "BAAS Technologies", initials: "BT", stage: "Pre-Seed", amount: "$1M", tone: "info" },
  { company: "Baaz Bikes", initials: "BB", stage: "Series B", amount: "$5.31M", tone: "violet" },
  { company: "Bharat Semi", initials: "BS", stage: "Seed", amount: "$24M", tone: "info" },
] as const

export function LandingPreview() {
  return (
    <section className={styles.preview} aria-labelledby="funding-preview-title">
      <div className={styles.previewWorkspace}>
        <nav className={styles.previewNav} aria-label="Workspace shortcuts">
          <p>Workspace</p>
          {previewLinks.map(({ label, href, icon: Icon }) => (
            <Link key={href} href={href} data-selected={href === "/funding" || undefined}>
              <Icon size={16} strokeWidth={1.5} aria-hidden="true" />{label}
            </Link>
          ))}
        </nav>
        <div className={styles.previewPane}>
          <header className={styles.previewHeading}>
            <h2 id="funding-preview-title"><Layers3 size={16} strokeWidth={1.5} aria-hidden="true" />Funding feed</h2>
            <small>Sample rounds</small>
          </header>
          <table className={styles.previewTable}>
            <caption className="sr-only">Sample funding rounds</caption>
            <thead><tr><th scope="col">Startup</th><th scope="col">Stage</th><th scope="col">Raised</th></tr></thead>
            <tbody>
              {rounds.map(({ company, initials, stage, amount, tone }) => (
                <tr key={company}>
                  <th scope="row"><span className={styles.previewCompany}><span aria-hidden="true" className="monogram">{initials}</span>{company}</span></th>
                  <td><Badge size="sm" tone={tone}>{stage}</Badge></td>
                  <td>{amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Link href="/funding" className={styles.previewLink}>Open funding feed <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  )
}
