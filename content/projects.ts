// Projects listed on the Engineering page (/projects), newest first.

export type Project = {
  name: string
  /** Shown in mono next to the name, e.g. '2026'. */
  year: string
  /** One sentence. */
  description: string
  tech: string[]
  /** Optional links: the live site, the repository. */
  liveUrl?: string
  codeUrl?: string
  /** Optional preview image: a path in /public or a full https URL. Without one, a placeholder tile shows. */
  image?: string
}

export const projects: Project[] = [
  {
    name: '[Project name]',
    year: '[2026]',
    description: '[What it does and why you built it, in one sentence.]',
    tech: ['[TECH]', '[TECH]'],
    liveUrl: 'https://example.com',
    codeUrl: 'https://example.com',
  },
  {
    name: '[Project name]',
    year: '[2026]',
    description: '[What it does and why you built it, in one sentence.]',
    tech: ['[TECH]', '[TECH]'],
    liveUrl: 'https://example.com',
    codeUrl: 'https://example.com',
  },
  {
    name: '[Project name]',
    year: '[2025]',
    description: '[What it does and why you built it, in one sentence.]',
    tech: ['[TECH]', '[TECH]'],
    codeUrl: 'https://example.com',
  },
  {
    name: '[Project name]',
    year: '[2024]',
    description: '[What it does and why you built it, in one sentence.]',
    tech: ['[TECH]', '[TECH]'],
    liveUrl: 'https://example.com',
    codeUrl: 'https://example.com',
  },
  // Example with an image:
  // {
  //   name: 'Project name',
  //   year: '2025',
  //   description: 'What it is and why you made it.',
  //   tech: ['Next.js', 'TypeScript'],
  //   liveUrl: 'https://example.com',
  //   codeUrl: 'https://github.com/niemet0502/project',
  //   image: '/images/projects/project.png',
  // },
]
