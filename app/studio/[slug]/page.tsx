import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { listPosts, readPost } from '@/lib/studio/posts'
import { isValidSlug } from '@/lib/studio/types'
import { Editor } from '../components/editor'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = isValidSlug(slug) ? readPost(slug) : undefined
  return { title: post ? `Editing: ${post.meta.title}` : 'Studio' }
}

export default async function EditPost({ params }: Props) {
  const { slug } = await params
  if (!isValidSlug(slug)) notFound()
  const post = readPost(slug)
  if (!post) notFound()

  const posts = listPosts().map(({ slug, title }) => ({ slug, title }))

  // Keyed by slug so a rename loads the editor fresh from the renamed file.
  return <Editor key={post.slug} post={post} posts={posts} />
}
