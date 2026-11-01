// Everything personal about the site lives here.

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://mariusniemet.com'
).replace(/\/$/, '')

export const SITE_HOST = new URL(SITE_URL).host

export const site = {
  name: 'Marius Vincent',
  title: 'Marius Vincent',
  description:
    "Hi. I'm Vincent. Going back to studying, writing down whatever I'm thinking about, and trying to build something of my own.",

      // description:
      // "Hi. I'm Vincent. Going back to studying, writing down whatever I'm thinking about, and trying to build something of my own.",

  // The company linked from the intro.
  company: {
    name: 'Company name',
    url: 'https://example.com',
  },

  email: 'vincentmarius8@gmail.com',

  socials: [
    // { label: 'X', url: 'https://x.com/your-handle' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/marius-vincent-niemet-928b48182/' },
    { label: 'GitHub', url: 'https://github.com/niemet0502' },
  ],
}
