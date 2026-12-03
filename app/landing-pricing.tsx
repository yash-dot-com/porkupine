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
    description: "See who’s hiring and which startups just raised.",
    includes: ["Public startup funding feed", "Public startup job listings", "Funding search and listing filters"],
    href: "/funding",
    action: "Browse directory",
  },
  {
    id: "core",
    title: "Core",
    monthly: "₹399",
    yearly: "₹3,990",
    description: "Spend your application time on roles that fit.",
    includes: ["Describe the role you want in plain language", "Build a career profile from your private résumé", "See ranked matches and the evidence behind them"],
    href: "/discover",
    action: "Preview search",
  },
  {
    id: "campus",
    title: "Campus pilot",
    monthly: "₹99",
    yearly: null,
    description: "For eligible fourth-year students in the first placement cohort.",
    includes: ["Same search and matching as Core", "Private profile and résumé tools", "Access by cohort invitation"],
    href: "#faq",
    action: "See pilot details",
  },
]

export function LandingPricing() {
  const [period, setPeriod] = useState("monthly")

  return (
    <section className={styles.section} id="pricing" aria-labelledby="landing-pricing">
      <header className={styles.pricingHead}>
        <div className={styles.sectionHead}>
          <h2 id="landing-pricing">Pricing</h2>
          <p>The public directory is free.</p>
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
              {featured && <div className={styles.planFlag}><Badge size="sm" tone="info">Individual plan</Badge></div>}
              <div className={styles.planBody}>
                <h3>{plan.title}</h3>
                <p className={styles.planPrice} aria-live="polite">
                  <strong>{price}</strong><span>{plan.id === "directory" ? "free" : annual ? "/ year" : "/ month"}</span>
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
    </section>
  )
}
