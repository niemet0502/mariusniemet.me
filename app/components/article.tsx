import Link from 'next/link'
import { CustomMDX } from '@/app/components/mdx'
import { SHOW_DRAFTS, formatDate, type Post } from '@/app/blog/utils'

/**
 * The body of an article page: back link, optional cover, title, date and text.
 * Used by /blog/[slug] and by the secret share links at /s/[id].
 */
export function Article({
  post,
  back,
}: {
  post: Post
  back: { href: string; label: string }
}) {
  const { title, publishedAt, tags, draft, image } = post.metadata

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

      {image && (
        <div className="mx-auto mt-8 w-full max-w-[520px] overflow-hidden rounded-md ring-1 ring-line">
          {/* Plain img so local and remote cover images work without extra config. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="" className="block h-auto w-full" />
        </div>
      )}

      <header className="mt-10 mb-10">
        <p className="label flex flex-wrap gap-x-2">
          <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>
          {tags.map((tag) => (
            <span key={tag}>· {tag}</span>
          ))}
          {draft && <span>· Draft</span>}
        </p>
        <h1 className="mt-4 text-[clamp(30px,5.5vw,38px)] leading-[1.12] font-semibold tracking-[-0.02em] text-balance">
          {title}
        </h1>
      </header>

      <div className="prose">
        <CustomMDX source={post.content} />
      </div>
    </>
  )
}
