'use server'

import { redirect } from 'next/navigation'
import {
  assertStudioEnabled,
  createPost,
  newShareId,
  readPost,
  renamePost,
  today,
  writePost,
  type SaveResult,
} from '@/lib/studio/posts'
import type { StudioMeta, StudioPost } from '@/lib/studio/types'

export async function createPostAction(formData: FormData) {
  assertStudioEnabled()
  const slug = createPost(String(formData.get('title') ?? ''))
  redirect(`/studio/${slug}`)
}

export async function savePostAction(
  slug: string,
  meta: StudioMeta,
  body: string,
  expectedMtime: number | null
): Promise<SaveResult> {
  assertStudioEnabled()
  return writePost(slug, meta, body, expectedMtime)
}

/** Publishing sets today's date; unpublishing turns the post back into a draft. */
export async function setPublishedAction(
  slug: string,
  meta: StudioMeta,
  body: string,
  expectedMtime: number | null,
  published: boolean
): Promise<SaveResult> {
  assertStudioEnabled()
  const next: StudioMeta = published
    ? { ...meta, draft: false, publishedAt: meta.draft ? today() : meta.publishedAt }
    : { ...meta, draft: true }
  return writePost(slug, next, body, expectedMtime)
}

/** Creates a new secret share link (replacing any old one), or turns sharing off. */
export async function setShareAction(
  slug: string,
  meta: StudioMeta,
  body: string,
  expectedMtime: number | null,
  shared: boolean
): Promise<SaveResult> {
  assertStudioEnabled()
  return writePost(slug, { ...meta, shareId: shared ? newShareId() : '' }, body, expectedMtime)
}

export async function renamePostAction(from: string, to: string) {
  assertStudioEnabled()
  return renamePost(from, to)
}

export async function reloadPostAction(slug: string): Promise<StudioPost | null> {
  assertStudioEnabled()
  return readPost(slug) ?? null
}
