"use client"

import { Button } from "@teamofsilicons/silicon-ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useEffect, useId, useRef, useState, type ReactNode } from "react"

function scrollPosition(viewport: HTMLElement) {
  const end = viewport.scrollWidth - viewport.clientWidth
  if (end <= 1) return "fits"
  if (viewport.scrollLeft <= 1) return "start"
  if (viewport.scrollLeft >= end - 1) return "end"
  return "middle"
}

export function DirectoryTableScroll({ label, hint, children }: { label: string; hint: string; children: ReactNode }) {
  const id = useId()
  const hintId = id + "-hint"
  const viewportRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<ReturnType<typeof scrollPosition>>("start")

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return

    const observer = new ResizeObserver(() => setPosition(scrollPosition(viewport)))
    observer.observe(viewport)
    return () => observer.disconnect()
  }, [])

  function scrollColumns(direction: -1 | 1) {
    const viewport = viewportRef.current
    if (viewport) viewport.scrollBy({ left: direction * viewport.clientWidth * 0.65 })
  }

  return (
    <>
      <div className="directory-table-bar">
        <p id={hintId}>{hint}</p>
        <div className="directory-table-controls">
          <Button type="button" size="xs" variant="ghost" aria-label="Scroll to earlier columns" aria-controls={id}
            disabled={position === "start" || position === "fits"} onClick={() => scrollColumns(-1)}>
            <ChevronLeft aria-hidden="true" />
          </Button>
          <Button type="button" size="xs" variant="ghost" aria-label="Scroll to later columns" aria-controls={id}
            disabled={position === "end" || position === "fits"} onClick={() => scrollColumns(1)}>
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      </div>
      <div className="directory-table-scroll" id={id} ref={viewportRef} role="region" aria-label={label}
        aria-describedby={hintId} tabIndex={0} onScroll={(event) => setPosition(scrollPosition(event.currentTarget))}>
        <div className="directory-table">{children}</div>
      </div>
    </>
  )
}
