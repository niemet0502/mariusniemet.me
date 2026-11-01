import { getBlogPosts } from './utils'
import { PostList } from '@/app/components/posts'
import { PageHeader } from '@/app/components/page-header'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata(
  '/blog',
  'Writing',
  'Notes on whatever I’m studying, building and thinking about.'
)

export default function WritingPage() {
  const posts = getBlogPosts()

  return (
    <section className="flex flex-col gap-10">
      <PageHeader title="Writing" />
      {posts.length > 0 ? (
        <PostList posts={posts} />
      ) : (
        <p className="text-[15px] text-muted">Nothing published yet.</p>
      )}
    </section>
  )
}
