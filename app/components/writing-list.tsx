'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { PostTag } from '@/app/blog/utils'

export type WritingEntry = {
  slug: string
  title: string
  summary: string
  publishedAt: string
  tags: PostTag[]
}

const TAG_LABELS: Record<PostTag, string> = {
  personal: 'Personal',
  technical: 'Technical',
}

/** Posts grouped by year, with a tag filter when posts carry more than one tag. */
export function WritingList({ posts }: { posts: WritingEntry[] }) {
  const [tag, setTag] = useState<PostTag | null>(null)

  const tags = (Object.keys(TAG_LABELS) as PostTag[]).filter((t) =>
    posts.some((post) => post.tags.includes(t)),
  )
  const shown = tag ? posts.filter((post) => post.tags.includes(tag)) : posts

  const years = new Map<string, WritingEntry[]>()
  for (const post of shown) {
    const year = post.publishedAt.slice(0, 4)
    years.set(year, [...(years.get(year) ?? []), post])
  }

  return (
    <div className="flex flex-col gap-10">
      {tags.length > 1 && (
        <div role="group" aria-label="Filter by topic" className="flex gap-2">
          <Filter active={tag === null} onClick={() => setTag(null)}>
            All
          </Filter>
          {tags.map((t) => (
            <Filter key={t} active={tag === t} onClick={() => setTag(t)}>
              {TAG_LABELS[t]}
            </Filter>
          ))}
        </div>
      )}

      {[...years].map(([year, entries]) => (
        <section key={year} aria-label={year}>
          <h2 className="label mb-2">{year}</h2>
          <ul className="divide-y divide-line">
            {entries.map((post) => (
              <li key={post.slug}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="group flex items-baseline justify-between gap-6 py-4 hover:text-inherit"
                >
                  <span className="min-w-0">
                    <span className="block text-[15px] text-ink transition-colors group-hover:text-muted">
                      {post.title}
                    </span>
                    {post.summary && (
                      <span className="mt-1 block text-[14px] leading-relaxed text-muted">
                        {post.summary}
                      </span>
                    )}
                  </span>
                  <time
                    dateTime={post.publishedAt}
                    className="shrink-0 text-[13px] text-muted tabular-nums"
                  >
                    {formatDay(post.publishedAt)}
                  </time>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function Filter({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-[13px] transition-colors ${
        active
          ? 'border-ink bg-ink text-page'
          : 'border-line text-muted hover:border-underline hover:text-ink'
      }`}
    >
      {children}
    </button>
  )
}

/** "Oct 31" (the year is the group heading). */
function formatDay(date: string): string {
  return new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}
