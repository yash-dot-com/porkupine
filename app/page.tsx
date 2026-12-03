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
    title: "When can I subscribe or buy a seven-day pass?",
    content: "Checkout hasn’t opened yet. You can try the current signed-in features without a subscription. Monthly Core is planned at ₹399. The yearly price and the price of a seven-day pass are still being decided.",
  },
  {
    title: "Who is eligible for the campus pilot?",
    content: "The planned ₹99 monthly pilot is for invited fourth-year students in the first placement cohort.",
  },
  {
    title: "Will I be able to connect Gmail or sign in with ChatGPT?",
    content: "We’re planning an optional Gmail connection so you can choose to bring application replies into your tracker. Gmail setup through MCP is also on the roadmap. We’re exploring whether ChatGPT sign-in could provide model access inside the app. Today you can sign in with email and password.",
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
          <p>Browse startup jobs, funding rounds, and hiring hackathons for free. Sign in to see which opportunities fit your experience.</p>
          <ButtonLink as={Link} href="/yc-jobs" size="lg" className={styles.heroAction}>Browse free jobs</ButtonLink>
        </div>

        <figure className={styles.preview}>
          <Image src={fundingPreview} alt="Brick by Brick’s Funding feed with startups, amounts raised, funding stages, and niches"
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
