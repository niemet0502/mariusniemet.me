'use client'

import { useEffect, useRef } from 'react'
import {
  autocompletion,
  type Completion,
  type CompletionContext,
  type CompletionResult,
} from '@codemirror/autocomplete'
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { EditorSelection, EditorState } from '@codemirror/state'
import { EditorView, keymap, placeholder } from '@codemirror/view'
import { tags as t } from '@lezer/highlight'

export type EditorHandle = {
  view: EditorView
  /**
   * Replaces the selection (or inserts at the cursor) and selects `select` inside
   * the new text. `block` puts the text on its own line.
   */
  insert: (text: string, select?: string, block?: boolean) => void
  goToLine: (line: number) => void
}

type Props = {
  initialValue: string
  /** Bump to replace the document (e.g. after reloading the file from disk). */
  resetKey: number
  posts: { slug: string; title: string }[]
  onChange: (value: string) => void
  onUploadImages: (files: File[]) => void
  onPickImage: () => void
  onReady: (handle: EditorHandle) => void
}

// Markdown stays markdown: the marks (#, **, `) remain visible but faded, and the
// text around them takes the look it will have on the site.
const markdownStyle = HighlightStyle.define([
  { tag: t.heading1, fontSize: '1.45em', fontWeight: '500', lineHeight: '1.4' },
  { tag: t.heading2, fontSize: '1.3em', fontWeight: '500', lineHeight: '1.4' },
  { tag: [t.heading3, t.heading4, t.heading5, t.heading6], fontSize: '1.1em', fontWeight: '500' },
  { tag: t.strong, fontWeight: '600', color: 'var(--ink)' },
  { tag: t.emphasis, fontStyle: 'italic' },
  { tag: t.strikethrough, textDecoration: 'line-through' },
  { tag: t.link, color: 'var(--ink)', textDecoration: 'underline', textDecorationColor: 'var(--underline)' },
  { tag: t.url, color: 'var(--muted)' },
  { tag: t.quote, color: 'var(--muted)', fontStyle: 'italic' },
  { tag: t.monospace, fontFamily: 'var(--font-mono)', fontSize: '0.88em' },
  { tag: t.processingInstruction, color: 'var(--underline)' },
  { tag: t.contentSeparator, color: 'var(--underline)' },
  { tag: t.labelName, color: 'var(--muted)' },
])

const theme = EditorView.theme({
  '&': {
    color: 'var(--ink)',
    backgroundColor: 'transparent',
    fontSize: '17px',
  },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': {
    fontFamily: 'var(--font-sans)',
    lineHeight: '1.75',
    overflow: 'visible',
  },
  '.cm-content': { padding: '0 0 40vh', caretColor: 'var(--ink)' },
  '.cm-line': { padding: '0' },
  '.cm-cursor': { borderLeftColor: 'var(--ink)', borderLeftWidth: '1.5px' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': {
    backgroundColor: 'color-mix(in srgb, var(--ink) 14%, transparent) !important',
  },
  '.cm-placeholder': { color: 'var(--label)' },
  '.cm-tooltip': {
    border: '1px solid var(--line)',
    backgroundColor: 'var(--page)',
    borderRadius: '8px',
    overflow: 'hidden',
    boxShadow: '0 8px 24px rgb(0 0 0 / 0.08)',
  },
  '.cm-tooltip.cm-tooltip-autocomplete > ul': {
    fontFamily: 'var(--font-sans)',
    fontSize: '14px',
    maxHeight: '18em',
    minWidth: '240px',
  },
  '.cm-tooltip.cm-tooltip-autocomplete > ul > li': { padding: '5px 10px', lineHeight: '1.4' },
  '.cm-tooltip-autocomplete ul li[aria-selected]': {
    backgroundColor: 'var(--line)',
    color: 'var(--ink)',
  },
  '.cm-completionDetail': {
    marginLeft: '12px',
    fontStyle: 'normal',
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    color: 'var(--label)',
  },
  '.cm-completionIcon': { display: 'none' },
  '.cm-completionMatchedText': { textDecoration: 'none', fontWeight: '600' },
})

/** Writes `text` over [from, to] and puts the cursor at `cursor` chars into it (default: end). */
function replace(view: EditorView, from: number, to: number, text: string, cursor = text.length) {
  view.dispatch({
    changes: { from, to, insert: text },
    selection: EditorSelection.cursor(from + cursor),
  })
}

/** Block commands start on their own line. */
function block(view: EditorView, from: number, to: number, text: string, cursor?: number) {
  const line = view.state.doc.lineAt(from)
  const prefix = from > line.from ? '\n' : ''
  replace(view, from, to, prefix + text, prefix.length + (cursor ?? text.length))
}

export function MarkdownEditor({
  initialValue,
  resetKey,
  posts,
  onChange,
  onUploadImages,
  onPickImage,
  onReady,
}: Props) {
  const host = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  // Keep the latest callbacks without rebuilding the editor.
  const callbacks = useRef({ onChange, onUploadImages, onPickImage, posts })
  callbacks.current = { onChange, onUploadImages, onPickImage, posts }

  useEffect(() => {
    if (!host.current) return

    const commands = (): Completion[] => {
      const items: [string, string, (view: EditorView, from: number, to: number) => void][] = [
        ['Heading', '##', (v, f, to) => block(v, f, to, '## ')],
        ['Subheading', '###', (v, f, to) => block(v, f, to, '### ')],
        ['Bulleted list', '-', (v, f, to) => block(v, f, to, '- ')],
        ['Numbered list', '1.', (v, f, to) => block(v, f, to, '1. ')],
        ['Quote', '>', (v, f, to) => block(v, f, to, '> ')],
        ['Code block', '```', (v, f, to) => block(v, f, to, '```ts\n\n```', 6)],
        ['Divider', '---', (v, f, to) => block(v, f, to, '---\n')],
        ['Image', 'upload', (v, f, to) => {
          replace(v, f, to, '')
          callbacks.current.onPickImage()
        }],
      ]
      const base: Completion[] = items.map(([label, detail, run], i) => ({
        label,
        detail,
        boost: 99 - i,
        apply: (view, _completion, from, to) => run(view, from - 1, to),
      }))
      const links: Completion[] = callbacks.current.posts.map((post) => ({
        label: `Link to ${post.title}`,
        detail: post.slug,
        apply: (view, _completion, from, to) => {
          const text = `[${post.title}](/blog/${post.slug})`
          replace(view, from - 1, to, text)
        },
      }))
      return [...base, ...links]
    }

    // "/" at the start of a line or after a space opens the command menu.
    const slashCommands = (context: CompletionContext): CompletionResult | null => {
      const match = context.matchBefore(/\/[\w ]*$/)
      if (!match) return null
      const before = match.from === 0 ? '' : context.state.sliceDoc(match.from - 1, match.from)
      if (before && !/\s/.test(before)) return null
      if (match.to - match.from > 24) return null
      return { from: match.from + 1, options: commands(), validFor: /^[\w ]*$/ }
    }

    const imageFiles = (list: FileList | null | undefined) =>
      Array.from(list ?? []).filter((file) => file.type.startsWith('image/'))

    const view = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: initialValue,
        extensions: [
          history(),
          keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
          markdown({ base: markdownLanguage }),
          syntaxHighlighting(markdownStyle),
          autocompletion({ override: [slashCommands], icons: false }),
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({ spellcheck: 'true', 'aria-label': 'Post body' }),
          placeholder('Start writing. Type / for headings, images and links…'),
          theme,
          EditorView.updateListener.of((update) => {
            if (update.docChanged) callbacks.current.onChange(update.state.doc.toString())
          }),
          EditorView.domEventHandlers({
            paste(event) {
              const files = imageFiles(event.clipboardData?.files)
              if (!files.length) return false
              event.preventDefault()
              callbacks.current.onUploadImages(files)
              return true
            },
            drop(event, view) {
              const files = imageFiles(event.dataTransfer?.files)
              if (!files.length) return false
              event.preventDefault()
              const pos = view.posAtCoords({ x: event.clientX, y: event.clientY })
              if (pos !== null) view.dispatch({ selection: EditorSelection.cursor(pos) })
              callbacks.current.onUploadImages(files)
              return true
            },
          }),
        ],
      }),
    })
    viewRef.current = view

    onReady({
      view,
      insert(text, select, asBlock) {
        const { from, to } = view.state.selection.main
        if (asBlock) {
          const line = view.state.doc.lineAt(from)
          if (from > line.from) text = `\n\n${text}`
          if (to < view.state.doc.lineAt(to).to) text = `${text}\n`
        }
        const at = select ? text.indexOf(select) : -1
        view.dispatch({
          changes: { from, to, insert: text },
          selection:
            at >= 0
              ? EditorSelection.range(from + at, from + at + select!.length)
              : EditorSelection.cursor(from + text.length),
          scrollIntoView: true,
        })
        view.focus()
      },
      goToLine(line) {
        const target = view.state.doc.line(Math.min(Math.max(line, 1), view.state.doc.lines))
        view.dispatch({ selection: EditorSelection.cursor(target.from), scrollIntoView: true })
        view.focus()
      },
    })

    return () => {
      view.destroy()
      viewRef.current = null
    }
    // The editor is built once per document; resetKey rebuilds it with new content.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey])

  return <div ref={host} className="studio-editor" />
}
