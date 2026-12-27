'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ThemeToggle } from '@/app/components/theme-toggle'
import { SITE_URL } from '@/app/config'
import {
  IMAGE_ALT_PLACEHOLDER,
  SUMMARY_LIMIT,
  countWords,
  readingMinutes,
  runChecks,
  type Check,
} from '@/lib/studio/checks'
import { STUDIO_TAGS, type StudioMeta, type StudioPost } from '@/lib/studio/types'
import {
  reloadPostAction,
  renamePostAction,
  savePostAction,
  setPublishedAction,
  setShareAction,
} from '../actions'
import { MarkdownEditor, type EditorHandle } from './markdown-editor'

type SaveStatus = 'saved' | 'dirty' | 'saving' | 'error' | 'conflict'

// Changes are written to the .mdx file this long after you stop typing.
const AUTOSAVE_DELAY = 800

const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

export function Editor({
  post,
  posts,
}: {
  post: StudioPost
  posts: { slug: string; title: string }[]
}) {
  const router = useRouter()
  const slug = post.slug
  const [meta, setMeta] = useState<StudioMeta>(post.meta)
  const [body, setBody] = useState(post.body)
  const [editorKey, setEditorKey] = useState(0)
  const [editorValue, setEditorValue] = useState(post.body)
  const [status, setStatus] = useState<SaveStatus>('saved')
  const [version, setVersion] = useState(0)
  const [notice, setNotice] = useState<string | null>(null)
  const [preview, setPreview] = useState(false)
  const [focus, setFocus] = useState(false)
  const [dialog, setDialog] = useState<'publish' | 'unpublish' | null>(null)
  const [slugDraft, setSlugDraft] = useState(slug)
  const [previewNonce, setPreviewNonce] = useState(0)

  const editor = useRef<EditorHandle | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const titleRef = useRef<HTMLTextAreaElement>(null)
  const iframe = useRef<HTMLIFrameElement>(null)
  const previewScroll = useRef(0)
  const mtime = useRef<number | null>(post.mtime)
  const latest = useRef({ meta, body, version })
  latest.current = { meta, body, version }
  // Saves, publishes and renames run one at a time, in order.
  const queue = useRef<Promise<unknown>>(Promise.resolve())

  const enqueue = useCallback(<T,>(task: () => Promise<T>) => {
    const next = queue.current.then(task, task)
    queue.current = next.catch(() => {})
    return next
  }, [])

  const otherPosts = useMemo(() => posts.filter((p) => p.slug !== slug), [posts, slug])
  const knownSlugs = useMemo(() => posts.map((p) => p.slug), [posts])
  const checks = useMemo(() => runChecks(meta, body, knownSlugs), [meta, body, knownSlugs])
  const words = useMemo(() => countWords(body), [body])

  // ---------- Saving ----------

  const save = useCallback(
    (force = false) =>
      enqueue(async () => {
        const { meta, body, version } = latest.current
        setStatus('saving')
        try {
          const result = await savePostAction(slug, meta, body, force ? null : mtime.current)
          if (!result.ok) {
            setStatus(result.reason === 'conflict' ? 'conflict' : 'error')
            if (result.reason === 'missing') setNotice('The file was deleted or renamed outside the studio.')
            return false
          }
          mtime.current = result.mtime
          setStatus(latest.current.version === version ? 'saved' : 'dirty')
          setPreviewNonce((n) => n + 1)
          return true
        } catch {
          setStatus('error')
          return false
        }
      }),
    [enqueue, slug]
  )

  const markDirty = () => {
    setStatus((current) => (current === 'conflict' ? current : 'dirty'))
    setVersion((v) => v + 1)
  }

  const updateMeta = (patch: Partial<StudioMeta>) => {
    setMeta((current) => ({ ...current, ...patch }))
    markDirty()
  }

  const onBodyChange = useCallback((value: string) => {
    setBody(value)
    markDirty()
  }, [])

  useEffect(() => {
    if (version === 0 || status === 'conflict') return
    const timer = setTimeout(() => save(), AUTOSAVE_DELAY)
    return () => clearTimeout(timer)
    // Only edits (version) schedule a save.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version])

  // Warn before closing the tab with unsaved changes.
  useEffect(() => {
    if (status === 'saved') return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [status])

  const reloadFromDisk = async () => {
    const fresh = await reloadPostAction(slug)
    if (!fresh) {
      setNotice('The file no longer exists.')
      return
    }
    mtime.current = fresh.mtime
    setMeta(fresh.meta)
    setBody(fresh.body)
    setEditorValue(fresh.body)
    setEditorKey((k) => k + 1)
    setStatus('saved')
  }

  // ---------- Publishing ----------

  const changePublished = (published: boolean) =>
    enqueue(async () => {
      const { meta, body } = latest.current
      setStatus('saving')
      try {
        const result = await setPublishedAction(slug, meta, body, mtime.current, published)
        if (!result.ok) {
          setStatus(result.reason === 'conflict' ? 'conflict' : 'error')
          return
        }
        mtime.current = result.mtime
        setMeta(result.meta)
        setStatus('saved')
        setPreviewNonce((n) => n + 1)
        setNotice(
          published
            ? 'Published in the file. Commit and deploy to put it live.'
            : 'Moved back to drafts.'
        )
      } catch {
        setStatus('error')
      }
      setDialog(null)
    })

  // ---------- Share link ----------

  const [copied, setCopied] = useState(false)
  const shareUrl = meta.shareId ? `${SITE_URL}/s/${meta.shareId}` : ''

  const changeShare = (shared: boolean) =>
    enqueue(async () => {
      const { meta, body } = latest.current
      setStatus('saving')
      try {
        const result = await setShareAction(slug, meta, body, mtime.current, shared)
        if (!result.ok) {
          setStatus(result.reason === 'conflict' ? 'conflict' : 'error')
          return
        }
        mtime.current = result.mtime
        setMeta(result.meta)
        setStatus('saved')
        setCopied(false)
        setNotice(shared ? 'Share link created. Commit and deploy for it to work online.' : 'Sharing turned off.')
      } catch {
        setStatus('error')
      }
    })

  const shareInput = useRef<HTMLInputElement>(null)

  const copyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
    } catch {
      // Clipboard access can be refused (embedded browsers, permissions):
      // fall back to selecting the field and the older copy command.
      shareInput.current?.select()
      if (!document.execCommand('copy')) {
        setNotice('Couldn’t copy: the link is selected, press ⌘C.')
        return
      }
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  // ---------- URL (slug) ----------

  const commitSlug = () =>
    enqueue(async () => {
      const wanted = slugDraft.trim()
      if (!wanted || wanted === slug) {
        setSlugDraft(slug)
        return
      }
      if (latest.current.version > 0) {
        const { meta, body } = latest.current
        const saved = await savePostAction(slug, meta, body, mtime.current)
        if (!saved.ok) {
          setStatus(saved.reason === 'conflict' ? 'conflict' : 'error')
          return
        }
      }
      const result = await renamePostAction(slug, wanted)
      if (!result.ok) {
        setNotice(result.error)
        setSlugDraft(slug)
        return
      }
      setStatus('saved')
      router.replace(`/studio/${result.slug}`)
    })

  // ---------- Images ----------

  const uploadImages = useCallback(
    async (files: File[]) => {
      for (const file of files) {
        setNotice(`Uploading ${file.name || 'image'}…`)
        const form = new FormData()
        form.append('slug', slug)
        form.append('file', file)
        try {
          const response = await fetch('/studio/upload', { method: 'POST', body: form })
          const data = (await response.json()) as { src?: string; error?: string }
          if (!response.ok || !data.src) throw new Error(data.error || 'Upload failed.')
          editor.current?.insert(`![${IMAGE_ALT_PLACEHOLDER}](${data.src})\n`, IMAGE_ALT_PLACEHOLDER, true)
          setNotice(null)
        } catch (error) {
          setNotice((error as Error).message)
        }
      }
    },
    [slug]
  )

  // ---------- Preview ----------

  useEffect(() => {
    if (!preview || previewNonce === 0) return
    const win = iframe.current?.contentWindow
    if (!win) return
    try {
      previewScroll.current = win.scrollY
      win.location.reload()
    } catch {}
  }, [previewNonce, preview])

  const restorePreviewScroll = () => {
    try {
      iframe.current?.contentWindow?.scrollTo(0, previewScroll.current)
    } catch {}
  }

  // ---------- Keyboard ----------

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const mod = isMac() ? event.metaKey : event.ctrlKey
      if (event.key === 'Escape' && dialog) setDialog(null)
      if (!mod) return
      if (event.key === 's') {
        event.preventDefault()
        save()
      } else if (event.key === 'p') {
        event.preventDefault()
        setPreview((on) => !on)
      } else if (event.key === '.') {
        event.preventDefault()
        setFocus((on) => !on)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dialog, save])

  // Grow the title field with its text.
  useEffect(() => {
    const el = titleRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [meta.title, preview, focus])

  useEffect(() => {
    if (!notice || notice.endsWith('…')) return
    const timer = setTimeout(() => setNotice(null), 6000)
    return () => clearTimeout(timer)
  }, [notice])

  const mod = isMac() ? '⌘' : 'Ctrl '
  const showSidebar = !preview && !focus

  return (
    <div className="flex h-dvh flex-col">
      {/* ---------- Top bar ---------- */}
      <header className="flex h-12 shrink-0 items-center gap-3 border-b border-line px-4 text-[13px] whitespace-nowrap">
        <Link href="/studio" className="text-muted hover:text-ink">
          ← Posts
        </Link>
        <span className="text-line">/</span>
        <span className="min-w-0 truncate font-mono text-[12px] text-muted">{slug}.mdx</span>
        <span
          className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] ${
            meta.draft ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
          }`}
        >
          {meta.draft ? 'Draft' : 'Published'}
        </span>
        <SaveIndicator status={status} />

        <div className="ml-auto flex min-w-0 items-center gap-1">
          {notice && <span className="mr-2 min-w-0 truncate text-muted" title={notice}>{notice}</span>}
          <BarButton active={preview} onClick={() => setPreview((on) => !on)} title={`${mod}P`}>
            Preview
          </BarButton>
          <BarButton active={focus} onClick={() => setFocus((on) => !on)} title={`${mod}.`}>
            Focus
          </BarButton>
          {!meta.draft && (
            <a
              href={`/blog/${slug}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-md px-2.5 py-1.5 text-muted hover:text-ink"
            >
              View ↗
            </a>
          )}
          <span className="px-2">
            <ThemeToggle />
          </span>
          {meta.draft ? (
            <button
              onClick={() => setDialog('publish')}
              className="rounded-md bg-ink px-3 py-1.5 text-page transition-opacity hover:opacity-85"
            >
              Publish
            </button>
          ) : (
            <button
              onClick={() => setDialog('unpublish')}
              className="rounded-md border border-line px-3 py-1.5 text-muted hover:text-ink"
            >
              Unpublish
            </button>
          )}
        </div>
      </header>

      {status === 'conflict' && (
        <div className="flex shrink-0 items-center gap-3 border-b border-line bg-amber-500/10 px-4 py-2 text-[13px]">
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
      <div className="flex min-h-0 flex-1">
        <main className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[680px] px-8 pt-14">
            <textarea
              ref={titleRef}
              value={meta.title}
              rows={1}
              placeholder="Title"
              aria-label="Title"
              onChange={(event) => updateMeta({ title: event.target.value.replace(/\n/g, ' ') })}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  editor.current?.view.focus()
                }
              }}
              className="block w-full resize-none overflow-hidden bg-transparent text-[30px] leading-tight font-medium tracking-[-0.015em] text-balance outline-none placeholder:text-label"
            />
            <p className="label mt-3 mb-10 flex flex-wrap gap-x-2">
              <span>{meta.publishedAt}</span>
              <span>· {readingMinutes(words)} min read</span>
              <span>· {words.toLocaleString()} words</span>
            </p>
            <MarkdownEditor
              initialValue={editorValue}
              resetKey={editorKey}
              posts={otherPosts}
              onChange={onBodyChange}
              onUploadImages={uploadImages}
              onPickImage={() => fileInput.current?.click()}
              onReady={(handle) => (editor.current = handle)}
            />
            <input
              ref={fileInput}
              type="file"
              accept="image/png,image/jpeg,image/gif,image/webp,image/avif"
              multiple
              hidden
              onChange={(event) => {
                const files = Array.from(event.target.files ?? [])
                event.target.value = ''
                if (files.length) uploadImages(files)
              }}
            />
          </div>
        </main>

        {preview && (
          <section className="flex min-w-0 flex-1 flex-col border-l border-line">
            <div className="flex h-9 shrink-0 items-center justify-between border-b border-line px-4">
              <span className="label">Preview · /blog/{slug}</span>
              <span className="text-[11px] text-label">Updates when the file saves</span>
            </div>
            <iframe
              ref={iframe}
              src={`/blog/${slug}`}
              title="Post preview"
              onLoad={restorePreviewScroll}
              className="min-h-0 w-full flex-1 bg-page"
            />
          </section>
        )}

        {showSidebar && (
          <aside className="w-[300px] shrink-0 overflow-y-auto border-l border-line px-5 py-6 text-[13px]">
            <Field label="Summary" hint={`${meta.summary.trim().length}/${SUMMARY_LIMIT}`}>
              <textarea
                value={meta.summary}
                rows={4}
                placeholder="One or two sentences for lists, RSS and share previews."
                onChange={(event) => updateMeta({ summary: event.target.value.replace(/\n/g, ' ') })}
                className="block w-full resize-none rounded-md border border-line bg-transparent px-2.5 py-2 leading-relaxed outline-none placeholder:text-label focus:border-underline"
              />
            </Field>

            <Field label="Tags">
              <div className="flex gap-1.5">
                {STUDIO_TAGS.map((tag) => {
                  const on = meta.tags.includes(tag)
                  return (
                    <button
                      key={tag}
                      aria-pressed={on}
                      onClick={() =>
                        updateMeta({
                          tags: on ? meta.tags.filter((t) => t !== tag) : [...meta.tags, tag],
                        })
                      }
                      className={`rounded-md border px-2.5 py-1 ${
                        on ? 'border-ink bg-ink text-page' : 'border-line text-muted hover:text-ink'
                      }`}
                    >
                      {tag}
                    </button>
                  )
                })}
              </div>
            </Field>

            <Field label="Date">
              <input
                type="date"
                value={meta.publishedAt}
                onChange={(event) => event.target.value && updateMeta({ publishedAt: event.target.value })}
                className="w-full rounded-md border border-line bg-transparent px-2.5 py-1.5 outline-none focus:border-underline"
              />
            </Field>

            <Field label="URL" hint={meta.draft ? undefined : 'locked'}>
              <div className="flex items-center rounded-md border border-line focus-within:border-underline">
                <span className="pl-2.5 font-mono text-[12px] text-label">/blog/</span>
                <input
                  value={slugDraft}
                  disabled={!meta.draft}
                  onChange={(event) => setSlugDraft(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
                  onBlur={commitSlug}
                  onKeyDown={(event) => event.key === 'Enter' && (event.target as HTMLInputElement).blur()}
                  aria-label="URL slug"
                  className="min-w-0 flex-1 bg-transparent py-1.5 pr-2.5 font-mono text-[12px] outline-none disabled:text-muted"
                />
              </div>
              {!meta.draft && (
                <p className="mt-1.5 text-[12px] text-label">Published posts keep their URL so links don&apos;t break.</p>
              )}
            </Field>

            <Field label="Share link" hint={meta.shareId ? 'on' : undefined}>
              {meta.shareId ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <input
                      ref={shareInput}
                      readOnly
                      value={shareUrl}
                      aria-label="Share link"
                      onFocus={(event) => event.target.select()}
                      className="min-w-0 flex-1 rounded-md border border-line bg-transparent px-2.5 py-1.5 font-mono text-[12px] text-muted outline-none"
                    />
                    <button
                      onClick={copyShareUrl}
                      className="shrink-0 rounded-md border border-line px-2.5 py-1.5 text-muted hover:text-ink"
                    >
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <p className="text-[12px] leading-relaxed text-label">
                    {meta.draft
                      ? 'Anyone with this link can read the draft. It isn’t listed anywhere or indexed. Works online once you commit and deploy.'
                      : 'Published: this link now leads to the article.'}
                  </p>
                  <div className="flex gap-3 text-[12px]">
                    <a href={`/s/${meta.shareId}`} target="_blank" rel="noreferrer" className="text-muted hover:text-ink">
                      Open ↗
                    </a>
                    <button
                      onClick={() =>
                        confirm('Make a new link? The current one will stop working.') && changeShare(true)
                      }
                      className="text-muted hover:text-ink"
                    >
                      New link
                    </button>
                    <button
                      onClick={() => confirm('Stop sharing? The link will stop working.') && changeShare(false)}
                      className="text-muted hover:text-ink"
                    >
                      Stop sharing
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-[12px] leading-relaxed text-label">
                    A secret link for people you choose, like Medium&apos;s draft links. Not listed or indexed.
                  </p>
                  <button
                    onClick={() => changeShare(true)}
                    className="rounded-md border border-line px-2.5 py-1.5 text-muted hover:text-ink"
                  >
                    Create share link
                  </button>
                </div>
              )}
            </Field>

            <Field label="Cover image" hint="optional · post and share previews">
              {meta.image.trim() && (
                <div className="mb-2 aspect-[600/315] overflow-hidden rounded-md border border-line">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={meta.image} alt="" className="size-full object-cover" />
                </div>
              )}
              <input
                value={meta.image}
                placeholder="/images/posts/…"
                onChange={(event) => updateMeta({ image: event.target.value })}
                className="w-full rounded-md border border-line bg-transparent px-2.5 py-1.5 font-mono text-[12px] outline-none placeholder:text-label focus:border-underline"
              />
            </Field>

            <Field label={`Checks · ${checks.length}`}>
              <CheckList checks={checks} onSelect={(line) => editor.current?.goToLine(line)} />
            </Field>

            <div className="mt-8 space-y-1 border-t border-line pt-4 text-[12px] text-label">
              <p>
                <Kbd>/</Kbd> headings, images, links
              </p>
              <p>
                <Kbd>{mod}S</Kbd> save now · <Kbd>{mod}P</Kbd> preview · <Kbd>{mod}.</Kbd> focus
              </p>
              <p>Paste or drop an image to upload it.</p>
            </div>
          </aside>
        )}
      </div>

      {/* ---------- Publish dialog ---------- */}
      {dialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setDialog(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="studio-dialog-title"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-[440px] rounded-lg border border-line bg-page p-6 text-[14px] shadow-xl"
          >
            {dialog === 'publish' ? (
              <>
                <h2 id="studio-dialog-title" className="text-[17px] font-medium">
                  Publish “{meta.title.trim() || 'Untitled'}”?
                </h2>
                <p className="mt-2 text-muted">
                  This sets <code className="font-mono text-[12px]">draft: false</code> and today&apos;s date in
                  the file. It goes live when you commit and deploy.
                </p>
                {checks.length > 0 ? (
                  <div className="mt-4">
                    <p className="label mb-2">Before you publish · {checks.length}</p>
                    <CheckList
                      checks={checks}
                      onSelect={(line) => {
                        setDialog(null)
                        editor.current?.goToLine(line)
                      }}
                    />
                  </div>
                ) : (
                  <p className="mt-4 text-[13px] text-emerald-700 dark:text-emerald-400">All checks pass.</p>
                )}
              </>
            ) : (
              <>
                <h2 id="studio-dialog-title" className="text-[17px] font-medium">
                  Move back to drafts?
                </h2>
                <p className="mt-2 text-muted">
                  This sets <code className="font-mono text-[12px]">draft: true</code>. The post leaves the site at
                  the next deploy.
                </p>
              </>
            )}
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setDialog(null)}
                className="rounded-md border border-line px-3 py-1.5 text-muted hover:text-ink"
              >
                Cancel
              </button>
              <button
                autoFocus
                onClick={() => changePublished(dialog === 'publish')}
                className="rounded-md bg-ink px-3 py-1.5 text-page transition-opacity hover:opacity-85"
              >
                {dialog === 'publish' ? (checks.length ? 'Publish anyway' : 'Publish') : 'Move to drafts'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function SaveIndicator({ status }: { status: SaveStatus }) {
  const text = {
    saved: 'Saved',
    dirty: 'Editing',
    saving: 'Saving…',
    error: 'Couldn’t save. Press ⌘S to retry.',
    conflict: 'Not saved',
  }[status]
  return (
    <span className={`shrink-0 text-[12px] ${status === 'error' || status === 'conflict' ? 'text-red-600 dark:text-red-400' : 'text-label'}`}>
      {text}
    </span>
  )
}

function BarButton({
  active,
  onClick,
  title,
  children,
}: {
  active: boolean
  onClick: () => void
  title: string
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      aria-pressed={active}
      className={`rounded-md px-2.5 py-1.5 ${active ? 'bg-line text-ink' : 'text-muted hover:text-ink'}`}
    >
      {children}
    </button>
  )
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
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

function CheckList({ checks, onSelect }: { checks: Check[]; onSelect: (line: number) => void }) {
  if (checks.length === 0) return <p className="text-[13px] text-label">Nothing to fix.</p>
  return (
    <ul className="space-y-1.5">
      {checks.map((check, i) => (
        <li key={i} className="flex gap-2 text-[13px] leading-snug">
          <span
            aria-label={check.level}
            className={`mt-[7px] size-1.5 shrink-0 rounded-full ${check.level === 'error' ? 'bg-red-500' : 'bg-amber-500'}`}
          />
          {check.line ? (
            <button onClick={() => onSelect(check.line!)} className="text-left text-body hover:text-ink">
              {check.message} <span className="font-mono text-[11px] text-label">L{check.line}</span>
            </button>
          ) : (
            <span className="text-body">{check.message}</span>
          )}
        </li>
      ))}
    </ul>
  )
}

function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="rounded border border-line px-1 font-mono text-[11px] text-muted">{children}</kbd>
}
