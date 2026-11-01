import type { Track } from '@/lib/music'

// Placeholder tracks shown until Spotify is wired up (see lib/music.ts).
// `minutesAgo` is relative to when the page is rendered.
export const placeholderTracks: (Omit<Track, 'playedAt'> & { minutesAgo: number })[] = [
  { title: 'Track one', artist: 'Artist one', cover: '/images/music/01.png', minutesAgo: 22 },
  { title: 'Track two', artist: 'Artist two', cover: '/images/music/02.png', minutesAgo: 41 },
  { title: 'Track three', artist: 'Artist three', cover: '/images/music/03.png', minutesAgo: 75 },
  { title: 'Track four', artist: 'Artist four', cover: '/images/music/04.png', minutesAgo: 180 },
  { title: 'Track five', artist: 'Artist five', cover: '/images/music/05.png', minutesAgo: 1440 },
  { title: 'Track six', artist: 'Artist six', cover: '/images/music/06.png', minutesAgo: 2900 },
]
