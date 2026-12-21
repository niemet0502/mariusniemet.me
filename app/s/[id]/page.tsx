import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { Article } from '@/app/components/article'
import { getSharedPost, getSharedPosts } from '@/app/blog/utils'
import { SITE_URL, site } from '@/app/config'

// Secret share links: /s/<shareId> shows a post, draft or not, to anyone who has
// the link. Nothing links here, it's not in the sitemap or RSS, and search
// engines are told not to index it (here and in next.config.ts headers).

type Props = { params: Promise<{ id: string }> }

// Only ids that exist are built; any other /s/... is a 404.
export const dynamicParams = false

export function generateStaticParams() {
  return getSharedPosts().map((post) => ({ id: post.metadata.shareId! }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const post = getSharedPost(id)
  if (!post) return {}

  const { title, summary: description } = post.metadata
  return {
    title,
    description,
    robots: {
      index: false,
      follow: false,
      nocache: true,
      googleBot: { index: false, follow: false, noimageindex: true },
    },
    // Links clicked inside the article don't pass this address on.
    referrer: 'no-referrer',
    // Link previews in messaging apps (the image is ./opengraph-image.tsx).
    openGraph: { type: 'article', url: `${SITE_URL}/s/${id}`, title, description, siteName: site.name },
    twitter: { card: 'summary_large_image', title, description },
  }
}

export default async function SharedPost({ params }: Props) {
  const { id } = await params
  const post = getSharedPost(id)
  if (!post) notFound()

  // Once published, old share links lead to the real article.
  if (!post.metadata.draft) redirect(`/blog/${post.slug}`)

  return (
    <article>
      <Article post={post} back={{ href: '/', label: 'Home' }} />
    </article>
  )
}
