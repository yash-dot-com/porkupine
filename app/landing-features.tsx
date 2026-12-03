import Link from "next/link"
import { ButtonLink } from "@teamofsilicons/silicon-ui/button-link"
import { Card } from "@teamofsilicons/silicon-ui/card"
import { BriefcaseBusiness, CodeXml, Layers3, Search, Target, UserRound } from "lucide-react"

import { FundingDiagram, HackathonsDiagram, JobsDiagram, MatchesDiagram, ProfileDiagram, SearchDiagram } from "./landing-diagrams"
import styles from "./landing.module.css"

const features = [
  {
    title: "See who just raised",
    description: "Find recently funded Indian startups in sectors you care about. Use round size and stage to decide which teams to follow or reach out to.",
    href: "/funding",
    action: "Explore funding",
    icon: Layers3,
    diagram: FundingDiagram,
  },
  {
    title: "Find roles you can do from India",
    description: "Browse openings from YC, a16z, and a16z Frontier in one place. Filter by role and eligibility before you spend time on an application.",
    href: "/yc-jobs",
    action: "Browse jobs",
    icon: BriefcaseBusiness,
    diagram: JobsDiagram,
  },
  {
    title: "Search in plain language",
    description: "Type “Which startups raised a seed round last month?” Discover applies the stage and date filters and shows the matching rounds. Adjust either filter to explore further.",
    href: "/discover",
    action: "Open search",
    icon: Search,
    diagram: SearchDiagram,
  },
  {
    title: "Build your skills profile",
    description: "Add your skills and target roles, or import them from your résumé and review the suggestions. We use your saved profile to find openings that fit your experience.",
    href: "/profile",
    action: "Set up your profile",
    icon: UserRound,
    diagram: ProfileDiagram,
  },
  {
    title: "Know where to apply first",
    description: "See which roles and startups match your experience and why. When a founder’s contact is available, draft a message you can review and send.",
    href: "/matches",
    action: "Explore matches",
    icon: Target,
    diagram: MatchesDiagram,
  },
  {
    title: "Find hackathons that can lead to a job",
    description: "See which company programs accept students in your year, when they usually run, and whether they offer internship interviews or full-time opportunities.",
    href: "/hackathons",
    action: "Explore hackathons",
    icon: CodeXml,
    diagram: HackathonsDiagram,
  },
]

export function LandingFeatures() {
  return (
    <section className={`${styles.section} ${styles.features}`} id="features" aria-labelledby="landing-features">
      <header className={styles.sectionHead}>
        <h2 id="landing-features">Build a shortlist you can act on</h2>
        <p>Explore funding rounds, search startup jobs, and find matches for your skills in one place.</p>
      </header>
      <div className={styles.featuresGrid}>
        {features.map(({ title, description, href, action, icon: Icon, diagram: Diagram }) => (
          <Card key={href} className={styles.featureCard} title={title} description={description} media={<Diagram />}>
            <ButtonLink as={Link} href={href} variant="secondary" size="sm" className={styles.featureAction}>
              <Icon size={16} absoluteStrokeWidth aria-hidden="true" />
              {action}
            </ButtonLink>
          </Card>
        ))}
      </div>
    </section>
  )
}
