'use client'

import { useEffect, useState } from 'react'

const RESET_AFTER_MS = 2000

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timeout = setTimeout(() => setCopied(false), RESET_AFTER_MS)
    return () => clearTimeout(timeout)
  }, [copied])

  async function copy() {
    if (await writeToClipboard(email)) setCopied(true)
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        title={copied ? 'Copied' : 'Copy email'}
        className="-m-1 flex cursor-pointer items-center gap-2 p-1 transition-colors hover:text-ink"
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
        <span>{email}</span>
      </button>
      <span role="status" className="sr-only">
        {copied ? 'Email copied to clipboard' : ''}
      </span>
    </>
  )
}

async function writeToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Clipboard API blocked (embedded frames, older browsers): use the legacy path.
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    textarea.remove()
    return ok
  }
}

const iconProps = {
  className: 'size-[15px]',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

function CopyIcon() {
  return (
    <svg {...iconProps}>
      <rect x="8" y="8" width="13" height="13" rx="2.5" />
      <path d="M16 8V5.5A2.5 2.5 0 0 0 13.5 3h-8A2.5 2.5 0 0 0 3 5.5v8A2.5 2.5 0 0 0 5.5 16H8" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg {...iconProps}>
      <path d="M4.5 12.5l5 5L19.5 7" />
    </svg>
  )
}
