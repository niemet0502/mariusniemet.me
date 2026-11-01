import type { Metadata } from 'next'
import { SITE_URL, site } from '@/app/config'

/** Title, description, canonical URL and share card for a top-level page. */
export function pageMetadata(path: string, title: string, description: string): Metadata {
  const url = `${SITE_URL}${path}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', url, title, description, siteName: site.name },
    twitter: { card: 'summary_large_image', title, description },
  }
}
