// Text for the About page (app/about/page.tsx). Edit freely: a section with an
// empty list is hidden.

export type Role = {
  role: string
  company: string
  url?: string
  /** Years, e.g. '2022'. Leave `end` out for "Now". */
  start: string
  end?: string
}

export const about = {
  /** One string per paragraph. */
  intro: [
    "Not everyone who wanders is lost, but I might be. I don't know exactly where I'm going right now, and I'm learning to be okay with that.",
    "While I figure it out, I'm going back to studying and writing down whatever I'm thinking about. I build things, mostly software, and slowly, myself.",
  ],

  /** What you're up to these days. */
  now: [
    'Going back to studying.',
    "Writing down whatever I'm thinking about.",
    'Trying to build something of my own.',
    'Always listening to music.',
  ],

  /** Work history, newest first. Example:
   *  { role: 'Software Engineer', company: 'Acme', url: 'https://acme.com', start: '2022' },
   */
  experience: [] as Role[],
}
