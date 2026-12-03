"use client"

import { useEffect, useRef, useState } from "react"

import type { FundingRound } from "@/lib/funding"

const iconPixels = 40
const maxCachedIcons = 160
type IconEntry = {
  image?: HTMLCanvasElement | null
  ready: Promise<HTMLCanvasElement | null>
}

// Keep the rendered pixels so re-opening a page doesn't depend on the remote site's cache headers.
const iconCache = new Map<string, IconEntry>()

function loadIcon(url: string): Promise<HTMLCanvasElement | null> {
  return new Promise((resolve) => {
    const image = new Image()
    image.referrerPolicy = "no-referrer"
    const finish = (icon: HTMLCanvasElement | null) => {
      window.clearTimeout(timeout)
      image.onload = null
      image.onerror = null
      resolve(icon)
    }
    const timeout = window.setTimeout(() => {
      finish(null)
      image.removeAttribute("src")
    }, 6_000)
    image.onerror = () => finish(null)
    image.onload = () => {
      const icon = document.createElement("canvas")
      icon.width = icon.height = iconPixels
      const context = icon.getContext("2d")
      if (!context || !image.naturalWidth || !image.naturalHeight) return finish(null)
      const scale = Math.min(iconPixels / image.naturalWidth, iconPixels / image.naturalHeight)
      const width = image.naturalWidth * scale
      const height = image.naturalHeight * scale
      context.drawImage(image, (iconPixels - width) / 2, (iconPixels - height) / 2, width, height)
      finish(icon)
    }
    image.src = url
  })
}

function getIcon(src: string | undefined, fallback: string | undefined) {
  const key = JSON.stringify([src, fallback])
  const existing = iconCache.get(key)
  if (existing) {
    iconCache.delete(key)
    iconCache.set(key, existing)
    return existing
  }

  const ready = (src ? loadIcon(src) : Promise.resolve(null))
    .then((icon) => icon ?? (fallback && fallback !== src ? loadIcon(fallback) : null))
  const entry: IconEntry = { ready }
  void ready.then((icon) => { entry.image = icon })
  iconCache.set(key, entry)
  if (iconCache.size > maxCachedIcons) {
    const oldest = iconCache.keys().next().value
    if (oldest !== undefined) iconCache.delete(oldest)
  }
  return entry
}

export function StartupIcon({ src, fallback, initials, tone }: Pick<FundingRound, "initials" | "tone"> & {
  src?: string
  fallback?: string
}) {
  const badge = useRef<HTMLSpanElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [status, setStatus] = useState<"idle" | "loading" | "loaded" | "missing">("idle")

  useEffect(() => {
    const target = badge.current
    const surface = canvas.current
    if ((!src && !fallback) || !target || !surface) return

    let active = true
    const observer = new IntersectionObserver(([observed]) => {
      if (!observed.isIntersecting) return
      observer.disconnect()

      const entry = getIcon(src, fallback)
      if (entry.image === undefined) setStatus("loading")
      void entry.ready.then((icon) => {
        if (!active) return
        const context = surface.getContext("2d")
        if (icon && context) {
          context.drawImage(icon, 0, 0)
          setStatus("loaded")
        } else {
          setStatus("missing")
        }
      })
    }, { rootMargin: "200px" })
    observer.observe(target)
    return () => {
      active = false
      observer.disconnect()
    }
  }, [src, fallback])

  return (
    <span ref={badge} className="monogram relative" data-tone={tone} data-icon-state={status} aria-hidden="true">
      {(status === "idle" || status === "missing") && initials}
      {status === "loading" && (
        <span className="size-3.5 animate-spin rounded-full border-2 border-current/25 border-t-current motion-reduce:animate-none" />
      )}
      {(src || fallback) && (
        <canvas
          ref={canvas}
          width={iconPixels}
          height={iconPixels}
          className="absolute inset-0 m-auto size-5"
          hidden={status !== "loaded"}
        />
      )}
    </span>
  )
}
