'use client'

import { usePathname } from 'next/navigation'

/** The site's column, header and footer. The studio (/studio) uses the full window instead. */
export function SiteShell({
  header,
  footer,
  children,
}: {
  header: React.ReactNode
  footer: React.ReactNode
  children: React.ReactNode
}) {
  const pathname = usePathname()
  if (pathname === '/studio' || pathname.startsWith('/studio/')) return <>{children}</>

  const width = pathname === '/about' ? 'max-w-[560px]' : 'max-w-[700px]'

  return (
    <div className={`mx-auto flex min-h-dvh w-full ${width} flex-col gap-16 px-5 pt-24 pb-16`}>
      {header}
      <main className="flex flex-1 flex-col gap-16">{children}</main>
      {footer}
    </div>
  )
}
