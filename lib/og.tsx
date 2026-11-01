import { readFile } from 'fs/promises'
import path from 'path'
import { ImageResponse } from 'next/og'
import { SITE_HOST } from '@/app/config'

export const OG_SIZE = { width: 1200, height: 630 }

// Satori (behind ImageResponse) can't use next/font, so Inter is read from disk.
// It supports .ttf/.otf/.woff, not .woff2.
async function loadFonts() {
  const dir = path.join(process.cwd(), 'assets', 'fonts')
  const [regular, medium] = await Promise.all([
    readFile(path.join(dir, 'inter-latin-400-normal.woff')),
    readFile(path.join(dir, 'inter-latin-500-normal.woff')),
  ])
  return [
    { name: 'Inter', data: regular, weight: 400 as const, style: 'normal' as const },
    { name: 'Inter', data: medium, weight: 500 as const, style: 'normal' as const },
  ]
}

const MIME: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
}

/**
 * Turns a cover path into something Satori can draw. Full http(s) URLs are used
 * as-is. Paths in /public are inlined as data URIs, because images are generated
 * at build time, before the site (and the new cover) is live at SITE_URL.
 */
async function resolveCover(image: string): Promise<string> {
  if (/^https?:\/\//.test(image)) return image

  const ext = path.extname(image).toLowerCase()
  const mime = MIME[ext]
  if (!mime) {
    throw new Error(`Cover "${image}": share images support .png and .jpg covers only`)
  }
  const file = await readFile(path.join(process.cwd(), 'public', image))
  return `data:${mime};base64,${file.toString('base64')}`
}

function titleSize(title: string, hasCover: boolean) {
  const length = title.length * (hasCover ? 1.6 : 1)
  if (length <= 48) return 64
  if (length <= 96) return 54
  return 44
}

export async function renderShareImage({
  label,
  title,
  description,
  image,
}: {
  label?: string
  title: string
  description?: string
  image?: string
}) {
  const [fonts, cover] = await Promise.all([
    loadFonts(),
    image ? resolveCover(image) : Promise.resolve(undefined),
  ])

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          width: '100%',
          height: '100%',
          background: '#ffffff',
          fontFamily: 'Inter',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            width: cover ? '50%' : '100%',
            height: '100%',
            padding: '64px 64px 56px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {label && (
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 500,
                  color: '#767676',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  marginBottom: 32,
                }}
              >
                {label}
              </div>
            )}
            <div
              style={{
                fontSize: titleSize(title, Boolean(cover)),
                fontWeight: 500,
                color: '#111111',
                lineHeight: 1.12,
                letterSpacing: '-0.02em',
                maxWidth: cover ? 472 : 980,
              }}
            >
              {title}
            </div>
            {description && (
              <div
                style={{
                  marginTop: 28,
                  fontSize: 28,
                  color: '#6b6b6b',
                  lineHeight: 1.4,
                  maxWidth: 900,
                }}
              >
                {description}
              </div>
            )}
          </div>
          <div style={{ fontSize: 22, color: '#6b6b6b' }}>{SITE_HOST}</div>
        </div>
        {cover && (
          <img
            src={cover}
            width={OG_SIZE.width / 2}
            height={OG_SIZE.height}
            style={{ width: '50%', height: '100%', objectFit: 'cover' }}
          />
        )}
      </div>
    ),
    { ...OG_SIZE, fonts }
  )
}
