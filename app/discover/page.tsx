import type { Metadata } from "next"
import { DiscoveryComposer } from "@/components/discovery-composer"

export const metadata: Metadata = { title: "Discover startups" }

export default function DiscoverPage() {
  return <DiscoveryComposer />
}
