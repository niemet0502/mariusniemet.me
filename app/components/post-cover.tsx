import { COVER_HEIGHT, COVER_WIDTH, makeCover } from '@/lib/cover'

// Covers are always white dots on black, in light and dark mode alike.
const BACKGROUND = '#0a0a0a'
const INK = '#f5f5f5'

/**
 * A post's generated cover (see lib/cover.ts). `number` is shown as "NO. 01" in
 * the corner. `compact` is for thumbnails: it zooms in on the trail, drops the
 * background grid and draws thicker dots so the trail stays visible when small.
 */
export function PostCover({
  slug,
  number,
  compact = false,
  className = '',
}: {
  slug: string
  number?: number
  compact?: boolean
  className?: string
}) {
  const { grid, trail, end } = makeCover(slug)
  const scale = compact ? 2.2 : 1

  let viewBox = `0 0 ${COVER_WIDTH} ${COVER_HEIGHT}`
  if (compact) {
    // Fit the trail's bounds (plus a margin) at the cover's aspect ratio.
    const xs = trail.map((dot) => dot.x)
    const ys = trail.map((dot) => dot.y)
    const margin = 40
    const minX = Math.min(...xs) - margin
    const minY = Math.min(...ys) - margin
    const width = Math.max(...xs) + margin - minX
    const height = Math.max(...ys) + margin - minY
    const ratio = COVER_WIDTH / COVER_HEIGHT
    const w = Math.max(width, height * ratio)
    const h = w / ratio
    viewBox = `${minX - (w - width) / 2} ${minY - (h - height) / 2} ${w} ${h}`
  }

  return (
    <svg
      viewBox={viewBox}
      aria-hidden
      className={`block aspect-[600/315] h-auto w-full ${className}`}
      style={{ background: BACKGROUND }}
    >
      {!compact && (
        <g fill={INK} opacity={0.18}>
          {grid.map((dot) => (
            <circle key={`${dot.x}-${dot.y}`} cx={dot.x} cy={dot.y} r={0.8} />
          ))}
        </g>
      )}
      <g fill={INK}>
        {trail.map((dot, i) => (
          <circle
            key={i}
            cx={dot.x}
            cy={dot.y}
            r={dot.r * scale}
            opacity={dot.opacity}
          />
        ))}
        <circle cx={end.x} cy={end.y} r={3 * scale} />
      </g>
      <circle
        cx={end.x}
        cy={end.y}
        r={9 * scale}
        fill="none"
        stroke={INK}
        strokeWidth={scale}
      />
      {number !== undefined && !compact && (
        <text
          x={24}
          y={COVER_HEIGHT - 20}
          fill={INK}
          className="font-mono"
          fontSize={11}
          letterSpacing={1.2}
          opacity={0.55}
        >
          NO. {String(number).padStart(2, '0')}
        </text>
      )}
    </svg>
  )
}
