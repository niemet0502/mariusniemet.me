'use client'

import { useActionState, useState } from 'react'
import { PASSAGE_KINDS, PASSAGE_TAGS } from '@/lib/commonplace-shared'
import { createPassageAction, type CreatePassageState } from '../actions'

const initialState: CreatePassageState = { error: '' }

export function NewPassageForm() {
  const [state, action, pending] = useActionState(createPassageAction, initialState)
  const [source, setSource] = useState('')
  const [kind, setKind] = useState('read')
  const [tag, setTag] = useState('life')
  const [body, setBody] = useState('')
  const [featured, setFeatured] = useState(false)

  return (
    <form action={action} className="rounded-lg border border-line p-4">
      <p className="label mb-3">New passage</p>
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <input
          name="source"
          required
          value={source}
          onChange={(event) => setSource(event.target.value)}
          placeholder="Author, Book title"
          aria-label="Source"
          autoComplete="off"
          className="min-w-0 rounded-md border border-line bg-transparent px-3 py-2 text-[14px] outline-none placeholder:text-label focus:border-underline"
        />
        <select
          name="kind"
          aria-label="Kind"
          value={kind}
          onChange={(event) => setKind(event.target.value)}
          className="rounded-md border border-line bg-page px-3 py-2 text-[14px] outline-none focus:border-underline"
        >
          {PASSAGE_KINDS.map((value) => (
            <option key={value} value={value}>
              {value === 'read' ? 'Read' : 'Written'}
            </option>
          ))}
        </select>
        <select
          name="tag"
          aria-label="Theme"
          value={tag}
          onChange={(event) => setTag(event.target.value)}
          className="rounded-md border border-line bg-page px-3 py-2 text-[14px] outline-none focus:border-underline"
        >
          {PASSAGE_TAGS.map((value) => (
            <option key={value} value={value}>
              {value[0].toUpperCase() + value.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <textarea
        name="body"
        required
        rows={4}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder="The passage itself. Leave a blank line between paragraphs."
        aria-label="Passage text"
        className="mt-2 block w-full resize-y rounded-md border border-line bg-transparent px-3 py-2 font-serif text-[17px] leading-[1.75] text-ink outline-none placeholder:font-sans placeholder:text-[14px] placeholder:text-label focus:border-underline"
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-[13px] text-muted">
          <input
            type="checkbox"
            name="featured"
            checked={featured}
            onChange={(event) => setFeatured(event.target.checked)}
            className="accent-ink"
          />
          Featured
        </label>
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 rounded-md bg-ink px-4 py-2 text-[14px] text-page transition-opacity hover:opacity-85 disabled:opacity-60"
        >
          {pending ? 'Adding…' : 'New passage'}
        </button>
      </div>

      {state.error && (
        <p role="alert" className="mt-3 text-[13px] text-red-600 dark:text-red-400">
          {state.error}
        </p>
      )}
    </form>
  )
}
