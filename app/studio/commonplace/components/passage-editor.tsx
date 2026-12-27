'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ThemeToggle } from '@/app/components/theme-toggle'
import {
  PASSAGE_KINDS,
  PASSAGE_TAGS,
  countPassage,
  type PassageKind,
  type PassageTag,
} from '@/lib/commonplace-shared'
import type { StudioPassage, StudioPassageMeta } from '@/lib/studio/commonplace-types'
import { reloadPassageAction, savePassageAction } from '../actions'

type SaveStatus = 'saved' | 'dirty' | 'saving' | 'error' | 'conflict'

// Changes are written to the .md file this long after you stop typing.
const AUTOSAVE_DELAY = 800

export function PassageEditor({ passage }: { passage: StudioPassage }) {
  const slug = passage.slug
  const [meta, setMeta] = useState<StudioPassageMeta>(passage.meta)
  const [body, setBody] = useState(passage.body)
  const [status, setStatus] = useState<SaveStatus>('saved')
  const [version, setVersion] = useState(0)
  const [notice, setNotice] = useState<string | null>(null)

  const bodyRef = useRef<HTMLTextAreaElement>(null)
  const mtime = useRef<number | null>(passage.mtime)
  const latest = useRef({ meta, body, version })
  latest.current = { meta, body, version }
  // Saves run one at a time, in order.
  const queue = useRef<Promise<unknown>>(Promise.resolve())

  const enqueue = useCallback(<T,>(task: () => Promise<T>) => {
    const next = queue.current.then(task, task)
    queue.current = next.catch(() => {})
    return next
  }, [])

  // ---------- Saving ----------

  const save = useCallback(
    (force = false) =>
      enqueue(async () => {
        const { meta, body, version } = latest.current

        if (!meta.source.trim()) {
          setStatus('error')
          setNotice('Add a source before saving.')
          return false
        }
        if (!body.trim()) {
          setStatus('error')
          setNotice('The passage is empty.')
          return false
        }

        setStatus('saving')
        try {
          const result = await savePassageAction(slug, meta, body, force ? null : mtime.current)
          if (!result.ok) {
            if (result.reason === 'conflict') {
              setStatus('conflict')
              setNotice('This file changed outside the studio.')
            } else if (result.reason === 'missing') {
              setStatus('error')
              setNotice('The file was deleted or renamed outside the studio.')
            } else {
              setStatus('error')
              setNotice(result.message ?? 'Couldn’t save.')
            }
            return false
          }
          mtime.current = result.mtime
          setStatus(latest.current.version === version ? 'saved' : 'dirty')
          setNotice(null)
          return true
        } catch {
          setStatus('error')
          setNotice('Couldn’t save. Check the studio terminal.')
          return false
        }
      }),
    [enqueue, slug],
  )

  const markDirty = () => {
    setStatus((current) => (current === 'conflict' ? current : 'dirty'))
    setVersion((value) => value + 1)
    setNotice(null)
  }

  const updateMeta = (patch: Partial<StudioPassageMeta>) => {
    setMeta((current) => ({ ...current, ...patch }))
    markDirty()
  }

  useEffect(() => {
    if (version === 0 || status === 'conflict') return
    const timer = setTimeout(() => save(), AUTOSAVE_DELAY)
    return () => clearTimeout(timer)
    // Only edits (version) schedule a save.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version])

  useEffect(() => {
    if (status === 'saved') return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [status])

  useEffect(() => {
    if (!notice || notice.endsWith('…')) return
    const timer = setTimeout(() => setNotice(null), 6000)
    return () => clearTimeout(timer)
  }, [notice])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey
      if (mod && event.key.toLowerCase() === 's') {
        event.preventDefault()
        save()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [save])

  // Grow the passage field with its text.
  useEffect(() => {
    const el = bodyRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [body])

  const reloadFromDisk = async () => {
    const fresh = await reloadPassageAction(slug)
    if (!fresh) {
      setNotice('The file no longer exists.')
      return
    }
    mtime.current = fresh.mtime
    setMeta(fresh.meta)
    setBody(fresh.body)
    setStatus('saved')
    setNotice(null)
  }

  const stats = countPassage(body)
  const number = String(passage.number).padStart(2, '0')

  return (
    <div className="flex h-dvh flex-col">
      {/* ---------- Top bar ---------- */}
      <header className="flex min-h-12 shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-line px-4 py-2 text-[13px]">
        <Link href="/studio/commonplace" className="text-muted hover:text-ink">
          ← Commonplace
        </Link>
        <span className="text-line">/</span>
        <span className="min-w-0 max-w-[220px] truncate font-mono text-[12px] text-muted">
          {slug}.md
        </span>
        <span className="shrink-0 font-mono text-[11px] text-label">№ {number}</span>
        <SaveIndicator status={status} />

        <div className="ml-auto flex min-w-0 items-center gap-1">
          {notice && (
            <span className="mr-2 max-w-[260px] truncate text-muted" title={notice}>
              {notice}
            </span>
          )}
          <button
            type="button"
            onClick={() => save()}
            disabled={status === 'saving'}
            className="rounded-md px-2.5 py-1.5 text-muted hover:text-ink disabled:opacity-50"
          >
            Save
          </button>
          <a
            href={`/commonplace#passage-${number}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-md px-2.5 py-1.5 text-muted hover:text-ink"
          >
            View ↗
          </a>
          <span className="px-1">
            <ThemeToggle />
          </span>
        </div>
      </header>

      {status === 'conflict' && (
        <div className="flex shrink-0 flex-wrap items-center gap-3 border-b border-line bg-amber-500/10 px-4 py-2 text-[13px]">
          <span>This file changed outside the studio since you opened it.</span>
          <button onClick={reloadFromDisk} className="underline underline-offset-2">
            Load the file
          </button>
          <button onClick={() => save(true)} className="underline underline-offset-2">
            Keep my version
          </button>
        </div>
      )}

      {/* ---------- Workspace ---------- */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        <main className="min-w-0 flex-1 lg:overflow-y-auto">
          <div className="mx-auto w-full max-w-[680px] px-6 pt-12 pb-24 sm:px-8 sm:pt-14">
            <textarea
              ref={bodyRef}
              value={body}
              onChange={(event) => {
                setBody(event.target.value)
                markDirty()
              }}
              placeholder="Paste the passage here…"
              aria-label="Passage text"
              spellCheck
              className="block min-h-[50vh] w-full resize-none overflow-hidden bg-transparent font-serif text-[17px] leading-[1.75] text-ink outline-none placeholder:font-sans placeholder:text-[15px] placeholder:text-label"
            />
          </div>
        </main>

        <aside className="w-full shrink-0 border-t border-line px-5 py-6 text-[13px] lg:w-[300px] lg:overflow-y-auto lg:border-t-0 lg:border-l">
          <Field label="Source">
            <input
              value={meta.source}
              onChange={(event) => updateMeta({ source: event.target.value })}
              placeholder="Author, Book title"
              className="w-full rounded-md border border-line bg-transparent px-2.5 py-1.5 outline-none placeholder:text-label focus:border-underline"
            />
          </Field>

          <Field label="Kind">
            <div className="flex gap-1.5">
              {PASSAGE_KINDS.map((kind: PassageKind) => {
                const on = meta.kind === kind
                return (
                  <button
                    key={kind}
                    type="button"
                    aria-pressed={on}
                    onClick={() => updateMeta({ kind })}
                    className={`rounded-md border px-2.5 py-1 ${
                      on ? 'border-ink bg-ink text-page' : 'border-line text-muted hover:text-ink'
                    }`}
                  >
                    {kind === 'read' ? 'Read' : 'Written'}
                  </button>
                )
              })}
            </div>
          </Field>

          <Field label="Theme">
            <div className="flex flex-wrap gap-1.5">
              {PASSAGE_TAGS.map((tag: PassageTag) => {
                const on = meta.tag === tag
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={on}
                    onClick={() => updateMeta({ tag })}
                    className={`rounded-md border px-2.5 py-1 capitalize ${
                      on ? 'border-ink bg-ink text-page' : 'border-line text-muted hover:text-ink'
                    }`}
                  >
                    {tag}
                  </button>
                )
              })}
            </div>
          </Field>

          <Field label="Featured">
            <label className="flex cursor-pointer items-start gap-2 text-body">
              <input
                type="checkbox"
                checked={meta.featured}
                onChange={(event) => updateMeta({ featured: event.target.checked })}
                className="mt-1 accent-ink"
              />
              <span>
                <span className="block text-ink">Mark as featured</span>
                <span className="mt-0.5 block text-[12px] leading-relaxed text-label">
                  Stored in the file as <span className="font-mono">featured: true</span>.
                </span>
              </span>
            </label>
          </Field>

          <Field label="Note" hint="optional">
            <textarea
              value={meta.note}
              rows={3}
              placeholder="Why it stayed with me."
              onChange={(event) => updateMeta({ note: event.target.value })}
              className="block w-full resize-y rounded-md border border-line bg-transparent px-2.5 py-1.5 leading-relaxed outline-none placeholder:text-label focus:border-underline"
            />
          </Field>

          <Field label="Details">
            <p className="font-mono text-[11px] leading-relaxed text-label">
              {stats.characters.toLocaleString()} chars · {stats.words} words · {stats.minutes} min
              read
              {stats.long && <span className="block">Long passage · collapses on the page</span>}
            </p>
          </Field>

          <div className="mt-8 space-y-1 border-t border-line pt-4 text-[12px] leading-relaxed text-label">
            <p>Blank lines start a new paragraph.</p>
            <p>
              Saved automatically to{' '}
              <span className="font-mono">content/commonplace/{slug}.md</span>.
            </p>
            <p>
              <Kbd>⌘S</Kbd> or <Kbd>Ctrl+S</Kbd> saves now.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}

function SaveIndicator({ status }: { status: SaveStatus }) {
  const text = {
    saved: 'Saved',
    dirty: 'Editing',
    saving: 'Saving…',
    error: 'Not saved',
    conflict: 'Not saved',
  }[status]

  return (
    <span
      className={`shrink-0 text-[12px] ${
        status === 'error' || status === 'conflict' ? 'text-red-600 dark:text-red-400' : 'text-label'
      }`}
    >
      {text}
    </span>
  )
}

function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="mb-6">
      <div className="mb-2 flex items-baseline justify-between">
        <span className="label">{label}</span>
        {hint && <span className="font-mono text-[10px] text-label">{hint}</span>}
      </div>
      {children}
    </div>
  )
}

function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="rounded border border-line px-1 font-mono text-[11px] text-muted">{children}</kbd>
}
