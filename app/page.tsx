import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { Accordion } from "@teamofsilicons/silicon-ui/accordion"
import { Badge } from "@teamofsilicons/silicon-ui/badge"
import { ButtonLink } from "@teamofsilicons/silicon-ui/button-link"

import { Brand } from "@/components/brand"
import dusk from "@/public/landing/dusk.webp"
import fundingPreview from "@/public/landing/funding-preview.webp"

import { LandingFeatures } from "./landing-features"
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
    content: "You can browse and filter the public funding and job listings, and search funding rounds by company or niche. Sign in to search in plain language, save a career profile, or generate matches.",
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
    title: "When can I subscribe or buy a seven-day pass?",
    content: "Core subscriptions and a one-time seven-day pass are planned. The public directory is available today. Annual Core pricing is a proposal, and the pass price is still open.",
  },
  {
    title: "Who is eligible for the campus pilot?",
    content: "The planned ₹99 monthly pilot is for invited fourth-year students in the first placement cohort.",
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

        <div className={styles.heroCopy}>
          <h1>Find startup roles worth your time.</h1>
          <p>See who’s hiring, who just raised, and where your experience fits before you decide where to apply.</p>
          <ButtonLink as={Link} href="/discover" size="lg" className={styles.heroAction}>Start searching</ButtonLink>
        </div>

        <figure className={styles.preview}>
          <Image src={fundingPreview} alt="Brick by Brick’s Funding feed with startups, amounts raised, funding stages, and niches"
            unoptimized loading="eager" />
        </figure>
      </div>

      <section className={styles.intro} id="about" aria-labelledby="landing-about">
        <h2 id="landing-about"><Badge size="sm">About</Badge></h2>
        <p>Brick by Brick brings startup jobs and recent Indian funding rounds together. Browse both for free to find open roles and discover teams you’d like to work with.</p>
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
