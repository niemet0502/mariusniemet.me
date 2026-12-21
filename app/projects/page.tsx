import { notFound } from 'next/navigation'
import { PageHeader } from '@/app/components/page-header'
import { SHOW_PROJECTS_PAGE } from '@/app/config'
import { projects, type Project } from '@/content/projects'
import { pageMetadata } from '@/lib/metadata'

const description = 'Things I’ve built, and things I’m still building.'

export const metadata = SHOW_PROJECTS_PAGE ? pageMetadata('/projects', 'Projects', description) : {}

export default function ProjectsPage() {
  if (!SHOW_PROJECTS_PAGE) notFound()

  return (
    <section className="flex flex-col gap-10">
      <PageHeader title="Projects">
        <p>{description}</p>
      </PageHeader>
      {projects.length > 0 ? (
        <ul className="divide-y divide-line border-y border-line">
          {projects.map((project) => (
            <li key={project.name}>
              <ProjectRow project={project} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[15px] text-muted">Nothing here yet.</p>
      )}
    </section>
  )
}

function ProjectRow({ project }: { project: Project }) {
  const body = (
    <>
      <span className="min-w-0">
        <span className="flex items-center gap-1.5 text-[15px] text-ink transition-colors group-hover:text-muted">
          {project.name}
          {project.url && (
            <span
              aria-hidden
              className="text-[13px] text-muted transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]"
            >
              ↗
            </span>
          )}
        </span>
        <span className="mt-1 block text-[14px] leading-relaxed text-muted">
          {project.description}
        </span>
      </span>
      <span className="shrink-0 text-[13px] text-muted tabular-nums">
        {project.when}
      </span>
    </>
  )

  const className = 'flex items-baseline justify-between gap-6 py-4'

  return project.url ? (
    <a
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`${className} group hover:text-inherit`}
    >
      {body}
    </a>
  ) : (
    <div className={className}>{body}</div>
  )
}
