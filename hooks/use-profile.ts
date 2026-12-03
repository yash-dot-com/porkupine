"use client"

import { useEffect, useState } from "react"
import { ClientApiError, requestJson } from "@/lib/client-api"
import { loadProfile, type Profile, type SavedProfile } from "@/lib/profile"

export function useProfile({ importLocal = false } = {}) {
  const [profile, setProfile] = useState<SavedProfile | null>(null)
  const [local, setLocal] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [signedOut, setSignedOut] = useState(false)
  const [loadError, setLoadError] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const { profile } = await requestJson<{ profile: SavedProfile | null }>("/api/profile", { signal: controller.signal })
        if (controller.signal.aborted) return
        setProfile(profile)
        if (!profile && importLocal) {
          const local = await loadProfile().catch(() => null)
          if (!controller.signal.aborted) setLocal(local)
        }
      } catch (error) {
        if (controller.signal.aborted) return
        if (error instanceof ClientApiError && error.status === 401) setSignedOut(true)
        else setLoadError(error instanceof Error ? error.message : "Couldn’t load your profile.")
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    void load()
    return () => { controller.abort() }
  }, [importLocal])

  return { profile, setProfile, local, loading, signedOut, loadError }
}
