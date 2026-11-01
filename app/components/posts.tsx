import Link from 'next/link'
import { formatMonth, type Post } from '@/app/blog/utils'

export function PostList({ posts }: { posts: Post[] }) {
  return (
    <ul className="divide-y divide-line">
      {posts.map((post) => (
        <li key={post.slug}>
          <Link
            href={`/blog/${post.slug}`}
            className="group flex items-baseline justify-between gap-6 py-[14px]"
          >
            <span className="text-[15px]">{post.metadata.title}</span>
            <span className="flex shrink-0 items-baseline gap-2 text-[13px] text-muted">
              <time dateTime={post.metadata.publishedAt}>
                {formatMonth(post.metadata.publishedAt)}
              </time>
              <span
                aria-hidden
                className="inline-block transition-transform duration-200 group-hover:translate-x-[3px]"
              >
                →
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
