import { notFound } from 'next/navigation'
import { getBlogPost, getViewablePosts } from '@/app/blog/utils'
import { OG_SIZE, renderShareImage } from '@/lib/og'

export const alt = 'Writings'
export const size = OG_SIZE
export const contentType = 'image/png'

export function generateStaticParams() {
  return getViewablePosts().map((post) => ({ slug: post.slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = getBlogPost(slug)
  if (!post) notFound()

  return renderShareImage({
    label: 'Writings',
    title: post.metadata.title,
    image: post.metadata.image,
  })
}
