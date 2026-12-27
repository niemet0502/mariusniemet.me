import Link from 'next/link'
import { formatShortDate, type Post } from '@/app/blog/utils'
import { SHOW_WRITING_PAGE } from '@/app/config'

/** The most recent posts on the home page: title on the left, date on the right. */
export function LatestPosts({ posts, limit = 5 }: { posts: Post[]; limit?: number }) {
  if (posts.length === 0) return null

  return (
    <section aria-labelledby="writing-heading" className="border-t border-line pt-12">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="writing-heading" className="section-title">
          Writings
        </h2>
        {/* Links to the full list, unless that page is hidden (app/config.ts). */}
        {SHOW_WRITING_PAGE && (
          <Link
            href="/blog"
            className="group inline-flex items-center gap-1.5 text-[13px] text-muted transition-colors hover:text-ink"
          >
            View all
            <span
              aria-hidden
              className="transition-transform duration-200 group-hover:translate-x-[3px]"
            >
              →
            </span>
          </Link>
        )}
      </div>
      <ul className="mt-3">
        {posts.slice(0, limit).map((post) => (
          <li key={post.slug} className="border-b border-line">
            <Link
              href={`/blog/${post.slug}`}
              className="group flex items-baseline justify-between gap-6 py-4 hover:text-inherit"
            >
              <span className="min-w-0 truncate text-[15px] text-ink transition-colors group-hover:text-muted">
                {post.metadata.title}
              </span>
              <time
                dateTime={post.metadata.publishedAt}
                className="shrink-0 text-[14px] text-muted tabular-nums"
              >
                {formatShortDate(post.metadata.publishedAt)}
              </time>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
