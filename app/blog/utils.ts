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
  /** Secret id for a share link at /s/<shareId>. See getSharedPost(). */
  shareId?: string
}

export type Post = {
  slug: string
  metadata: PostMetadata
  content: string
}

const POSTS_DIR = path.join(process.cwd(), 'content', 'posts')

// Drafts are visible in `next dev` and hidden from production builds.
export const SHOW_DRAFTS = process.env.NODE_ENV !== 'production'

const SHARE_ID = /^[a-z0-9]{10,32}$/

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

  const shareId = data.shareId ? String(data.shareId) : undefined
  if (shareId && !SHARE_ID.test(shareId)) {
    throw new Error(
      `content/posts/${file}: "shareId" must be 10 to 32 lowercase letters or digits (got "${shareId}")`
    )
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
      shareId,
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

/**
 * Posts with a secret share link (`shareId` in their frontmatter), drafts
 * included. They're served at /s/<shareId>, which isn't listed anywhere and
 * tells search engines not to index it. Remove the shareId to turn a link off.
 */
export function getSharedPosts(): Post[] {
  const posts = readAllPosts().filter((post) => post.metadata.shareId)
  const seen = new Map<string, string>()
  for (const post of posts) {
    const id = post.metadata.shareId!
    if (seen.has(id)) {
      throw new Error(`content/posts: ${seen.get(id)} and ${post.slug} have the same shareId`)
    }
    seen.set(id, post.slug)
  }
  return posts
}

export function getSharedPost(shareId: string): Post | undefined {
  return getSharedPosts().find((post) => post.metadata.shareId === shareId)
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
