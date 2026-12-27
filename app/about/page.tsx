import fs from 'fs'
import path from 'path'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CustomMDX } from '@/app/components/mdx'
import { SHOW_ABOUT_PAGE, site } from '@/app/config'
import { collections, commonplace, type AboutCollection } from '@/content/about'
import { pageMetadata } from '@/lib/metadata'

const description =
  'About Vincent: where I come from, what I do, and the words and things I collect along the way.'

const baseMetadata = pageMetadata('/about', 'About', description)

export const metadata: Metadata = SHOW_ABOUT_PAGE
  ? {
      ...baseMetadata,
      title: { absolute: 'About · Vincent' },
      openGraph: { ...baseMetadata.openGraph, title: 'About · Vincent' },
      twitter: { ...baseMetadata.twitter, title: 'About · Vincent' },
    }
  : {}

function pageExists(href: string): boolean {
  const base = path.join(process.cwd(), 'app', href.replace(/^\//, ''), 'page')
  return ['.tsx', '.ts', '.jsx', '.js'].some((ext) => fs.existsSync(`${base}${ext}`))
}

export default function AboutPage() {
  if (!SHOW_ABOUT_PAGE) notFound()

  const intro = fs
    .readFileSync(path.join(process.cwd(), 'content', 'about.mdx'), 'utf-8')
    .trim()
  const hasPhoto = fs.existsSync(path.join(process.cwd(), 'public', 'about.jpg'))
  const passageLabel = commonplace.count === 1 ? 'PASSAGE' : 'PASSAGES'

  return (
    <>
      <section className="flex flex-col gap-7">
        <h1 className="text-[34px] leading-[1.2] font-bold tracking-[-0.025em] text-ink">
          About
        </h1>
        {hasPhoto && (
          <div className="relative aspect-[3/2] w-full overflow-hidden border border-[#e6e6e6] bg-line">
            <Image
              src="/about.jpg"
              alt={`Portrait of ${site.name}`}
              fill
              sizes="(min-width: 560px) 520px, calc(100vw - 40px)"
              className="object-cover"
              preload
            />
          </div>
        )}
        {intro && (
          <div className="flex flex-col gap-4 text-[15px] leading-[1.7] text-body [&_p]:m-0">
            <CustomMDX source={intro} />
          </div>
        )}
      </section>

      <section
        aria-labelledby="words-heading"
        className="flex flex-col gap-5 border-t border-b border-t-ink border-b-line py-9"
      >
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="words-heading"
            className="text-[13px] font-medium tracking-[0.02em] text-muted"
          >
            Words that shaped me
          </h2>
          <span className="label">
            {commonplace.count} {passageLabel}
          </span>
        </div>
        <p className="text-[15px] leading-[1.7] text-body">
          For a while now I've kept a quiet collection of words that stayed with me:
          passages from books, things friends said on the right day, and notes I
          wrote to myself when I needed them. Read together, they're the closest
          thing I have to a philosophy of life, on love, on work, and on getting
          lost and finding the way back.
        </p>
        <blockquote className="font-serif text-[17px] leading-[1.75] text-ink">
          {commonplace.featured}
        </blockquote>
        <Link
          href="/commonplace"
          className="group inline-flex min-h-11 w-fit items-center gap-1.5 text-[15px] font-medium text-ink underline decoration-underline underline-offset-4 hover:text-muted"
        >
          Open the commonplace
          <span
            aria-hidden
            className="transition-transform duration-200 group-hover:translate-x-[3px]"
          >
            →
          </span>
        </Link>
      </section>

      <section aria-labelledby="collect-heading" className="flex flex-col gap-3">
        <h2
          id="collect-heading"
          className="text-[13px] font-medium tracking-[0.02em] text-muted"
        >
          Things I collect
        </h2>
        <div>
          <p className="mb-2 text-[15px] leading-[1.7] text-body">
            I'm a collector at heart. Records, books, small objects I pick up along
            the way: I keep the things that mean something to me. Over time they've
            stopped being just things. They've become a part of me, a kind of map
            of where I've been and who I'm slowly becoming. If you're curious, have
            a look.
          </p>
          <ul className="border-t border-line">
            {collections.map((item) => (
              <CollectionRow key={item.title} item={item} />
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}

function CollectionRow({ item }: { item: AboutCollection }) {
  const exists = pageExists(item.href)
  const meta =
    exists && item.count !== undefined
      ? `${item.count} ${item.unit ?? ''}`.trim()
      : 'SOON'

  const body = (
    <>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium text-ink transition-colors group-hover:text-muted">
          {item.title}
        </span>
        <span className="mt-0.5 block text-[13px] leading-relaxed text-muted">
          {item.description}
        </span>
      </span>
      <Preview kind={item.preview} />
      <span className="label shrink-0">{meta}</span>
      <span
        aria-hidden
        className="shrink-0 text-[15px] text-ink transition-transform duration-200 group-hover:translate-x-[3px]"
      >
        →
      </span>
    </>
  )

  const className = 'group flex items-center gap-3 py-[18px] sm:gap-4'

  return (
    <li className="border-b border-line">
      {exists ? (
        <Link href={item.href} className={`${className} hover:text-inherit`}>
          {body}
        </Link>
      ) : (
        <div className={className}>{body}</div>
      )}
    </li>
  )
}

function Preview({ kind }: { kind: AboutCollection['preview'] }) {
  if (kind === 'records') {
    return (
      <span
        aria-hidden
        className="flex shrink-0 [&>*+*]:-ml-[14px] transition-transform duration-300 group-hover:-translate-y-0.5"
      >
        <span className="size-9 rounded-[2px] border border-white bg-[#e9e9e9] shadow-[0_2px_5px_rgba(0,0,0,0.12)]" />
        <span className="size-9 rounded-[2px] border border-white bg-[#dcdcdc] shadow-[0_2px_5px_rgba(0,0,0,0.12)]" />
        <span className="size-9 rounded-[2px] border border-white bg-[#cfcfcf] shadow-[0_2px_5px_rgba(0,0,0,0.12)]" />
      </span>
    )
  }

  return (
    <span
      aria-hidden
      className="flex shrink-0 items-end gap-[3px] transition-transform duration-300 group-hover:-translate-y-0.5"
    >
      <span className="h-[32px] w-[8px] bg-[#e9e9e9]" />
      <span className="h-[36px] w-[10px] bg-[#dcdcdc]" />
      <span className="h-[26px] w-[7px] bg-[#cfcfcf]" />
      <span className="h-[30px] w-[9px] bg-[#c4c4c4]" />
    </span>
  )
}
