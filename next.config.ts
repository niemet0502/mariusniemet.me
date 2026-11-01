import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Self-contained server in .next/standalone for the Docker image. Opt-in, because
  // `next start` doesn't work with it.
  output: process.env.STANDALONE_BUILD === '1' ? 'standalone' : undefined,
  // Pin the project root (a stray lockfile higher up would otherwise confuse it).
  turbopack: { root: __dirname },
}

export default nextConfig
