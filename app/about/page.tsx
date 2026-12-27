import fs from 'fs'
import path from 'path'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CustomMDX } from '@/app/components/mdx'
import { SHOW_ABOUT_PAGE, site } from '@/app/config'
import { getPassages } from '@/lib/commonplace'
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

export default function AboutPage() {
  if (!SHOW_ABOUT_PAGE) notFound()

  const intro = fs
    .readFileSync(path.join(process.cwd(), 'content', 'about.mdx'), 'utf-8')
    .trim()
  const hasPhoto = fs.existsSync(path.join(process.cwd(), 'public', 'about.jpg'))
  const passages = getPassages()
  const passageLabel = passages.length === 1 ? 'PASSAGE' : 'PASSAGES'
  const x = site.socials.find((social) => social.label === 'X')
  const github = site.socials.find((social) => social.label === 'GitHub')
  const linkedin = site.socials.find((social) => social.label === 'LinkedIn')
  const handleFromUrl = (url: string) =>
    `@${url.replace(/\/$/, '').split('/').pop()}`
  const inlineLink =
    'text-ink underline decoration-underline underline-offset-[3px] hover:text-muted'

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

      {(x || github || linkedin) && (
        <section aria-labelledby="platforms-heading" className="flex flex-col gap-6">
          <h2
            id="platforms-heading"
            className="text-[15px] leading-[1.7] text-ink"
          >
            I'm also on other platforms:
          </h2>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-[15px] leading-[1.7] text-body">
            {x && (
              <li>
                For random bits, follow me on X:{' '}
                <a
                  href={x.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={inlineLink}
                >
                  {handleFromUrl(x.url)}
                </a>
                .
              </li>
            )}
            {github && (
              <li>
                For my open source and programming work, visit my GitHub profile:{' '}
                <a
                  href={github.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={inlineLink}
                >
                  {handleFromUrl(github.url)}
                </a>
                .
              </li>
            )}
            {linkedin && (
              <li>
                For more info about my professional career, visit my{' '}
                <a
                  href={linkedin.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={inlineLink}
                >
                  LinkedIn profile
                </a>
                .
              </li>
            )}
          </ul>
        </section>
      )}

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
            {passages.length} {passageLabel}
          </span>
        </div>
        <p className="text-[15px] leading-[1.7] text-body">
          For a while now I've kept a quiet collection of words that stayed with me:
          passages from books, things friends said on the right day, and notes I
          wrote to myself when I needed them. Read together, they're the closest
          thing I have to a philosophy of life, on love, on work, and on getting
          lost and finding the way back.
        </p>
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
    </>
  )
}
