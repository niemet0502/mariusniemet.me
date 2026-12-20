'use client'

import { useFormStatus } from 'react-dom'
import { createPostAction } from '../actions'

function Submit() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="shrink-0 rounded-md bg-ink px-4 py-2 text-[14px] text-page transition-opacity hover:opacity-85 disabled:opacity-60"
    >
      {pending ? 'Creating…' : 'New post'}
    </button>
  )
}

export function NewPostForm() {
  return (
    <form action={createPostAction} className="flex gap-2">
      <input
        name="title"
        placeholder="Working title"
        aria-label="Title of the new post"
        autoComplete="off"
        className="min-w-0 flex-1 rounded-md border border-line bg-transparent px-3 py-2 text-[15px] outline-none placeholder:text-label focus:border-underline"
      />
      <Submit />
    </form>
  )
}
