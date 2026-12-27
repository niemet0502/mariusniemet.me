import type { PassageKind, PassageTag } from '@/lib/commonplace-shared'

// Shared by the commonplace studio's server code and client components.

export type StudioPassageMeta = {
  kind: PassageKind
  tag: PassageTag
  source: string
  /** Empty string when unset. */
  note: string
  featured: boolean
}

export type StudioPassage = {
  slug: string
  /** 1-based position in file order, matching the public page. */
  number: number
  meta: StudioPassageMeta
  body: string
  /** File mtime when read, used to detect edits made outside the studio. */
  mtime: number
}

export type StudioPassageSummary = {
  slug: string
  number: number
  meta: StudioPassageMeta
  characters: number
  minutes: number
  updatedAt: number
}

export type PassageSaveResult =
  | { ok: true; mtime: number; meta: StudioPassageMeta }
  | { ok: false; reason: 'conflict' | 'missing' | 'invalid'; message?: string }
