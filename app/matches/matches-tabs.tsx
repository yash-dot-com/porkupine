"use client"

import { useSyncExternalStore, type ReactNode } from "react"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@teamofsilicons/silicon-ui/tabs"

const jobMatchesHash = "#job-matches"

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange)
  return () => window.removeEventListener("hashchange", onChange)
}

function readTab() {
  return window.location.hash === jobMatchesHash ? "jobs" : "startups"
}

export function MatchesTabs({ startups, jobs }: { startups: ReactNode; jobs: ReactNode }) {
  const tab = useSyncExternalStore(subscribe, readTab, () => "startups")

  return (
    <Tabs value={tab} className="min-w-0" onValueChange={(value) => {
      const url = new URL(window.location.href)
      url.hash = value === "jobs" ? jobMatchesHash : ""
      window.history.replaceState(window.history.state, "", url)
      window.dispatchEvent(new Event("hashchange"))
    }}>
      <TabsList aria-label="Match types">
        <TabsTrigger value="startups">Funded startup matches</TabsTrigger>
        <TabsTrigger value="jobs">Job matches</TabsTrigger>
      </TabsList>
      <TabsContent value="startups" forceMount hidden={tab !== "startups"} inert={tab !== "startups"}><div id="startup-matches">{startups}</div></TabsContent>
      <TabsContent value="jobs" forceMount hidden={tab !== "jobs"} inert={tab !== "jobs"}><div id="job-matches">{jobs}</div></TabsContent>
    </Tabs>
  )
}
