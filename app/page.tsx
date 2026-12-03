import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { Accordion } from "@teamofsilicons/silicon-ui/accordion"
import { Badge } from "@/components/data-app-badge"
import { ButtonLink } from "@teamofsilicons/silicon-ui/button-link"

import { Brand } from "@/components/brand"
import dusk from "@/public/landing/dusk.webp"
import fundingPreview from "@/public/landing/funding-preview.webp"

import { LandingFeatures } from "./landing-features"
import { LandingHeroArtwork } from "./landing-hero-artwork"
import { LandingPricing } from "./landing-pricing"
import styles from "./landing.module.css"

const links = [
  { href: "#features", label: "Features" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
  { href: "/funding", label: "Funding" },
]

const questions = [
  {
    title: "What can I use without an account?",
    content: "Browse startup jobs, Indian funding rounds, and hiring hackathons for free. You can filter all three directories without signing in. Sign in to try plain-language search, save your profile, or see which roles fit your experience.",
  },
  {
    title: "Where do the listings come from?",
    content: "The funding feed tracks recent startup rounds in India. Job listings come from Y Combinator, a16z, and a16z Frontier, with filters for roles you can do from India.",
  },
  {
    title: "How are matches and outreach suggestions made?",
    content: "Match scores use evidence from your target roles, skills, and experience. When a founder’s contact is available, you can draft and copy outreach for your own review and sending.",
  },
  {
    title: "What happens to my résumé?",
    content: "Your PDF is stored privately and can be removed from your profile. When the app sends career evidence for match scoring, it strips recognizable contact details first.",
  },
  {
    title: "Do I need to pay to try the search agent?",
    content: "Sign in for free during early access. You can run searches, build your profile and review matches. Checkout is closed.",
  },
  {
    title: "Who is eligible for the campus pilot?",
    content: "The planned ₹99 monthly pilot is for invited fourth-year students in the first placement cohort.",
  },
  {
    title: "What can I ask the agent to do?",
    content: "In Discover, type “Open hackathons” and submit it to go straight to the directory. Once signed in, try “Find remote design jobs I can do from India.” The agent applies filters and shows matching listings.",
  },
]

export const metadata: Metadata = { title: "Brick by Brick" }

export default function HomePage() {
  return (
    <main className={styles.landing}>
      <div className={styles.scene}>
        <div className={styles.backdrop}>
          <Image src={dusk} alt="" fill sizes="100vw" preload />
        </div>

        <header className={styles.nav}>
          <Brand />
          <nav className={styles.navLinks} aria-label="Landing page">
            {links.map(({ href, label }) => <Link key={href} href={href}>{label}</Link>)}
          </nav>
          <div className={styles.navActions}>
            <Link href="/sign-in" className={styles.signIn}>Sign in</Link>
            <ButtonLink as={Link} href="/discover" size="sm">Open app</ButtonLink>
          </div>
        </header>

        <div className={styles.heroStage}>
          <div className={styles.heroCopy}>
            <h1>Find your next startup role.</h1>
            <p>Sign in to search in plain language. Try “Find remote design jobs I can do from India” to see matching openings.</p>
            <ButtonLink as={Link} href="/discover" size="lg" className={styles.heroAction}>Open search</ButtonLink>
          </div>
          <LandingHeroArtwork />
        </div>

        <figure className={styles.preview}>
          <Image src={fundingPreview} alt="Brick by Brick’s Funding feed showing startup names, amounts raised, funding stages, months, and niches"
            unoptimized loading="eager" />
        </figure>
      </div>

      <section className={styles.intro} id="about" aria-labelledby="landing-about">
        <h2 id="landing-about"><Badge size="sm">About</Badge></h2>
        <p>Brick by Brick puts open roles alongside recent funding rounds, so you can spot a team that just raised and see whether it’s hiring. If you’re a student, the hackathon directory gives you another route to an interview.</p>
        <p>When you’re ready to narrow the list, add your target roles and résumé. You’ll see which opportunities are a fit and which parts of your experience make the case.</p>
      </section>

      <LandingFeatures />
      <LandingPricing />
      <section className={`${styles.section} ${styles.faq}`} id="faq" aria-labelledby="landing-faq">
        <header className={styles.sectionHead}>
          <h2 id="landing-faq">Frequently asked questions</h2>
        </header>
        <Accordion items={questions} size="lg" />
      </section>
    </main>
  )
}
