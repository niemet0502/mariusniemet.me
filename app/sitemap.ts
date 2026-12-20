import type { MetadataRoute } from 'next'
import { getBlogPosts } from '@/app/blog/utils'
import { SITE_URL } from '@/app/config'

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getBlogPosts()

  return [
    { url: SITE_URL, lastModified: posts[0]?.metadata.publishedAt },
    { url: `${SITE_URL}/blog`, lastModified: posts[0]?.metadata.publishedAt },
    { url: `${SITE_URL}/projects` },
    { url: `${SITE_URL}/about` },
    { url: `${SITE_URL}/contact` },
    ...posts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: post.metadata.publishedAt,
    })),
  ]
}
