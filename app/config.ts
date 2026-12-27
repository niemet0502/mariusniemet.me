// Everything personal about the site lives here.

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://mariusniemet.com'
).replace(/\/$/, '')

export const SITE_HOST = new URL(SITE_URL).host

// Pages that can be hidden while they're not ready. A hidden page is out of the
// menu and the sitemap, and its address shows "not found". Set to true to show it.
// Hiding Writings hides the /blog list only: articles stay readable from the home page.
export const SHOW_WRITING_PAGE = true // /blog
export const SHOW_PROJECTS_PAGE = false // /projects (Engineering): copy in content/engineering.ts and content/projects.ts
export const SHOW_ABOUT_PAGE = true // /about, text in content/about.mdx
// Hide the Projects list on /projects until the project entries are real.
export const SHOW_ENGINEERING_PROJECTS = false

export const site = {
  name: 'Marius Vincent',
  shortName: 'Vincent',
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
    { label: 'X', url: 'https://x.com/mariusniemet05' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/marius-vincent-niemet-928b48182/' },
    { label: 'GitHub', url: 'https://github.com/niemet0502' },
  ],
}
