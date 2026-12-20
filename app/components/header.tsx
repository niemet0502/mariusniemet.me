'use client'

import { SHOW_ABOUT_PAGE, SHOW_PROJECTS_PAGE, SHOW_WRITING_PAGE, site } from '@/app/config'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ThemeToggle } from './theme-toggle'

const nav = [
  ...(SHOW_WRITING_PAGE ? [{ label: 'Writing', href: '/blog' }] : []),
  ...(SHOW_PROJECTS_PAGE ? [{ label: 'Projects', href: '/projects' }] : []),
  ...(SHOW_ABOUT_PAGE ? [{ label: 'About', href: '/about' }] : []),
  // { label: 'Contact', href: '/contact' },
]

export function Header() {
  const pathname = usePathname()

  return (
    <header className="flex items-center justify-between gap-4 text-[14px] sm:gap-6 sm:text-[15px]">
      <Link href="/" className="font-bold tracking-[-0.01em] whitespace-nowrap">
        {site.name}.
      </Link>
      <div className="flex items-center gap-4 sm:gap-6">
        <nav className="flex gap-4 sm:gap-6">
          {nav.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={active ? 'text-ink' : 'text-muted hover:text-ink'}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  )
}
