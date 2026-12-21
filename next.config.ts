import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Self-contained server in .next/standalone for the Docker image. Opt-in, because
  // `next start` doesn't work with it.
  output: process.env.STANDALONE_BUILD === '1' ? 'standalone' : undefined,
  // Pin the project root (a stray lockfile higher up would otherwise confuse it).
  turbopack: { root: __dirname },
  images: {
    remotePatterns: [
      // Spotify album covers (app/components/music.tsx).
      { protocol: 'https', hostname: 'i.scdn.co' },
      // Book covers and TV posters in the "Right now" section (content/now.ts).
      // Open Library covers redirect to archive.org.
      { protocol: 'https', hostname: 'covers.openlibrary.org' },
      { protocol: 'https', hostname: 'archive.org' },
      { protocol: 'https', hostname: '**.archive.org' },
      { protocol: 'https', hostname: 'image.tmdb.org' },
    ],
  },
  // Secret share links (app/s/[id]): never indexed or archived, and their address
  // isn't sent to sites the reader clicks through to. Not blocked in robots.ts on
  // purpose: crawlers have to fetch a page to see that it mustn't be indexed.
  async headers() {
    return [
      {
        source: '/s/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive, noimageindex' },
          { key: 'Referrer-Policy', value: 'no-referrer' },
        ],
      },
    ]
  },
}

export default nextConfig
