// Shared by the site loader, the studio and client components.

export const PASSAGE_KINDS = ['read', 'written'] as const
export type PassageKind = (typeof PASSAGE_KINDS)[number]

export const PASSAGE_TAGS = ['life', 'work', 'relationships'] as const
export type PassageTag = (typeof PASSAGE_TAGS)[number]

export type PassageMeta = {
  kind: PassageKind
  tag: PassageTag
  source: string
  note?: string
  featured: boolean
}

const KNOWN_FIELDS = new Set(['kind', 'tag', 'source', 'note', 'featured'])

/** Validates frontmatter values and returns the normalized fields. */
export function validatePassageData(data: Record<string, unknown>): PassageMeta {
  for (const key of Object.keys(data)) {
    if (!KNOWN_FIELDS.has(key)) {
      throw new Error(`unknown frontmatter field "${key}"`)
    }
  }

  const { kind, tag, source, note, featured } = data

  if (!PASSAGE_KINDS.includes(kind as PassageKind)) {
    throw new Error(
      `"kind" must be one of: ${PASSAGE_KINDS.join(', ')} (got ${JSON.stringify(kind)})`,
    )
  }

  if (!PASSAGE_TAGS.includes(tag as PassageTag)) {
    throw new Error(
      `"tag" must be one of: ${PASSAGE_TAGS.join(', ')} (got ${JSON.stringify(tag)})`,
    )
  }

  if (typeof source !== 'string' || source.trim() === '') {
    throw new Error('"source" is required and must be a non-empty string')
  }

  if (note !== undefined && typeof note !== 'string') {
    throw new Error('"note" must be a string')
  }

  if (featured !== undefined && typeof featured !== 'boolean') {
    throw new Error('"featured" must be true or false')
  }

  const trimmedNote = typeof note === 'string' ? note.trim() : undefined

  return {
    kind: kind as PassageKind,
    tag: tag as PassageTag,
    source: source.trim(),
    note: trimmedNote || undefined,
    featured: featured === true,
  }
}

/** Splits a passage body into paragraphs; blank lines separate paragraphs. */
export function splitPassageParagraphs(content: string): string[] {
  return content
    .trim()
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
}

export function countPassage(content: string) {
  const paragraphs = splitPassageParagraphs(content)
  const characters = paragraphs.join('\n\n').length
  const words = paragraphs.join(' ').split(/\s+/).filter(Boolean).length
  const minutes = Math.max(1, Math.ceil(words / 200))

  return {
    paragraphs,
    characters,
    words,
    minutes,
    long: characters > 600,
  }
}
