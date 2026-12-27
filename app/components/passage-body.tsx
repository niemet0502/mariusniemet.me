'use client'

import { useState, type ReactNode } from 'react'

/** Collapses long passages behind a fade and lets the reader expand them in place. */
export function PassageBody({
  long,
  minutes,
  children,
}: {
  long: boolean
  minutes: number
  children: ReactNode
}) {
  const [expanded, setExpanded] = useState(false)

  if (!long) return <>{children}</>

  return (
    <div className="flex flex-col items-start gap-4">
      <div
        className={
          expanded
            ? 'relative w-full'
            : 'relative max-h-[210px] w-full overflow-hidden'
        }
      >
        {children}
        {!expanded && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-page to-transparent"
          />
        )}
      </div>
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((value) => !value)}
        className="inline-flex min-h-11 cursor-pointer items-center text-[13px] text-ink underline decoration-underline underline-offset-4 transition-colors hover:text-muted"
      >
        {expanded ? 'Show less' : `Continue reading · ${minutes} min`}
      </button>
    </div>
  )
}
