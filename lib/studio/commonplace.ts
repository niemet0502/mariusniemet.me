import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import {
  countPassage,
  validatePassageData,
  type PassageKind,
  type PassageTag,
} from '@/lib/commonplace-shared'
import { slugify } from './posts'
import { isValidSlug } from './types'
import type {
  PassageSaveResult,
  StudioPassage,
  StudioPassageMeta,
  StudioPassageSummary,
} from './commonplace-types'

// The commonplace studio edits content/commonplace/*.md, the same files the
// public page reads. It only runs under `next dev` via the studio layout/actions.

const PASSAGES_DIR = path.join(process.cwd(), 'content', 'commonplace')

function passagePath(slug: string) {
  if (!isValidSlug(slug)) throw new Error(`Invalid passage "${slug}"`)
  return path.join(PASSAGES_DIR, `${slug}.md`)
}

function listFiles() {
  if (!fs.existsSync(PASSAGES_DIR)) return []
  return fs
    .readdirSync(PASSAGES_DIR)
    .filter((file) => path.extname(file) === '.md')
    .sort()
}

function mtimeOf(file: string) {
  return fs.statSync(file).mtimeMs
}

function normalizeMeta(meta: StudioPassageMeta): StudioPassageMeta {
  const clean = validatePassageData({
    kind: meta.kind,
    tag: meta.tag,
    source: meta.source,
    note: meta.note,
    featured: meta.featured,
  })
  return {
    kind: clean.kind,
    tag: clean.tag,
    source: clean.source,
    note: clean.note ?? '',
    featured: clean.featured,
  }
}

function parseForStudio(file: string, raw: string): { meta: StudioPassageMeta; body: string } {
  let parsed: matter.GrayMatterFile<string>
  try {
    parsed = matter(raw)
  } catch (error) {
    throw new Error(
      `content/commonplace/${file}: invalid frontmatter (${error instanceof Error ? error.message : String(error)})`,
    )
  }

  let meta: StudioPassageMeta
  try {
    const clean = validatePassageData(parsed.data as Record<string, unknown>)
    meta = { ...clean, note: clean.note ?? '' }
  } catch (error) {
    throw new Error(
      `content/commonplace/${file}: ${error instanceof Error ? error.message : String(error)}`,
    )
  }

  return { meta, body: parsed.content.replace(/^\s*\n/, '').trim() }
}

function serializePassage(meta: StudioPassageMeta, body: string) {
  const lines = [
    '---',
    `kind: ${meta.kind}`,
    `tag: ${meta.tag}`,
    `source: ${JSON.stringify(meta.source)}`,
  ]
  if (meta.note.trim()) lines.push(`note: ${JSON.stringify(meta.note.trim())}`)
  lines.push(`featured: ${meta.featured}`, '---', '', body.trim(), '')
  return lines.join('\n')
}

export function listPassages(): StudioPassageSummary[] {
  return listFiles().map((file, index) => {
    const full = path.join(PASSAGES_DIR, file)
    const { meta, body } = parseForStudio(file, fs.readFileSync(full, 'utf-8'))
    const stats = countPassage(body)
    return {
      slug: path.basename(file, '.md'),
      number: index + 1,
      meta,
      characters: stats.characters,
      minutes: stats.minutes,
      updatedAt: mtimeOf(full),
    }
  })
}

export function readPassage(slug: string): StudioPassage | undefined {
  const file = passagePath(slug)
  if (!fs.existsSync(file)) return undefined
  const filename = path.basename(file)
  const number = listFiles().indexOf(filename) + 1
  const { meta, body } = parseForStudio(filename, fs.readFileSync(file, 'utf-8'))
  return { slug, number: Math.max(1, number), meta, body, mtime: mtimeOf(file) }
}

export function writePassage(
  slug: string,
  meta: StudioPassageMeta,
  body: string,
  expectedMtime: number | null,
): PassageSaveResult {
  const file = passagePath(slug)
  if (!fs.existsSync(file)) return { ok: false, reason: 'missing' }
  if (expectedMtime !== null && Math.abs(mtimeOf(file) - expectedMtime) > 1) {
    return { ok: false, reason: 'conflict' }
  }

  let clean: StudioPassageMeta
  try {
    clean = normalizeMeta(meta)
  } catch (error) {
    return {
      ok: false,
      reason: 'invalid',
      message: error instanceof Error ? error.message : String(error),
    }
  }

  if (!body.trim()) {
    return { ok: false, reason: 'invalid', message: 'The passage is empty.' }
  }

  fs.writeFileSync(file, serializePassage(clean, body))
  return { ok: true, mtime: mtimeOf(file), meta: clean }
}

export type CreatePassageInput = {
  kind: string
  tag: string
  source: string
  note?: string
  featured?: boolean
  body: string
}

export type CreatePassageResult =
  | { ok: true; slug: string }
  | { ok: false; error: string }

/** Validates a new passage and writes it as the next numbered .md file. */
export function createPassage(input: CreatePassageInput): CreatePassageResult {
  let meta: StudioPassageMeta
  try {
    meta = normalizeMeta({
      kind: input.kind as PassageKind,
      tag: input.tag as PassageTag,
      source: input.source,
      note: input.note ?? '',
      featured: Boolean(input.featured),
    })
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    }
  }

  if (!input.body.trim()) return { ok: false, error: 'The passage is empty.' }

  fs.mkdirSync(PASSAGES_DIR, { recursive: true })

  let lastNumber = 0
  for (const file of listFiles()) {
    const match = file.match(/^(\d+)/)
    if (match) lastNumber = Math.max(lastNumber, Number(match[1]))
  }

  const prefix = String(lastNumber + 1).padStart(3, '0')
  const base = slugify(meta.source) || 'passage'
  let slug = `${prefix}-${base}`
  for (let n = 2; fs.existsSync(path.join(PASSAGES_DIR, `${slug}.md`)); n++) {
    slug = `${prefix}-${base}-${n}`
  }

  fs.writeFileSync(path.join(PASSAGES_DIR, `${slug}.md`), serializePassage(meta, input.body))
  return { ok: true, slug }
}
