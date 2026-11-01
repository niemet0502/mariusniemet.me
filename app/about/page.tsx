import { PageHeader } from '@/app/components/page-header'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata(
  '/about',
  'About',
  'Not everyone who wanders is lost, but I might be.'
)

export default function AboutPage() {
  return (
    <section>
      <PageHeader title="About" />
      {/* Write your longer bio here: one <p> per paragraph. */}
      <div className="mt-8 flex flex-col gap-[14px] text-[15px] leading-[1.65] text-body">
        <p>
          Not everyone who wanders is lost, but I might be. I don't know exactly
          where I'm going right now, and I'm learning to be okay with that.
          While I figure it out, I'm going back to studying and writing down
          whatever I'm thinking about.
        </p>
      </div>
    </section>
  )
}
