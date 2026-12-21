'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { PostTag } from '@/app/blog/utils'
import { PostCover } from './post-cover'

export type WritingEntry = {
  slug: string
  title: string
  summary: string
  publishedAt: string
  /** Already formatted on the server, e.g. "Dec 5, 2026". */
  date: string
  tags: PostTag[]
}

const TAG_LABELS: Record<PostTag, string> = {
  personal: 'Personal',
  technical: 'Technical',
}

/** Posts newest first, each with its cover, plus a tag filter when posts carry more than one tag. */
export function WritingList({ posts }: { posts: WritingEntry[] }) {
  const [tag, setTag] = useState<PostTag | null>(null)

  const tags = (Object.keys(TAG_LABELS) as PostTag[]).filter((t) =>
    posts.some((post) => post.tags.includes(t)),
  )
  const shown = tag ? posts.filter((post) => post.tags.includes(tag)) : posts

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

      <ul className="divide-y divide-line border-b border-line">
        {shown.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/blog/${post.slug}`}
              className="group grid grid-cols-[minmax(0,1fr)_104px] items-center gap-5 py-6 hover:text-inherit sm:grid-cols-[minmax(0,1fr)_176px] sm:gap-8"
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
              <span className="block overflow-hidden rounded-[3px] ring-1 ring-line">
                <PostCover
                  slug={post.slug}
                  compact
                  className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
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
