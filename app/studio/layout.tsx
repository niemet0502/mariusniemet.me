import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { STUDIO_ENABLED } from '@/lib/studio/posts'

// Read the files on every request, and 404 everything in production builds.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Studio',
  robots: { index: false, follow: false },
}

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  if (!STUDIO_ENABLED) notFound()
  return <div className="min-h-dvh bg-page text-ink">{children}</div>
}
