import Image from 'next/image'
import { now, type NowItem } from '@/content/now'

// Music isn't a row here: the Spotify section below the intro covers it.
export function RightNow() {
  const rows: { label: string; item?: NowItem }[] = [
    { label: 'Reading', item: now.reading },
    { label: 'Watching', item: now.watching },
    { label: 'Making', item: now.making },
  ]
  const visible = rows.filter(
    (row): row is { label: string; item: NowItem } => Boolean(row.item),
  )
  if (visible.length === 0) return null

  return (
    <section aria-labelledby="right-now-heading">
      <h2
        id="right-now-heading"
        className="text-[20px] leading-tight font-normal tracking-[-0.01em] text-ink"
      >
        Right now
      </h2>
      <ul className="mt-5 divide-y divide-line border-t border-line">
        {visible.map(({ label, item }) => (
          <li key={label}>
            <Row label={label} item={item} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function Row({ label, item }: { label: string; item: NowItem }) {
  const body = (
    <>
      <span className="text-[15px] text-muted">{label}</span>
      <span className="flex min-w-0 items-center gap-3">
        <span className="relative size-10 shrink-0 overflow-hidden rounded-[3px] bg-line shadow-[0_1px_2px_rgba(0,0,0,0.12)]">
          {item.cover && (
            <Image
              src={item.cover}
              alt=""
              fill
              sizes="40px"
              className={`object-cover ${
                item.coverPosition === 'top'
                  ? 'object-top'
                  : item.coverPosition === 'bottom'
                    ? 'object-bottom'
                    : 'object-center'
              }`}
            />
          )}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[15px] leading-snug text-ink transition-colors group-hover:text-muted">
            {item.title}
          </span>
          {item.subtitle && (
            <span className="block truncate text-[13px] leading-snug text-muted">
              {item.subtitle}
            </span>
          )}
        </span>
      </span>
    </>
  )

  const className =
    'grid grid-cols-[88px_minmax(0,1fr)] items-center gap-4 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]'

  return item.url ? (
    <a
      href={item.url}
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
