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
}

export default nextConfig
