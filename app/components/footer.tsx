import { site } from '@/app/config'
import { CopyEmail } from './copy-email'

export function Footer() {
  return (
    <footer
      className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[13px] text-muted sm:justify-between"
    >
      <CopyEmail email={site.email} />
      <ul className="flex gap-5">
        {site.socials.map((social) => (
          <li key={social.label}>
            <a
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ink"
            >
              {social.label}
            </a>
          </li>
        ))}
      </ul>
    </footer>
  )
}
