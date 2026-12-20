import { notFound } from 'next/navigation'
import { CopyEmail } from '@/app/components/copy-email'
import { PageHeader } from '@/app/components/page-header'
import { SHOW_ABOUT_PAGE, site } from '@/app/config'
import { about } from '@/content/about'
import { pageMetadata } from '@/lib/metadata'

// Hidden pages get the "not found" title instead of "About".
export const metadata = SHOW_ABOUT_PAGE
  ? pageMetadata('/about', 'About', 'Not everyone who wanders is lost, but I might be.')
  : {}

export default function AboutPage() {
  if (!SHOW_ABOUT_PAGE) notFound()

  return (
    <div className="flex flex-col gap-14">
      <section>
        <PageHeader title="About" />
        <div className="mt-8 flex flex-col gap-[14px] text-[15px] leading-[1.65] text-body">
          {about.intro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      {about.now.length > 0 && (
        <Section title="Now">
          <ul className="flex flex-col gap-2 text-[15px] leading-[1.65] text-body">
            {about.now.map((item) => (
              <li key={item} className="flex gap-3">
                <span aria-hidden className="text-underline">
                  —
                </span>
                {item}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {about.experience.length > 0 && (
        <Section title="Experience">
          <ul className="divide-y divide-line border-y border-line text-[15px]">
            {about.experience.map((job) => (
              <li
                key={`${job.company}-${job.start}`}
                className="flex items-baseline justify-between gap-6 py-[14px]"
              >
                <span>
                  <span className="text-ink">{job.role}</span>
                  <span className="text-muted">
                    {' at '}
                    {job.url ? (
                      <a
                        href={job.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-underline underline-offset-[3px]"
                      >
                        {job.company}
                      </a>
                    ) : (
                      job.company
                    )}
                  </span>
                </span>
                <span className="shrink-0 text-[13px] text-muted tabular-nums">
                  {job.start} – {job.end ?? 'Now'}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Elsewhere">
        <ul className="divide-y divide-line border-y border-line text-[15px]">
          <li className="flex items-center justify-between gap-6 py-[14px]">
            <span className="text-muted">Email</span>
            <span className="text-ink">
              <CopyEmail email={site.email} />
            </span>
          </li>
          {site.socials.map((social) => (
            <li key={social.label}>
              <a
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-between gap-6 py-[14px]"
              >
                <span className="text-muted">{social.label}</span>
                <span className="flex items-center gap-2 text-ink group-hover:text-muted">
                  {social.url
                    .replace(/^https?:\/\/(www\.)?/, '')
                    .replace(/\/$/, '')}
                  <span aria-hidden>↗</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  )
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section aria-label={title}>
      <h2 className="label mb-4">{title}</h2>
      {children}
    </section>
  )
}
