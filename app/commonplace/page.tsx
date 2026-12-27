import type { Metadata } from 'next'
import {
  CommonplaceFilters,
  type OriginFilter,
  type TagFilter,
} from '@/app/components/commonplace-filters'
import { PassageBody } from '@/app/components/passage-body'
import { PassageText } from '@/app/components/passage-text'
import { pageMetadata } from '@/lib/metadata'
import { getPassages, type Passage } from '@/lib/commonplace'

const description =
  'A quiet collection of passages I’ve read or written that stayed with me — still unfinished, like me.'

const baseMetadata = pageMetadata('/commonplace', 'Commonplace', description)

export const metadata: Metadata = {
  ...baseMetadata,
  title: { absolute: 'Commonplace · Vincent' },
  openGraph: { ...baseMetadata.openGraph, title: 'Commonplace · Vincent' },
  twitter: { ...baseMetadata.twitter, title: 'Commonplace · Vincent' },
}

type Props = {
  searchParams: Promise<{
    tag?: string | string[]
    from?: string | string[]
  }>
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

function parseTag(value: string | string[] | undefined): TagFilter {
  const raw = first(value)
  return raw === 'life' || raw === 'work' || raw === 'relationships' ? raw : 'all'
}

function parseOrigin(value: string | string[] | undefined): OriginFilter {
  const raw = first(value)
  return raw === 'read' || raw === 'written' ? raw : 'all'
}

export default async function CommonplacePage({ searchParams }: Props) {
  const params = await searchParams
  const tag = parseTag(params.tag)
  const from = parseOrigin(params.from)

  const passages = getPassages()

  const byOrigin =
    from === 'all' ? passages : passages.filter((passage) => passage.kind === from)

  const counts: Record<TagFilter, number> = {
    all: byOrigin.length,
    life: byOrigin.filter((passage) => passage.tag === 'life').length,
    work: byOrigin.filter((passage) => passage.tag === 'work').length,
    relationships: byOrigin.filter((passage) => passage.tag === 'relationships').length,
  }

  const visible = tag === 'all' ? byOrigin : byOrigin.filter((passage) => passage.tag === tag)
  const countLabel = `${visible.length} ${visible.length === 1 ? 'PASSAGE' : 'PASSAGES'}`

  return (
    <>
      <section className="flex flex-col gap-5">
        <h1 className="text-[34px] leading-[1.2] font-bold tracking-[-0.025em] text-ink">
          Commonplace
        </h1>
        <p className="text-[15px] leading-[1.65] text-body">
          Words I've read, or written, that stayed with me. Some I found in books, some
          in conversations, some at 2am in my own notes. Together they're the closest
          thing I have to a philosophy of life still unfinished, like me.
        </p>
      </section>

      <section aria-labelledby="all-passages-heading" className="flex flex-col gap-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="all-passages-heading"
            className="text-[13px] font-medium tracking-[0.02em] text-muted"
          >
            All passages
          </h2>
          <span className="label">{countLabel}</span>
        </div>

        <CommonplaceFilters tag={tag} from={from} counts={counts} />

        {visible.length > 0 ? (
          <div className="border-t border-line">
            {visible.map((passage) => (
              <PassageArticle key={passage.slug} passage={passage} />
            ))}
          </div>
        ) : (
          <div className="border-t border-line py-12">
            <p className="text-center text-[14px] text-muted">
              Nothing here yet. Some lessons are still being lived.
            </p>
          </div>
        )}
      </section>
    </>
  )
}

function PassageArticle({ passage }: { passage: Passage }) {
  const number = String(passage.number).padStart(2, '0')
  const meta = `№ ${number} · ${passage.kind.toUpperCase()}${
    passage.long ? ` · ${passage.minutes} MIN READ` : ''
  }`

  return (
    <article
      id={`passage-${number}`}
      className="group flex flex-col gap-[14px] border-b border-line py-8"
    >
      <div className="flex items-baseline justify-between gap-4">
        <span className="label">{meta}</span>
        <span className="label shrink-0">{passage.tag.toUpperCase()}</span>
      </div>

      <PassageBody long={passage.long} minutes={passage.minutes}>
        <PassageText paragraphs={passage.paragraphs} />
      </PassageBody>

      <p className="text-[13px] text-muted transition-colors group-hover:text-ink">
        — {passage.source}
      </p>

      {passage.note && (
        <p className="text-[13px] leading-[1.6] text-body">
          <span className="font-medium text-ink">Why it stayed ·</span> {passage.note}
        </p>
      )}
    </article>
  )
}
