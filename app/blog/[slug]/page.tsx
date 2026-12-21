import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Article } from '@/app/components/article'
import { getBlogPost, getViewablePosts } from '@/app/blog/utils'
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

  const { title, summary, publishedAt } = post.metadata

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

      <Article
        post={post}
        back={{ href: SHOW_WRITING_PAGE ? '/blog' : '/', label: 'Back' }}
      />
    </article>
  )
}
