'use client'

import { usePathname, useRouter } from 'next/navigation'

export type TagFilter = 'all' | 'life' | 'work' | 'relationships'
export type OriginFilter = 'all' | 'read' | 'written'

const TAGS: { value: TagFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'life', label: 'Life' },
  { value: 'work', label: 'Work' },
  { value: 'relationships', label: 'Relationships' },
]

const ORIGINS: { value: OriginFilter; label: string }[] = [
  { value: 'all', label: 'Everything' },
  { value: 'read', label: 'Read' },
  { value: 'written', label: 'Written by me' },
]

export function CommonplaceFilters({
  tag,
  from,
  counts,
}: {
  tag: TagFilter
  from: OriginFilter
  counts: Record<TagFilter, number>
}) {
  const router = useRouter()
  const pathname = usePathname()

  function select(nextTag: TagFilter, nextFrom: OriginFilter) {
    const params = new URLSearchParams()
    if (nextTag !== 'all') params.set('tag', nextTag)
    if (nextFrom !== 'all') params.set('from', nextFrom)
    const query = params.toString()
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }

  return (
    <>
      <div role="group" aria-label="Filter by theme" className="flex flex-wrap gap-2">
        {TAGS.map(({ value, label }) => {
          const selected = tag === value
          return (
            <button
              key={value}
              type="button"
              aria-pressed={selected}
              onClick={() => select(value, from)}
              className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-[13px] transition-colors ${
                selected
                  ? 'border-ink bg-ink text-page'
                  : 'border-[#e2e2e2] bg-page text-ink hover:bg-[#f5f5f5]'
              }`}
            >
              {label}
              <span
                className={`label ${selected ? 'text-[#cfcfcf]' : ''}`}
              >
                {counts[value]}
              </span>
            </button>
          )
        })}
      </div>

      <div
        role="group"
        aria-label="Filter by origin"
        className="flex flex-wrap items-center gap-x-5"
      >
        {ORIGINS.map(({ value, label }) => {
          const selected = from === value
          return (
            <button
              key={value}
              type="button"
              aria-pressed={selected}
              onClick={() => select(tag, value)}
              className={`inline-flex min-h-11 cursor-pointer items-center text-[13px] transition-colors ${
                selected
                  ? 'text-ink underline underline-offset-[6px]'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          )
        })}
      </div>
    </>
  )
}
