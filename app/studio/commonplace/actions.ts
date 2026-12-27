'use server'

import { redirect } from 'next/navigation'
import { createPassage, readPassage, writePassage } from '@/lib/studio/commonplace'
import type {
  PassageSaveResult,
  StudioPassage,
  StudioPassageMeta,
} from '@/lib/studio/commonplace-types'
import { assertStudioEnabled } from '@/lib/studio/posts'

export type CreatePassageState = { error: string }

export async function createPassageAction(
  _prev: CreatePassageState,
  formData: FormData,
): Promise<CreatePassageState> {
  assertStudioEnabled()
  const result = createPassage({
    kind: String(formData.get('kind') ?? 'read'),
    tag: String(formData.get('tag') ?? 'life'),
    source: String(formData.get('source') ?? ''),
    note: String(formData.get('note') ?? ''),
    featured: formData.get('featured') === 'on',
    body: String(formData.get('body') ?? ''),
  })
  if (!result.ok) return { error: result.error }
  redirect(`/studio/commonplace/${result.slug}`)
}

export async function savePassageAction(
  slug: string,
  meta: StudioPassageMeta,
  body: string,
  expectedMtime: number | null,
): Promise<PassageSaveResult> {
  assertStudioEnabled()
  return writePassage(slug, meta, body, expectedMtime)
}

export async function reloadPassageAction(slug: string): Promise<StudioPassage | null> {
  assertStudioEnabled()
  return readPassage(slug) ?? null
}
