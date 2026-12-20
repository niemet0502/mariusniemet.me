import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'

export type PostTag = 'technical' | 'personal'

export type PostMetadata = {
  title: string
  summary: string
  publishedAt: string
  image?: string
  tags: PostTag[]
  draft: boolean
}

export type Post = {
  slug: string
  metadata: PostMetadata
  content: string
}

const POSTS_DIR = path.join(process.cwd(), 'content', 'posts')

// Drafts are visible in `next dev` and hidden from production builds.
export const SHOW_DRAFTS = process.env.NODE_ENV !== 'production'

function toDateString(value: unknown): string {
  // YAML parses unquoted dates (2026-10-31) into Date objects.
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  return String(value ?? '')
}

function readPost(file: string): Post {
  const slug = path.basename(file, path.extname(file))
  const { data, content } = matter(fs.readFileSync(path.join(POSTS_DIR, file), 'utf-8'))

  if (!data.title || !data.publishedAt) {
    throw new Error(`content/posts/${file}: "title" and "publishedAt" are required`)
  }

  const tags = ([] as unknown[]).concat(data.tags ?? []).map(String)
  for (const tag of tags) {
    if (tag !== 'technical' && tag !== 'personal') {
      throw new Error(`content/posts/${file}: unknown tag "${tag}" (use technical or personal)`)
    }
  }

  return {
    slug,
    content,
    metadata: {
      title: String(data.title),
      summary: String(data.summary ?? ''),
      publishedAt: toDateString(data.publishedAt),
      image: data.image ? String(data.image) : undefined,
      tags: tags as PostTag[],
      draft: data.draft === true,
    },
  }
}

function readAllPosts(): Post[] {
  if (!fs.existsSync(POSTS_DIR)) return []

  return fs
    .readdirSync(POSTS_DIR)
    .filter((file) => path.extname(file) === '.mdx')
    .map(readPost)
    .sort((a, b) => parseDate(b.metadata.publishedAt).getTime() - parseDate(a.metadata.publishedAt).getTime())
}

/** Published posts, newest first. Drafts are never listed (home, writing page, RSS, sitemap). */
export function getBlogPosts(): Post[] {
  return readAllPosts().filter((post) => !post.metadata.draft)
}

/** Posts that get a page: published ones, plus drafts in `next dev` (reachable by URL only). */
export function getViewablePosts(): Post[] {
  return readAllPosts().filter((post) => SHOW_DRAFTS || !post.metadata.draft)
}

export function getBlogPost(slug: string): Post | undefined {
  return getViewablePosts().find((post) => post.slug === slug)
}

export function parseDate(date: string): Date {
  // Treat bare dates as UTC midnight so they don't shift with the server's timezone.
  return new Date(date.includes('T') ? date : `${date}T00:00:00Z`)
}

/** "Oct 2026" */
export function formatMonth(date: string): string {
  return parseDate(date).toLocaleString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

/** "05 Oct, 26" */
export function formatShortDate(date: string): string {
  const d = parseDate(date)
  const day = String(d.getUTCDate()).padStart(2, '0')
  const month = d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' })
  const year = String(d.getUTCFullYear()).slice(-2)
  return `${day} ${month}, ${year}`
}

/** "Dec 5, 2026" */
export function formatMediumDate(date: string): string {
  return parseDate(date).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

/** "October 31, 2026" */
export function formatDate(date: string): string {
  return parseDate(date).toLocaleString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
