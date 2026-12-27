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
