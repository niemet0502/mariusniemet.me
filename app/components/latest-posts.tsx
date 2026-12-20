import Link from 'next/link'
import { formatShortDate, type Post } from '@/app/blog/utils'

/** The most recent posts on the home page: title, dotted leader, date. */
export function LatestPosts({ posts, limit = 5 }: { posts: Post[]; limit?: number }) {
  if (posts.length === 0) return null

  return (
    <section aria-labelledby="writing-heading">
      <h2
        id="writing-heading"
        className="text-[12px] font-medium tracking-[0.2em] text-muted uppercase"
      >
        Writing
      </h2>
      <ul className="mt-5 flex flex-col gap-1">
        {posts.slice(0, limit).map((post) => (
          <li key={post.slug}>
            <Link
              href={`/blog/${post.slug}`}
              className="group flex items-baseline gap-3 py-1.5 hover:text-inherit"
            >
              <span className="min-w-0 truncate text-[15px] text-ink transition-colors group-hover:text-muted">
                {post.metadata.title}
              </span>
              <span
                aria-hidden
                className="min-w-6 flex-1 translate-y-[-4px] border-b border-dotted border-underline"
              />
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
      <div className="mt-8 flex justify-center">
        <Link
          href="/blog"
          className="group inline-flex items-center gap-2 rounded-full border border-line px-5 py-2 text-[14px] font-medium text-ink transition-colors hover:border-underline hover:text-ink"
        >
          View all
          <span
            aria-hidden
            className="transition-transform duration-200 group-hover:translate-x-[3px]"
          >
            →
          </span>
        </Link>
      </div>
    </section>
  )
}
