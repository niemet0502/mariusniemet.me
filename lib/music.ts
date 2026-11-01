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

/**
 * The six most recently played tracks. Runs on the server only.
 *
 * TODO(spotify): replace the placeholder data with Spotify's "recently played" API:
 *   1. Fill in SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET and SPOTIFY_REFRESH_TOKEN
 *      (see .env.example; the token needs the user-read-recently-played scope).
 *   2. POST https://accounts.spotify.com/api/token with
 *      grant_type=refresh_token&refresh_token=… and
 *      `Authorization: Basic base64(client_id:client_secret)` to get an access token.
 *   3. GET https://api.spotify.com/v1/me/player/recently-played?limit=6 with
 *      `Authorization: Bearer <access token>` and `next: { revalidate: 300 }`,
 *      then map each item to a Track:
 *        title    = item.track.name
 *        artist   = item.track.artists.map(a => a.name).join(', ')
 *        cover    = item.track.album.images[0].url
 *        url      = item.track.external_urls.spotify
 *        playedAt = item.played_at
 *   4. Add `i.scdn.co` to images.remotePatterns in next.config.ts for the covers,
 *      and fall back to the placeholders if the request fails.
 */
export async function getRecentTracks(): Promise<Track[]> {
  const now = Date.now()
  return placeholderTracks.map(({ minutesAgo, ...track }) => ({
    ...track,
    playedAt: new Date(now - minutesAgo * 60_000).toISOString(),
  }))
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
