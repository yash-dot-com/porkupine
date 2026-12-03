"use client"

import Link from "next/link"
import { useState } from "react"
import { Badge } from "@teamofsilicons/silicon-ui/badge"
import { ButtonLink } from "@teamofsilicons/silicon-ui/button-link"
import SegmentedControl from "@teamofsilicons/silicon-ui/segmented-control"
import { Check } from "lucide-react"

import styles from "./landing.module.css"

const billingOptions = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
]

const plans = [
  {
    id: "directory",
    title: "Directory",
    monthly: "₹0",
    yearly: "₹0",
    status: "Free today",
    description: "Explore opportunities without an account.",
    includes: ["Find startup jobs by role and location", "Compare funding rounds by stage and sector", "Find hiring hackathons for your study year"],
    href: "/funding",
    action: "Browse directory",
  },
  {
    id: "core",
    title: "Core",
    monthly: "₹399",
    yearly: "₹3,990",
    status: "Planned subscription",
    description: "Turn a list of openings into a shortlist based on your experience.",
    includes: ["Search in your own words", "Build a profile from your skills and private PDF résumé", "Rank roles and startups and see why they fit"],
    href: "/discover",
    action: "Try signed-in search",
  },
  {
    id: "campus",
    title: "Campus pilot",
    monthly: "₹99",
    yearly: null,
    status: "Planned pilot",
    description: "The Core workspace at a student rate for the first placement cohort.",
    includes: ["Same search, profile, and matching tools as Core", "For invited fourth-year students", "Monthly billing only"],
    href: "/hackathons",
    action: "Browse free hackathons",
  },
]

const roadmap = [
  { title: "Manual job tracker", status: "In testing", detail: "Keep a posting, stage, and interview notes together. The tracker is built and we’re checking signed-in saves." },
  { title: "Gmail board and alerts", status: "Planned", detail: "Connect Gmail by choice. Follow applications on a kanban board and see recruiter replies and interview updates inside the app." },
  { title: "GitHub projects and profile links", status: "Planned", detail: "Import projects from GitHub and optionally add your portfolio, GitHub, LinkedIn, or X links so people can see your work." },
  { title: "Résumé tailoring for each job", status: "Planned", detail: "Bring a job description and your LaTeX (.tex) résumé. Refine the wording for that role while keeping your original layout." },
]

export function LandingPricing() {
  const [period, setPeriod] = useState("monthly")

  return (
    <section className={styles.section} id="pricing" aria-labelledby="landing-pricing">
      <header className={styles.pricingHead}>
        <div className={styles.sectionHead}>
          <h2 id="landing-pricing">Pricing</h2>
          <p>The public directory is free. Signed-in tools are free to try today. Subscriptions open later.</p>
        </div>
        <SegmentedControl options={billingOptions} value={period} onValueChange={setPeriod} label="Billing period" />
      </header>

      <div className={styles.pricingGrid}>
        {plans.map((plan) => {
          const annual = period === "yearly" && plan.yearly !== null
          const featured = plan.id === "core"
          const price = annual ? plan.yearly : plan.monthly

          return (
            <article className={styles.plan} data-plan={plan.id} key={plan.id}>
              <div className={styles.planArt} aria-hidden="true" />
              <div className={styles.planFlag}><Badge size="sm" tone={featured ? "info" : "neutral"}>{plan.status}</Badge></div>
              <div className={styles.planBody}>
                <h3>{plan.title}</h3>
                <p className={styles.planPrice} aria-live="polite">
                  <strong>{price}</strong><span>{plan.id === "directory" ? "free" : annual ? "/ year (proposed)" : "/ month"}</span>
                </p>
                <p className={styles.planDescription}>{plan.description}</p>
                <ul className={styles.planBenefits}>
                  {plan.includes.map(benefit => (
                    <li key={benefit}><Check size={15} aria-hidden="true" />{benefit}</li>
                  ))}
                </ul>
                <ButtonLink as={Link} href={plan.href} variant={featured ? "primary" : "secondary"}>{plan.action}</ButtonLink>
              </div>
            </article>
          )
        })}
      </div>
      <div className={styles.workspaceRoadmap}>
        <h3>What’s next for the paid workspace</h3>
        <dl>
          {roadmap.map(({ title, status, detail }) => (
            <div key={title}>
              <dt>{title} <Badge size="sm">{status}</Badge></dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
