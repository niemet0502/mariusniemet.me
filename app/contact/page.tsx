import { CopyEmail } from '@/app/components/copy-email'
import { PageHeader } from '@/app/components/page-header'
import { site } from '@/app/config'
import { pageMetadata } from '@/lib/metadata'

export const metadata = pageMetadata(
  '/contact',
  'Contact',
  `Get in touch with ${site.name}.`
)

export default function ContactPage() {
  return (
    <section>
      <PageHeader title="Contact">
        <p>The easiest way to reach me is by email. Click to copy it.</p>
      </PageHeader>
      <ul className="mt-8 divide-y divide-line border-y border-line text-[15px]">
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
                {social.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                <span aria-hidden>↗</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
