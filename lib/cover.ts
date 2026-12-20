// Generated article covers: a dotted "wandering trail" that is unique to each
// post and always the same for it (seeded from the post's slug). Pure maths,
// no randomness at render time, so server and client draw the same picture.

export const COVER_WIDTH = 600
export const COVER_HEIGHT = 315

export type Dot = { x: number; y: number; r: number; opacity: number }

export type Cover = {
  /** Faint background grid, like a map or stars. */
  grid: { x: number; y: number }[]
  /** The trail, faint at the start and solid at the end. */
  trail: Dot[]
  /** Where the trail stops: drawn as a "you are here" marker. */
  end: { x: number; y: number }
}

function hash(text: string): number {
  let h = 2166136261
  for (const char of text) {
    h ^= char.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Small seeded random number generator (mulberry32). */
function seeded(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const round = (n: number) => Math.round(n * 10) / 10

export function makeCover(seed: string): Cover {
  const random = seeded(hash(seed.trim().toLowerCase()))
  const W = COVER_WIDTH
  const H = COVER_HEIGHT

  // A walk that drifts with momentum, loops once (the "lost" moment), and is
  // gently steered back towards the middle when it nears an edge.
  let x = 40 + random() * 40
  let y = 60 + random() * (H - 120)
  let angle = (random() - 0.5) * 0.8
  let turn = 0
  const steps = 150 + Math.floor(random() * 60)
  const loopAt = 40 + Math.floor(random() * 70)
  const loopLength = 18 + Math.floor(random() * 14)
  const loopDirection = random() < 0.5 ? -1 : 1

  const points: [number, number][] = [[x, y]]
  for (let i = 0; i < steps; i++) {
    turn += (random() - 0.5) * 0.09
    turn *= 0.9
    if (i > loopAt && i < loopAt + loopLength) turn = loopDirection * 0.36
    angle += turn

    const dx = W * 0.62 - x
    const dy = H / 2 - y
    const towardsCentre = Math.atan2(dy, dx)
    const diff = ((towardsCentre - angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI
    const nearEdge = x > W - 70 || y < 34 || y > H - 34
    angle += diff * (nearEdge ? 0.22 : Math.min(0.035, Math.hypot(dx, dy) / 9000))

    x += Math.cos(angle) * 3.4
    y += Math.sin(angle) * 3.4
    points.push([x, y])
  }

  const grid: Cover['grid'] = []
  for (let gx = 24; gx < W; gx += 24) {
    for (let gy = 24; gy < H; gy += 24) {
      if (random() < 0.5) grid.push({ x: gx, y: gy })
    }
  }

  const trail: Dot[] = []
  points.forEach(([px, py], i) => {
    if (i % 2) return
    const progress = i / points.length
    trail.push({
      x: round(px),
      y: round(py),
      r: round(0.9 + progress * 0.9),
      opacity: round(0.25 + progress * 0.75),
    })
  })

  const [ex, ey] = points[points.length - 1]
  return { grid, trail, end: { x: round(ex), y: round(ey) } }
}
