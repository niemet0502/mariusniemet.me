// Projects listed on /projects (app/projects/page.tsx), newest first.

export type Project = {
  name: string
  /** One or two sentences. */
  description: string
  /** Shown on the right, e.g. 'Building', '2024', '2022 – 2023'. */
  when: string
  /** Optional link: the live site, the repository, a write-up. */
  url?: string
}

export const projects: Project[] = [
  {
    name: 'otter-tracking',
    description: "A company I'm trying to build.",
    when: 'Building',
  },
  // Example:
  // {
  //   name: 'Project name',
  //   description: 'What it is and why you made it.',
  //   when: '2025',
  //   url: 'https://github.com/niemet0502/project',
  // },
]
