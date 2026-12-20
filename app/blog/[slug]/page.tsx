import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CustomMDX } from '@/app/components/mdx'
import { PostCover } from '@/app/components/post-cover'
import {
  SHOW_DRAFTS,
  formatDate,
  getBlogPost,
  getBlogPosts,
  getViewablePosts,
} from '@/app/blog/utils'
import { SHOW_WRITING_PAGE, SITE_URL, site } from '@/app/config'

type Props = { params: Promise<{ slug: string }> }

// Only pre-rendered slugs exist, so drafts 404 in production.
export const dynamicParams = false

export function generateStaticParams() {
  return getViewablePosts().map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = getBlogPost(slug)
  if (!post) return {}

  const { title, summary: description, publishedAt, tags } = post.metadata
  const url = `${SITE_URL}/blog/${post.slug}`

  // The share image comes from ./opengraph-image.tsx (and ./twitter-image.tsx).
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      title,
      description,
      siteName: site.name,
      publishedTime: publishedAt,
      authors: [site.name],
      tags,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  }
}

export default async function BlogPost({ params }: Props) {
  const { slug } = await params
  const post = getBlogPost(slug)
  if (!post) notFound()

  const { title, summary, publishedAt, tags, draft } = post.metadata

  // Same numbering as the covers on the Writing page (oldest published is 1).
  // Drafts aren't numbered yet.
  const published = getBlogPosts()
  const index = published.findIndex((p) => p.slug === post.slug)
  const number = index === -1 ? undefined : published.length - index

  return (
    <article>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: title,
            datePublished: publishedAt,
            dateModified: publishedAt,
            description: summary,
            image: `${SITE_URL}/blog/${post.slug}/opengraph-image`,
            url: `${SITE_URL}/blog/${post.slug}`,
            author: { '@type': 'Person', name: site.name, url: SITE_URL },
          }),
        }}
      />

      <div className="flex items-center justify-between text-[13px]">
        <Link href={SHOW_WRITING_PAGE ? '/blog' : '/'} className="text-muted hover:text-ink">
          ← Back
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
    </article>
  )
}
