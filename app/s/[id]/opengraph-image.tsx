import { notFound } from 'next/navigation'
import { getSharedPost, getSharedPosts } from '@/app/blog/utils'
import { OG_SIZE, renderShareImage } from '@/lib/og'

export const alt = 'Writings'
export const size = OG_SIZE
export const contentType = 'image/png'

export function generateStaticParams() {
  return getSharedPosts().map((post) => ({ id: post.metadata.shareId! }))
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const post = getSharedPost(id)
  if (!post) notFound()

  return renderShareImage({
    label: 'Writings',
    title: post.metadata.title,
    image: post.metadata.image,
  })
}
