import type { StudioMeta } from './types'

// Pre-publish checks. Plain code, run in the browser as you type.

export type Check = {
  level: 'error' | 'warning'
  message: string
  /** 1-based line in the body, when the problem has a place. */
  line?: number
}

/** Share previews cut descriptions off around here. */
export const SUMMARY_LIMIT = 160

export const IMAGE_ALT_PLACEHOLDER = 'Describe the image'

export function runChecks(meta: StudioMeta, body: string, knownSlugs: string[]): Check[] {
  const checks: Check[] = []

  if (!meta.title.trim() || meta.title.trim() === 'Untitled') {
    checks.push({ level: 'error', message: 'The post needs a title.' })
  }
  if (!meta.summary.trim()) {
    checks.push({ level: 'warning', message: 'Add a summary. It shows in lists, RSS and share previews.' })
  } else if (meta.summary.trim().length > SUMMARY_LIMIT) {
    checks.push({
      level: 'warning',
      message: `The summary is ${meta.summary.trim().length} characters. Previews cut it at about ${SUMMARY_LIMIT}.`,
    })
  }
  if (meta.tags.length === 0) {
    checks.push({ level: 'warning', message: 'Pick at least one tag.' })
  }
  if (!body.trim()) {
    checks.push({ level: 'error', message: 'The post is empty.' })
    return checks
  }

  const known = new Set(knownSlugs)
  let inFence = false
  let fenceLine = 0
  let lastHeading = 1

  body.split('\n').forEach((text, i) => {
    const line = i + 1

    if (/^\s*(```|~~~)/.test(text)) {
      inFence = !inFence
      fenceLine = line
      return
    }
    if (inFence) return

    const heading = text.match(/^(#{1,6})\s+\S/)
    if (heading) {
      // `#` renders as h2 on the site (the title is the h1).
      const level = Math.max(2, heading[1].length)
      if (level > lastHeading + 1) {
        checks.push({
          level: 'warning',
          message: `Heading jumps from h${lastHeading} to h${level}.`,
          line,
        })
      }
      lastHeading = level
    }

    for (const match of text.matchAll(/!\[([^\]]*)\]\(([^)\s]*)/g)) {
      const alt = match[1].trim()
      if (!alt || alt === IMAGE_ALT_PLACEHOLDER) {
        checks.push({ level: 'warning', message: 'An image has no alt text.', line })
      }
      if (!match[2]) checks.push({ level: 'error', message: 'An image has no source.', line })
    }

    for (const match of text.matchAll(/\]\(\/blog\/([^)#?\s]+)/g)) {
      const slug = match[1].replace(/\/$/, '')
      if (!known.has(slug)) {
        checks.push({ level: 'error', message: `Link to /blog/${slug}, which doesn't exist.`, line })
      }
    }

    if (/(?<!!)\[[^\]]*\]\(\s*\)/.test(text)) {
      checks.push({ level: 'error', message: 'A link has no address.', line })
    }
  })

  if (inFence) {
    checks.push({ level: 'error', message: 'A code block is never closed.', line: fenceLine })
  }

  return checks
}

export function countWords(text: string) {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`~\-[\]()!]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length
}

export function readingMinutes(words: number) {
  return Math.max(1, Math.round(words / 230))
}
