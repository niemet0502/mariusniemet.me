import Link from 'next/link'
import { formatMediumDate } from '@/app/blog/utils'
import { SHOW_WRITING_PAGE } from '@/app/config'
import { ThemeToggle } from '@/app/components/theme-toggle'
import { listPosts } from '@/lib/studio/posts'
import type { StudioPostSummary } from '@/lib/studio/types'
import { NewPostForm } from './components/new-post-form'

function timeAgo(ms: number) {
  const minutes = Math.round((Date.now() - ms) / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} h ago`
  const days = Math.round(hours / 24)
  return days === 1 ? 'yesterday' : `${days} days ago`
}

export default function StudioHome() {
  const posts = listPosts()
  const drafts = posts.filter((post) => post.draft)
  const published = posts.filter((post) => !post.draft)

  return (
    <div className="mx-auto w-full max-w-[760px] px-5 pt-14 pb-20">
      <header className="flex items-center justify-between gap-4 text-[14px]">
        <div className="flex items-center gap-3">
          <span className="font-bold tracking-[-0.01em]">Studio</span>
          <span className="label">Local · content/posts</span>
        </div>
        <div className="flex items-center gap-5">
          <Link href="/studio/commonplace" className="text-muted hover:text-ink">
            Commonplace
          </Link>
          <Link href={SHOW_WRITING_PAGE ? '/blog' : '/'} className="text-muted hover:text-ink">
            View site ↗
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <div className="mt-12">
        <NewPostForm />
      </div>

      <Section title="Drafts" posts={drafts} empty="No drafts. Start one above." />
      <Section title="Published" posts={published} empty="Nothing published yet." />
    </div>
  )
}

function Section({
  title,
  posts,
  empty,
}: {
  title: string
  posts: StudioPostSummary[]
  empty: string
}) {
  return (
    <section className="mt-14">
      <h2 className="label mb-3">
        {title} · {posts.length}
      </h2>
      {posts.length === 0 ? (
        <p className="text-[14px] text-muted">{empty}</p>
      ) : (
        <ul className="border-t border-line">
          {posts.map((post) => (
            <li key={post.slug} className="border-b border-line">
              <Link
                href={`/studio/${post.slug}`}
                className="flex items-baseline justify-between gap-6 py-3 hover:text-ink"
              >
                <span className="min-w-0">
                  <span className="block truncate text-[15px] text-ink">{post.title}</span>
                  <span className="mt-0.5 block truncate font-mono text-[11px] text-label">
                    {post.slug}.mdx
                    {post.draft && post.shared && ' · shared by link'}
                  </span>
                </span>
                <span className="shrink-0 text-right text-[12px] text-muted">
                  {post.draft ? `Edited ${timeAgo(post.updatedAt)}` : formatMediumDate(post.publishedAt)}
                  <span className="block text-label">{post.words.toLocaleString()} words</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
