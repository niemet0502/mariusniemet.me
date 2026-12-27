// Data for the About page (app/about/page.tsx). The intro paragraphs live in
// content/about.mdx so they are easy to write and edit as prose.

export type AboutCollection = {
  title: string
  /** Local page the row links to. While it doesn't exist, the row shows SOON. */
  href: string
  description: string
  /** Decorative preview shown at the right of the row. */
  preview: 'records' | 'library'
  /** Shown before the item count when the page exists, e.g. "12 RECORDS". */
  count?: number
  unit?: string
}

export const collections: AboutCollection[] = [
  {
    title: 'Records',
    href: '/records',
    description: 'My vinyl collection, and the stories behind the ones I keep playing.',
    preview: 'records',
    unit: 'records',
  },
  {
    title: 'Library',
    href: '/library',
    description:
      "The books on my shelf: what I've read, what changed me, and what's next.",
    preview: 'library',
    unit: 'books',
  },
]

// TODO: Read these from the commonplace data once it exists.
// For now: the placeholder count and one passage to feature on the About page.
export const commonplace = {
  count: 7,
  featured:
    'The world is full of magic things, patiently waiting for our senses to grow sharper.',
}
