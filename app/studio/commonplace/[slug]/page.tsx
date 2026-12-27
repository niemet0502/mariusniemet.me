import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { readPassage } from '@/lib/studio/commonplace'
import { isValidSlug } from '@/lib/studio/types'
import { PassageEditor } from '../components/passage-editor'

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const passage = isValidSlug(slug) ? readPassage(slug) : undefined
  return { title: passage ? `Editing passage: ${passage.meta.source}` : 'Commonplace Studio' }
}

export default async function EditPassage({ params }: Props) {
  const { slug } = await params
  if (!isValidSlug(slug)) notFound()
  const passage = readPassage(slug)
  if (!passage) notFound()

  return <PassageEditor key={passage.slug} passage={passage} />
}
