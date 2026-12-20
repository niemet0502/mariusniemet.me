import { formatMediumDate, getBlogPosts } from './utils'
import { PageHeader } from '@/app/components/page-header'
import { WritingList } from '@/app/components/writing-list'
import { pageMetadata } from '@/lib/metadata'

const description = 'Notes on whatever I’m studying, building and thinking about.'

export const metadata = pageMetadata('/blog', 'Writing', description)

export default function WritingPage() {
  const posts = getBlogPosts()

  return (
    <section className="flex flex-col gap-8">
      <PageHeader title="Writing">
        <p>{description}</p>
      </PageHeader>
      {posts.length > 0 ? (
        <WritingList
          // Only what the list needs, not the post bodies.
          posts={posts.map(({ slug, metadata }) => ({
            slug,
            title: metadata.title,
            summary: metadata.summary,
            publishedAt: metadata.publishedAt,
            date: formatMediumDate(metadata.publishedAt),
            tags: metadata.tags,
          }))}
        />
      ) : (
        <p className="text-[15px] text-muted">Nothing published yet.</p>
      )}
    </section>
  )
}
