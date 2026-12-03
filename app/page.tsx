import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { Accordion } from "@teamofsilicons/silicon-ui/accordion"
import { Button } from "@teamofsilicons/silicon-ui/button"
import { ButtonLink } from "@teamofsilicons/silicon-ui/button-link"
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuRoot, DropdownMenuSeparator, DropdownMenuTrigger } from "@teamofsilicons/silicon-ui/dropdown-menu"
import { ArrowRight, Menu } from "lucide-react"

import { Brand } from "@/components/brand"
import { jobSources } from "@/lib/yc-jobs"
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

const footerGroups = [
  { label: "Browse", links: [{ href: "/yc-jobs", label: "Startup jobs" }, { href: "/funding", label: "Funding feed" }, { href: "/hackathons", label: "Hiring hackathons" }] },
  { label: "Workspace", links: [{ href: "/discover", label: "Discover" }, { href: "/tracker", label: "Job tracker" }, { href: "/matches", label: "My matches" }, { href: "/profile", label: "My profile" }] },
  { label: "Brick by Brick", links: [{ href: "#about", label: "About" }, { href: "#pricing", label: "Pricing" }, { href: "#faq", label: "FAQ" }, { href: "/sign-in", label: "Sign in" }] },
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
    <div className={styles.landing}>
      <header className={styles.header}>
        <div className={styles.nav}>
          <Brand />
          <nav className={styles.navLinks} aria-label="Landing page">
            {links.map(({ href, label }) => <Link key={href} href={href}>{label}</Link>)}
          </nav>
          <div className={styles.navActions}>
            <Link href="/sign-in" className={styles.signIn}>Sign in</Link>
            <ButtonLink as={Link} href="/discover" size="sm">Open app</ButtonLink>
            <div className={styles.mobileMenu}>
              <DropdownMenuRoot>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" aria-label="Open navigation"><Menu size={18} aria-hidden="true" /></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {links.map(({ href, label }) => (
                    <DropdownMenuItem key={href} asChild><Link href={href}>{label}</Link></DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild><Link href="/sign-in">Sign in</Link></DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenuRoot>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section className={styles.scene} aria-labelledby="landing-title">
          <div className={styles.backdrop} aria-hidden="true">
            <Image src={dusk} alt="" fill sizes="100vw" preload />
          </div>

          <div className={styles.heroStage}>
            <div className={styles.heroCopy}>
              <h1 id="landing-title">Find your next<br /> startup role</h1>
              <p>Browse startup jobs, Indian funding rounds, and hiring hackathons. Sign in to search in plain language and find roles that fit your experience.</p>
              <div className={styles.heroActions}>
                <ButtonLink as={Link} href="/discover" size="lg">Open search <ArrowRight size={17} aria-hidden="true" /></ButtonLink>
                <Link className={styles.heroSecondary} href="/yc-jobs">Browse jobs</Link>
              </div>
            </div>
            <LandingHeroArtwork />
          </div>

          <figure className={styles.preview}>
            <Image src={fundingPreview} alt="Brick by Brick’s Funding feed showing startup names, amounts raised, funding stages, months, and niches"
              unoptimized loading="eager" />
          </figure>
        </section>

        <section className={styles.sourceStrip} aria-labelledby="landing-sources">
          <h2 id="landing-sources">Job listing sources</h2>
          <ul><li>Y Combinator</li><li>{jobSources.a16z}</li><li>{jobSources.frontier}</li></ul>
        </section>

        <section className={`${styles.section} ${styles.intro}`} id="about" aria-labelledby="landing-about">
          <h2 id="landing-about">From discovery to application</h2>
          <div>
            <p>See which startups recently raised, then check whether they’re hiring. If you’re a student, the hackathon directory gives you another route to an interview.</p>
            <p>Add your target roles and résumé to see which opportunities fit and which parts of your experience make the case.</p>
          </div>
        </section>

        <LandingFeatures />
        <LandingPricing />
        <section className={`${styles.section} ${styles.faq}`} id="faq" aria-labelledby="landing-faq">
          <h2 id="landing-faq">Frequently asked questions</h2>
          <Accordion items={questions} />
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerBrand}>
            <Brand />
            <p>Startup jobs, funding rounds, and hiring hackathons for people building their next step from India.</p>
          </div>
          <nav className={styles.footerLinks} aria-label="Footer navigation">
            {footerGroups.map(({ label, links }) => (
              <div key={label}><h2>{label}</h2><ul>
                {links.map(({ href, label }) => <li key={href}><Link href={href}>{label}</Link></li>)}
              </ul></div>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  )
}
