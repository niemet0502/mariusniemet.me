import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import {
  PASSAGE_KINDS,
  PASSAGE_TAGS,
  countPassage,
  splitPassageParagraphs,
  validatePassageData,
  type PassageKind,
  type PassageMeta,
  type PassageTag,
} from './commonplace-shared'

export { PASSAGE_KINDS, PASSAGE_TAGS, countPassage, splitPassageParagraphs, validatePassageData }
export type { PassageKind, PassageMeta, PassageTag }

export type Passage = PassageMeta & {
  slug: string
  number: number
  paragraphs: string[]
  characters: number
  minutes: number
  long: boolean
}

const PASSAGES_DIR = path.join(process.cwd(), 'content', 'commonplace')

function fail(file: string, message: string): never {
  throw new Error(`content/commonplace/${file}: ${message}`)
}

function parsePassage(file: string, raw: string, index: number): Passage {
  let parsed: matter.GrayMatterFile<string>
  try {
    parsed = matter(raw)
  } catch (error) {
    fail(file, `invalid frontmatter (${error instanceof Error ? error.message : String(error)})`)
  }

  let meta: PassageMeta
  try {
    meta = validatePassageData(parsed.data as Record<string, unknown>)
  } catch (error) {
    fail(file, error instanceof Error ? error.message : String(error))
  }

  const stats = countPassage(parsed.content)
  if (stats.paragraphs.length === 0) {
    fail(file, 'the passage body is empty')
  }

  return {
    slug: path.basename(file, path.extname(file)),
    number: index + 1,
    ...meta,
    paragraphs: stats.paragraphs,
    characters: stats.characters,
    minutes: stats.minutes,
    long: stats.long,
  }
}

/** All passages in file order, validated. Throws with a file-specific message on bad data. */
export function getPassages(): Passage[] {
  if (!fs.existsSync(PASSAGES_DIR)) return []

  return fs
    .readdirSync(PASSAGES_DIR)
    .filter((file) => path.extname(file) === '.md')
    .sort()
    .map((file, index) =>
      parsePassage(file, fs.readFileSync(path.join(PASSAGES_DIR, file), 'utf-8'), index),
    )
}

/** The passage marked `featured`, or the first one when none is marked. */
export function getFeaturedPassage(passages = getPassages()): Passage | undefined {
  return passages.find((passage) => passage.featured) ?? passages[0]
}
