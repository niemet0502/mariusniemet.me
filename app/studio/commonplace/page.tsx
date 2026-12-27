import Link from 'next/link'
import { ThemeToggle } from '@/app/components/theme-toggle'
import { listPassages } from '@/lib/studio/commonplace'
import { NewPassageForm } from './components/new-passage-form'

export default function CommonplaceStudioHome() {
  const passages = listPassages()

  return (
    <div className="mx-auto w-full max-w-[760px] px-5 pt-14 pb-20">
      <header className="flex items-center justify-between gap-4 text-[14px]">
        <div className="flex items-center gap-3">
          <Link href="/studio" className="text-muted hover:text-ink">
            ← Studio
          </Link>
          <span className="text-line">/</span>
          <span className="font-bold tracking-[-0.01em]">Commonplace</span>
          <span className="label">Local · content/commonplace</span>
        </div>
        <div className="flex items-center gap-5">
          <Link href="/commonplace" className="text-muted hover:text-ink">
            View page ↗
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <div className="mt-12">
        <NewPassageForm />
      </div>

      <section className="mt-14">
        <h2 className="label mb-3">Passages · {passages.length}</h2>
        {passages.length === 0 ? (
          <p className="text-[14px] text-muted">No passages yet. Add one above.</p>
        ) : (
          <ul className="border-t border-line">
            {passages.map((passage) => {
              const number = String(passage.number).padStart(2, '0')
              return (
                <li key={passage.slug} className="border-b border-line">
                  <Link
                    href={`/studio/commonplace/${passage.slug}`}
                    className="flex items-start justify-between gap-6 py-3 hover:text-ink"
                  >
                    <span className="min-w-0">
                      <span className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-label">№ {number}</span>
                        {passage.meta.featured && (
                          <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[11px] text-emerald-700 dark:text-emerald-400">
                            Featured
                          </span>
                        )}
                      </span>
                      <span className="mt-1 block truncate text-[15px] text-ink">
                        {passage.meta.source}
                      </span>
                      <span className="mt-0.5 block truncate font-mono text-[11px] text-label">
                        {passage.slug}.md
                      </span>
                    </span>
                    <span className="shrink-0 text-right text-[12px] text-muted">
                      {passage.meta.kind === 'read' ? 'Read' : 'Written'} · {passage.meta.tag}
                      <span className="block text-label">{passage.minutes} min read</span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
