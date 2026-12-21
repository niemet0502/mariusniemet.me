// The "Right now" section on the home page (app/components/right-now.tsx).
// Music is shown by the Spotify section (app/components/music.tsx), not here.
// Remove a row (or set it to undefined) to hide it.

export type NowItem = {
  title: string
  /** Second line: author, season, etc. */
  subtitle?: string
  /** Square image: a path in /public or a full https URL. Without one, a blank tile shows. */
  cover?: string
  /** Which part of a non-square cover shows in the square tile. Default: center. */
  coverPosition?: 'top' | 'center' | 'bottom'
  /** Optional link for the whole row. */
  url?: string
}

export const now: {
  reading?: NowItem
  watching?: NowItem
  making?: NowItem
} = {
  reading: {
    title: 'Les nuits blanches',
    subtitle: 'Fiodor Dostoïevski',
    // Folio edition, from Open Library.
    cover: 'https://covers.openlibrary.org/b/id/15215366-M.jpg',
    coverPosition: 'top',
  },
  watching: {
    title: 'New Amsterdam',
    // 2018 series poster, from TMDB.
    cover: 'https://image.tmdb.org/t/p/w185/jsH4AeGZn5Q6h314A3OTUHKxHhR.jpg',
  },
  making: { title: 'otter-tracking', subtitle: 'Trying to build a company' },
}
