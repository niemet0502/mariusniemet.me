import { Fragment } from 'react'
import { notFound } from 'next/navigation'
import { SHOW_ENGINEERING_PROJECTS, SHOW_PROJECTS_PAGE } from '@/app/config'
import { engineering, rightNow, setup, type EngineeringCard, type SetupRow } from '@/content/engineering'
import { projects, type Project } from '@/content/projects'
import { pageMetadata } from '@/lib/metadata'

const description = engineering.intro

export const metadata = SHOW_PROJECTS_PAGE
  ? pageMetadata('/projects', 'Engineering', description)
  : {}

const mono = 'font-mono text-[10px] leading-[1.4] text-label'
const sectionHeading =
  'text-[13px] leading-[1.5] font-medium tracking-[0.02em] text-muted'

export default function EngineeringPage() {
  if (!SHOW_PROJECTS_PAGE) notFound()

  const projectCount = `[${String(projects.length).padStart(2, '0')}]`

  return (
    <>
      <section className="flex flex-col gap-[18px] pt-8">
        <h1 className="text-[36px] leading-[1.2] font-bold tracking-[-0.025em] text-ink">
          Engineering
        </h1>
        <p className="text-[15px] leading-[1.7] text-body">{engineering.intro}</p>
      </section>

      <section aria-labelledby="right-now-heading" className="flex flex-col gap-2.5">
        <h2 id="right-now-heading" className={sectionHeading}>
          Right now
        </h2>
        {rightNow.length > 0 && (
          <div className="flex flex-col gap-3">
            {rightNow.map((card) => (
              <NowCard key={card.title} card={card} />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="setup-heading" className="flex flex-col">
        <h2 id="setup-heading" className={sectionHeading}>
          Setup
        </h2>
        <p className="mt-2.5 max-w-[540px] text-[15px] leading-[1.7] text-body">
          {setup.intro}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2.5 rounded-lg border border-line bg-code p-[18px]">
          <FlowChip>{setup.flow.laptop}</FlowChip>
          <FlowArrow label={setup.flow.connect} />
          <FlowChip>{setup.flow.server}</FlowChip>
          <FlowArrow label={setup.flow.runs} />
          <FlowChip dark>{setup.flow.agents}</FlowChip>
        </div>

        <div className="mt-5 divide-y divide-line border-y border-line">
          {setup.rows.map((row) => (
            <SetupRowView key={row.label} row={row} />
          ))}
        </div>
      </section>

      {SHOW_ENGINEERING_PROJECTS && (
        <section aria-labelledby="projects-heading" className="flex flex-col gap-3.5">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="projects-heading" className={sectionHeading}>
              Projects
            </h2>
            <span className="label">{projectCount}</span>
          </div>
          {projects.length > 0 ? (
            <ul className="divide-y divide-line border-y border-line">
              {projects.map((project, index) => (
                <li key={`${project.name}-${index}`}>
                  <ProjectRow project={project} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[15px] text-muted">Nothing here yet.</p>
          )}
        </section>
      )}
    </>
  )
}

function ExternalLink({
  href,
  className,
  children,
}: {
  href: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  )
}

function NowCard({ card }: { card: EngineeringCard }) {
  const title = (
    <>
      <span>{card.title}</span>
      {card.url && (
        <span aria-hidden className="leading-none">
          ↗
        </span>
      )}
    </>
  )

  return (
    <article className="flex flex-col gap-3 rounded-lg border border-line p-6">
      <div className="flex items-center justify-between gap-4">
        {card.url ? (
          <ExternalLink
            href={card.url}
            className="inline-flex items-baseline gap-1 text-[17px] leading-[1.3] font-semibold tracking-[-0.01em] text-ink hover:text-muted"
          >
            {title}
          </ExternalLink>
        ) : (
          <span className="inline-flex items-baseline gap-1 text-[17px] leading-[1.3] font-semibold tracking-[-0.01em] text-ink">
            {title}
          </span>
        )}
        <span className="flex shrink-0 items-center gap-2">
          {card.inProgress && (
            <span aria-hidden className="size-1.5 rounded-full bg-ink" />
          )}
          <span className="label">{card.status}</span>
        </span>
      </div>

      <p className="text-[15px] leading-[1.65] text-body">{card.description}</p>
      <p className="label">{card.meta}</p>
    </article>
  )
}

function FlowChip({
  dark = false,
  children,
}: {
  dark?: boolean
  children: React.ReactNode
}) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-3 py-1.5 text-[13px] leading-[1.5] ${
        dark
          ? 'border-ink bg-ink text-page'
          : 'border-ink/[0.12] bg-page text-ink'
      }`}
    >
      {children}
    </span>
  )
}

function FlowArrow({ label }: { label: string }) {
  return (
    <span className="flex flex-col items-center gap-0.5">
      <span className={mono}>{label}</span>
      <span aria-hidden className="text-[13px] leading-[1.2] text-ink">
        →
      </span>
    </span>
  )
}

function SetupRowView({ row }: { row: SetupRow }) {
  return (
    <div className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-[120px_minmax(0,1fr)] sm:items-baseline sm:gap-4">
      <h3 className="label">{row.label}</h3>
      {row.items ? (
        <ul className="flex flex-col gap-2.5">
          {row.items.map((item) => (
            <li key={item.title}>
              <p className="text-[15px] leading-[1.4] font-medium text-ink">
                {item.title}
              </p>
              <p className="text-[13px] leading-[1.5] text-muted">
                {item.description}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="flex flex-wrap gap-x-1.5 gap-y-2">
          {row.chips?.map((chip) => (
            <li
              key={chip}
              className="rounded-md border border-ink/[0.12] bg-page px-3 py-[3px] text-[12px] leading-[1.5] text-ink"
            >
              {chip}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function ProjectRow({ project }: { project: Project }) {
  const hasLinks = Boolean(project.liveUrl || project.codeUrl)

  return (
    <article className="grid grid-cols-[minmax(0,1fr)_96px] items-start gap-4 py-5 sm:grid-cols-[minmax(0,1fr)_138px] sm:gap-6">
      <div className="flex min-w-0 flex-col">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className="text-[15px] leading-[1.4] font-semibold tracking-[-0.01em] text-ink">
            {project.name}
          </h3>
          <span className="label">{project.year}</span>
        </div>

        <p className="mt-1 text-[13px] leading-[1.5] text-muted">
          {project.description}
        </p>

        <div className="mt-2.5 flex flex-wrap items-baseline gap-x-5 gap-y-2">
          <span className={`${mono} flex flex-wrap items-center gap-x-2 gap-y-1 tracking-[0.04em]`}>
            {project.tech.map((tech, index) => (
              <Fragment key={`${tech}-${index}`}>
                {index > 0 && (
                  <span aria-hidden className="leading-none">
                    ·
                  </span>
                )}
                <span>{tech}</span>
              </Fragment>
            ))}
          </span>

          {hasLinks && (
            <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {project.liveUrl && (
                <ExternalLink
                  href={project.liveUrl}
                  className="inline-flex items-center gap-1 text-[13px] leading-[1.4] font-medium text-ink hover:text-muted"
                >
                  Live
                  <span aria-hidden className="text-[11px] leading-none">
                    ↗
                  </span>
                </ExternalLink>
              )}
              {project.codeUrl && (
                <ExternalLink
                  href={project.codeUrl}
                  className="inline-flex items-center gap-1 text-[13px] leading-[1.4] font-medium text-muted hover:text-ink"
                >
                  Code
                  <span aria-hidden className="text-[11px] leading-none">
                    ↗
                  </span>
                </ExternalLink>
              )}
            </span>
          )}
        </div>
      </div>

      <div className="flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-md border border-ink/5 bg-line/80 sm:aspect-auto sm:h-[87px]">
        {project.image ? (
          // Plain img so local and remote preview images work without extra config.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.image}
            alt=""
            className="size-full object-cover"
            loading="lazy"
          />
        ) : (
          <span className={mono}>[Image]</span>
        )}
      </div>
    </article>
  )
}
