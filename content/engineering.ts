// The Engineering page (/projects). Placeholder copy to replace with your own.

export const engineering = {
  intro:
    "I write software for a living, and sometimes just for the joy of it. This is where I keep what I've built, what I'm building now, and what I learned along the way.",
}

export type EngineeringCard = {
  title: string
  /** Optional link for the title. */
  url?: string
  /** Mono status on the right, e.g. 'FULL-TIME'. */
  status: string
  /** Show a dot before the status. */
  inProgress?: boolean
  description: string
  /** Mono meta line at the bottom. */
  meta: string
}

export const rightNow: EngineeringCard[] = [
  {
    title: '[Job title] at [Company]',
    url: 'https://example.com',
    status: 'FULL-TIME',
    description:
      '[What you work on day to day: the product, the team, and the problems you solve.]',
    meta: 'DAY JOB · SINCE [YEAR]',
  },
  {
    title: '[Company name]',
    url: 'https://example.com',
    status: 'IN PROGRESS',
    inProgress: true,
    description:
      '[What the company does, in one or two sentences, and the problem you’re trying to solve.]',
    meta: 'FOUNDER · NIGHTS AND WEEKENDS · SINCE [YEAR]',
  },
]

export type SetupItem = {
  title: string
  description: string
}

export type SetupRow = {
  /** Mono label in the left column. */
  label: string
  items?: SetupItem[]
  /** Used instead of items for the 'everyday' row. */
  chips?: string[]
}

export const setup = {
  intro:
    'How I work in 2026: a laptop, a remote machine that does the heavy lifting, and a couple of AI agents that write code alongside me.',
  flow: {
    laptop: 'MacBook [model]',
    connect: '[ssh]',
    server: 'VPS [provider]',
    runs: 'runs',
    agents: 'OpenCode · Claude Code',
  },
  rows: [
    {
      label: 'HARDWARE',
      items: [
        {
          title: 'MacBook [model] · [chip, memory]',
          description:
            '[What you use it for now that the real work happens on the VPS.]',
        },
        {
          title: '[Monitor, keyboard or headphones]',
          description: '[Optional: anything else on your desk worth mentioning.]',
        },
      ],
    },
    {
      label: 'REMOTE DEV',
      items: [
        {
          title: 'VPS on [provider] · [vCPU, RAM, OS]',
          description:
            '[Why you moved your whole development environment to a remote machine, and what changed.]',
        },
        {
          title: '[How you connect: SSH, Tailscale, Mosh...]',
          description: '[How you keep sessions alive, e.g. tmux.]',
        },
      ],
    },
    {
      label: 'AGENTS',
      items: [
        {
          title: 'OpenCode',
          description: '[What you use it for, and which models you run in it.]',
        },
        {
          title: 'Claude Code',
          description:
            '[What you use it for, and when you pick it over OpenCode.]',
        },
      ],
    },
    {
      label: 'EVERYDAY',
      chips: ['[Terminal]', '[Editor]', '[Browser]', '[Notes]', '[Music]'],
    },
  ] satisfies SetupRow[],
}
