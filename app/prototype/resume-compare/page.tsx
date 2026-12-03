import type { Metadata } from "next"

import { ScreenHeader } from "@/components/screen-header"
import { firecrawlParseConfigured } from "@/lib/server/firecrawl-parse"

import { benchmarks } from "./benchmarks"
import { ResumeCompare } from "./resume-compare"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Résumé parser comparison",
  robots: { index: false, follow: false },
}

export default function ResumeComparePage() {
  return (
    <div>
      <ScreenHeader title="Résumé parser comparison" parent={{ label: "My profile", href: "/profile" }}>Compare what UnPDF and Firecrawl extract from the same PDF.</ScreenHeader>
      <ResumeCompare benchmarks={benchmarks} firecrawlConfigured={firecrawlParseConfigured()} />
    </div>
  )
}
