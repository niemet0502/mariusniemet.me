import { placeholderTracks } from '@/content/music'

export type Track = {
  title: string
  artist: string
  /** Square album cover: a path in /public or a full https URL. */
  cover: string
  /** Link to the track (e.g. its Spotify URL). */
  url?: string
  /** ISO timestamp of when it was played. */
  playedAt: string
}

export const TRACK_COUNT = 5
/** Seconds Next.js caches Spotify's answer before asking again. */
const REVALIDATE = 300

/**
 * The most recently played tracks, from Spotify's "recently played" API. Runs on
 * the server only. Falls back to the placeholders in content/music.ts when the
 * Spotify credentials are not set (see .env.example) or the request fails.
 */
export async function getRecentTracks(): Promise<Track[]> {
  try {
    const tracks = await getSpotifyTracks()
    if (tracks && tracks.length > 0) return tracks
  } catch (error) {
    console.error('[music] Spotify request failed, showing placeholders:', error)
  }
  return getPlaceholderTracks()
}

function getPlaceholderTracks(): Track[] {
  const now = Date.now()
  return placeholderTracks.map(({ minutesAgo, ...track }) => ({
    ...track,
    playedAt: new Date(now - minutesAgo * 60_000).toISOString(),
  }))
}

type SpotifyRecentlyPlayed = {
  items: {
    played_at: string
    track: {
      id: string
      name: string
      artists: { name: string }[]
      album: { images: { url: string; width: number | null }[] }
      external_urls: { spotify?: string }
    }
  }[]
}

/** null when Spotify is not configured. */
async function getSpotifyTracks(): Promise<Track[] | null> {
  const { SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN } =
    process.env
  if (!SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET || !SPOTIFY_REFRESH_TOKEN) {
    return null
  }

  const tokenRes = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(
        `${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`,
      ).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: SPOTIFY_REFRESH_TOKEN,
    }),
    next: { revalidate: REVALIDATE },
  })
  if (!tokenRes.ok) throw new Error(`token: HTTP ${tokenRes.status}`)
  const { access_token } = (await tokenRes.json()) as { access_token: string }

  // Ask for the most Spotify allows (50): each song is shown once, so a song on
  // repeat would otherwise leave fewer than TRACK_COUNT different tracks.
  const res = await fetch(
    'https://api.spotify.com/v1/me/player/recently-played?limit=50',
    {
      headers: { Authorization: `Bearer ${access_token}` },
      next: { revalidate: REVALIDATE },
    },
  )
  if (!res.ok) throw new Error(`recently-played: HTTP ${res.status}`)
  const data = (await res.json()) as SpotifyRecentlyPlayed

  const seen = new Set<string>()
  const tracks: Track[] = []
  for (const { track, played_at } of data.items) {
    // Items come newest first, so each song keeps its latest play.
    if (seen.has(track.id)) continue
    seen.add(track.id)
    // Images come largest first; pick the ~300px one when there is one.
    const images = track.album.images
    const cover =
      images.find((image) => image.width === 300)?.url ?? images[0]?.url
    if (!cover) continue
    tracks.push({
      title: track.name,
      artist: track.artists.map((artist) => artist.name).join(', '),
      cover,
      url: track.external_urls.spotify,
      playedAt: played_at,
    })
    if (tracks.length === TRACK_COUNT) break
  }
  return tracks
}

/** "22M AGO", "3H AGO", "2D AGO" (uppercased by the label style). */
export function timeAgo(iso: string, now = Date.now()): string {
  const minutes = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60_000))
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return `${Math.floor(days / 7)}w ago`
}
