'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { PostTag } from '@/app/blog/utils'

export type WritingEntry = {
  slug: string
  title: string
  summary: string
  publishedAt: string
  /** Already formatted on the server, e.g. "Dec 5, 2026". */
  date: string
  tags: PostTag[]
  image?: string
}

const TAG_LABELS: Record<PostTag, string> = {
  personal: 'Personal',
  technical: 'Technical',
}

/** Posts newest first, grouped by year, each with an optional cover and a tag filter. */
export function WritingList({ posts }: { posts: WritingEntry[] }) {
  const [tag, setTag] = useState<PostTag | null>(null)

  const tags = (Object.keys(TAG_LABELS) as PostTag[]).filter((t) =>
    posts.some((post) => post.tags.includes(t)),
  )
  const shown = tag ? posts.filter((post) => post.tags.includes(tag)) : posts

  const byYear = new Map<string, WritingEntry[]>()
  for (const post of shown) {
    const year = post.publishedAt.slice(0, 4)
    const group = byYear.get(year)
    if (group) group.push(post)
    else byYear.set(year, [post])
  }

  return (
    <div className="flex flex-col gap-6">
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

      <div className="flex flex-col gap-10">
        {[...byYear.entries()].map(([year, yearPosts]) => (
          <section key={year} aria-labelledby={`year-${year}`}>
            <h2 id={`year-${year}`} className="section-title">
              {year}
            </h2>
            <ul className="mt-3 divide-y divide-line border-b border-line">
              {yearPosts.map((post) => (
                <li key={post.slug}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className={`group items-center py-6 hover:text-inherit ${
                      post.image
                        ? 'grid grid-cols-[minmax(0,1fr)_104px] gap-5 sm:grid-cols-[minmax(0,1fr)_176px] sm:gap-8'
                        : 'block'
                    }`}
                  >
                    <span className="min-w-0">
                      <time dateTime={post.publishedAt} className="label block">
                        {post.date}
                      </time>
                      <span className="mt-1.5 block text-[18px] leading-snug font-semibold tracking-[-0.01em] text-ink transition-colors group-hover:text-muted sm:text-[19px]">
                        {post.title}
                      </span>
                      {post.summary && (
                        <span className="mt-1.5 line-clamp-2 block text-[14px] leading-relaxed text-muted">
                          {post.summary}
                        </span>
                      )}
                    </span>
                    {post.image && (
                      <span className="block aspect-[600/315] overflow-hidden rounded-[3px] ring-1 ring-line">
                        {/* Plain img so local and remote cover images work without extra config. */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={post.image}
                          alt=""
                          loading="lazy"
                          className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        />
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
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
