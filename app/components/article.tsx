import Link from 'next/link'
import { CustomMDX } from '@/app/components/mdx'
import { PostCover } from '@/app/components/post-cover'
import { SHOW_DRAFTS, formatDate, getBlogPosts, type Post } from '@/app/blog/utils'

/**
 * The body of an article page: back link, cover, title, date and text. Used by
 * /blog/[slug] and by the secret share links at /s/[id].
 */
export function Article({
  post,
  back,
}: {
  post: Post
  back: { href: string; label: string }
}) {
  const { title, publishedAt, tags, draft } = post.metadata

  // Same numbering as the covers on the Writings page (oldest published is 1).
  // Drafts aren't numbered yet.
  const published = getBlogPosts()
  const index = published.findIndex((p) => p.slug === post.slug)
  const number = index === -1 ? undefined : published.length - index

  return (
    <>
      <div className="flex items-center justify-between text-[13px]">
        <Link href={back.href} className="text-muted hover:text-ink">
          ← {back.label}
        </Link>
        {/* Only in `next dev`: the studio doesn't exist in production. */}
        {SHOW_DRAFTS && (
          <Link href={`/studio/${post.slug}`} target="_top" className="text-muted hover:text-ink">
            Edit in studio
          </Link>
        )}
      </div>

      <div className="mx-auto mt-8 w-full max-w-[520px] overflow-hidden rounded-md ring-1 ring-line">
        <PostCover slug={post.slug} number={number} />
      </div>

      <header className="mt-10 mb-10">
        <h1 className="text-[24px] leading-tight font-medium tracking-[-0.01em] text-balance">
          {title}
        </h1>
        <p className="label mt-3 flex flex-wrap gap-x-2">
          <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>
          {tags.map((tag) => (
            <span key={tag}>· {tag}</span>
          ))}
          {draft && <span>· Draft</span>}
        </p>
      </header>

      <div className="prose">
        <CustomMDX source={post.content} />
      </div>
    </>
  )
}
