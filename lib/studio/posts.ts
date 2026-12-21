import { randomBytes } from 'crypto'
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { countWords } from './checks'
import { isValidSlug, type StudioMeta, type StudioPost, type StudioPostSummary } from './types'

// The studio edits the same files the site reads (content/posts/*.mdx). It only
// runs under `next dev`: every entry point calls assertStudioEnabled() first.

export const STUDIO_ENABLED = process.env.NODE_ENV !== 'production'

export function assertStudioEnabled() {
  if (!STUDIO_ENABLED) throw new Error('The studio is only available in development.')
}

const POSTS_DIR = path.join(process.cwd(), 'content', 'posts')
const IMAGES_DIR = path.join(process.cwd(), 'public', 'images', 'posts')

// Frontmatter keys the studio manages, in the order they're written.
const KNOWN_KEYS = ['title', 'summary', 'publishedAt', 'image', 'tags', 'draft', 'shareId'] as const

function postPath(slug: string) {
  if (!isValidSlug(slug)) throw new Error(`Invalid slug "${slug}"`)
  return path.join(POSTS_DIR, `${slug}.mdx`)
}

/**
 * A new secret share id: 12 random letters and digits (about 60 bits), so the
 * link can't be guessed. Ambiguous characters (0, o, 1, l, i) are left out.
 */
export function newShareId() {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789'
  return Array.from(randomBytes(12), (byte) => alphabet[byte % alphabet.length]).join('')
}

export function today() {
  return new Date().toISOString().slice(0, 10)
}

function toDateString(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  return String(value ?? '')
}

function parse(raw: string): { meta: StudioMeta; extra: Record<string, unknown>; body: string } {
  const { data, content } = matter(raw)
  const extra: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(data)) {
    if (!(KNOWN_KEYS as readonly string[]).includes(key)) extra[key] = value
  }
  const tags = ([] as unknown[]).concat(data.tags ?? []).map(String)
  return {
    meta: {
      title: String(data.title ?? ''),
      summary: String(data.summary ?? ''),
      publishedAt: toDateString(data.publishedAt) || today(),
      image: data.image ? String(data.image) : '',
      tags: tags.filter((tag) => tag === 'technical' || tag === 'personal') as StudioMeta['tags'],
      draft: data.draft === true,
      shareId: data.shareId ? String(data.shareId) : '',
    },
    extra,
    body: content.replace(/^\s*\n/, ''),
  }
}

const quote = (value: string) => `'${value.replace(/'/g, "''")}'`

/** Writes frontmatter in the same style as the hand-written posts, so diffs stay small. */
function serialize(meta: StudioMeta, extra: Record<string, unknown>, body: string) {
  const lines = [
    `title: ${quote(meta.title.trim() || 'Untitled')}`,
    `summary: ${quote(meta.summary.trim())}`,
    `publishedAt: ${quote(meta.publishedAt || today())}`,
  ]
  if (meta.image.trim()) lines.push(`image: ${quote(meta.image.trim())}`)
  lines.push(`tags: [${meta.tags.join(', ')}]`)
  lines.push(`draft: ${meta.draft}`)
  if (meta.shareId) lines.push(`shareId: ${quote(meta.shareId)}`)
  // Keys the studio doesn't know about are kept. JSON is valid YAML.
  for (const [key, value] of Object.entries(extra)) {
    lines.push(`${key}: ${JSON.stringify(value instanceof Date ? toDateString(value) : value)}`)
  }
  return `---\n${lines.join('\n')}\n---\n\n${body.trim()}\n`
}

function mtimeOf(file: string) {
  return fs.statSync(file).mtimeMs
}

export function listPosts(): StudioPostSummary[] {
  if (!fs.existsSync(POSTS_DIR)) return []
  return fs
    .readdirSync(POSTS_DIR)
    .filter((file) => path.extname(file) === '.mdx')
    .map((file) => {
      const slug = path.basename(file, '.mdx')
      const full = path.join(POSTS_DIR, file)
      const { meta, body } = parse(fs.readFileSync(full, 'utf-8'))
      return {
        slug,
        title: meta.title,
        publishedAt: meta.publishedAt,
        draft: meta.draft,
        shared: Boolean(meta.shareId),
        words: countWords(body),
        updatedAt: mtimeOf(full),
      }
    })
    .sort((a, b) => b.updatedAt - a.updatedAt)
}

export function readPost(slug: string): StudioPost | undefined {
  const file = postPath(slug)
  if (!fs.existsSync(file)) return undefined
  const { meta, body } = parse(fs.readFileSync(file, 'utf-8'))
  return { slug, meta, body, mtime: mtimeOf(file) }
}

export type SaveResult =
  | { ok: true; mtime: number; meta: StudioMeta }
  | { ok: false; reason: 'conflict' | 'missing' }

/**
 * Overwrites a post. `expectedMtime` is the file's mtime when the editor last
 * loaded or saved it: if the file changed since (say, in VS Code), nothing is
 * written and the editor asks before overwriting.
 */
export function writePost(
  slug: string,
  meta: StudioMeta,
  body: string,
  expectedMtime: number | null
): SaveResult {
  const file = postPath(slug)
  if (!fs.existsSync(file)) return { ok: false, reason: 'missing' }
  if (expectedMtime !== null && Math.abs(mtimeOf(file) - expectedMtime) > 1) {
    return { ok: false, reason: 'conflict' }
  }
  const { extra } = parse(fs.readFileSync(file, 'utf-8'))
  const clean: StudioMeta = {
    ...meta,
    title: meta.title.trim() || 'Untitled',
    tags: meta.tags.filter((tag) => tag === 'technical' || tag === 'personal'),
  }
  fs.writeFileSync(file, serialize(clean, extra, body))
  return { ok: true, mtime: mtimeOf(file), meta: clean }
}

export function slugify(text: string) {
  return (
    text
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || 'untitled'
  )
}

function uniqueSlug(base: string) {
  let slug = base
  for (let n = 2; fs.existsSync(path.join(POSTS_DIR, `${slug}.mdx`)); n++) slug = `${base}-${n}`
  return slug
}

export function createPost(title: string) {
  fs.mkdirSync(POSTS_DIR, { recursive: true })
  const cleanTitle = title.trim() || 'Untitled'
  const slug = uniqueSlug(slugify(cleanTitle))
  const meta: StudioMeta = {
    title: cleanTitle,
    summary: '',
    publishedAt: today(),
    image: '',
    tags: [],
    draft: true,
    shareId: '',
  }
  fs.writeFileSync(postPath(slug), serialize(meta, {}, ''))
  return slug
}

/** Renames a draft's file (its URL). Published posts keep their slug so links don't break. */
export function renamePost(from: string, to: string): { ok: true; slug: string } | { ok: false; error: string } {
  const source = postPath(from)
  if (!fs.existsSync(source)) return { ok: false, error: 'This post no longer exists.' }
  if (!parse(fs.readFileSync(source, 'utf-8')).meta.draft) {
    return { ok: false, error: 'Published posts keep their URL.' }
  }
  const slug = slugify(to)
  if (slug === from) return { ok: true, slug }
  if (fs.existsSync(postPath(slug))) return { ok: false, error: `"${slug}" is already taken.` }
  fs.renameSync(source, postPath(slug))
  // Move the post's image folder along with it.
  const images = path.join(IMAGES_DIR, from)
  if (fs.existsSync(images) && !fs.existsSync(path.join(IMAGES_DIR, slug))) {
    fs.renameSync(images, path.join(IMAGES_DIR, slug))
    const file = postPath(slug)
    const raw = fs.readFileSync(file, 'utf-8')
    fs.writeFileSync(file, raw.split(`/images/posts/${from}/`).join(`/images/posts/${slug}/`))
  }
  return { ok: true, slug }
}

const IMAGE_TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/avif': 'avif',
}

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024

/** Saves an image to public/images/posts/<slug>/ and returns its public path. */
export function saveImage(slug: string, name: string, type: string, bytes: Buffer) {
  if (!isValidSlug(slug)) throw new Error(`Invalid slug "${slug}"`)
  const ext = IMAGE_TYPES[type]
  if (!ext) throw new Error('Use a PNG, JPEG, GIF, WebP or AVIF image.')
  if (bytes.length > MAX_IMAGE_BYTES) throw new Error('Images are limited to 10 MB.')

  const dir = path.join(IMAGES_DIR, slug)
  fs.mkdirSync(dir, { recursive: true })
  const base = slugify(path.basename(name, path.extname(name))).replace(/^untitled$/, 'image')
  let file = `${base}.${ext}`
  for (let n = 2; fs.existsSync(path.join(dir, file)); n++) file = `${base}-${n}.${ext}`
  fs.writeFileSync(path.join(dir, file), bytes)
  return `/images/posts/${slug}/${file}`
}
