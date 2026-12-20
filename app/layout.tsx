import './global.css'
import type { Metadata } from 'next'
import { Geist_Mono, Inter } from 'next/font/google'
import { Header } from './components/header'
import { Footer } from './components/footer'
import { themeScript } from './components/theme'
import { SITE_URL, site } from './config'

// Variable Inter (all weights + optical sizing), same as rsms.me's InterVariable.
const inter = Inter({
  subsets: ['latin'],
  axes: ['opsz'],
  variable: '--font-inter',
})

const mono = Geist_Mono({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-mono-face',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: site.title,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  alternates: {
    canonical: '/',
    types: { 'application/rss+xml': `${SITE_URL}/rss` },
  },
  openGraph: {
    title: site.title,
    description: site.description,
    url: SITE_URL,
    siteName: site.name,
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: site.title,
    description: site.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
    },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="bg-page font-sans text-ink antialiased">
        <div className="mx-auto flex min-h-dvh w-full max-w-[700px] flex-col gap-16 px-5 pt-24 pb-16">
          <Header />
          <main className="flex flex-1 flex-col gap-16">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  )
}
