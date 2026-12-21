// Shared by the studio's server code and its client components.

export type StudioTag = 'technical' | 'personal'

export const STUDIO_TAGS: StudioTag[] = ['technical', 'personal']

export type StudioMeta = {
  title: string
  summary: string
  /** YYYY-MM-DD */
  publishedAt: string
  /** Optional share image path; empty string when unset. */
  image: string
  tags: StudioTag[]
  draft: boolean
  /** Secret share link id (/s/<shareId>); empty string when not shared. */
  shareId: string
}

export type StudioPost = {
  slug: string
  meta: StudioMeta
  body: string
  /** File mtime when read, used to detect edits made outside the studio. */
  mtime: number
}

export type StudioPostSummary = {
  slug: string
  title: string
  publishedAt: string
  draft: boolean
  shared: boolean
  words: number
  updatedAt: number
}

export function isValidSlug(slug: string) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
}
