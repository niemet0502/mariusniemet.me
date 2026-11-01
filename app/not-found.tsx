import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="text-[15px] leading-[1.65] text-body">
      <p className="font-medium text-ink">Nothing here.</p>
      <p className="mt-[14px]">
        This page doesn't exist, or it wandered off.{' '}
        <Link href="/" className="text-ink underline decoration-underline underline-offset-[3px] hover:text-muted">
          Go home
        </Link>
        .
      </p>
    </section>
  )
}
