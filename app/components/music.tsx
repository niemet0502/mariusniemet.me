import Image from 'next/image'
import { getRecentTracks, timeAgo, TRACK_COUNT, type Track } from '@/lib/music'

/** `separated` draws a line above the section, for when nothing above it ends with one. */
export async function Music({ separated = false }: { separated?: boolean }) {
  const tracks = await getRecentTracks()
  if (tracks.length === 0) return null

  return (
    <section
      aria-labelledby="music-heading"
      className={separated ? 'border-t border-line pt-12' : undefined}
    >
      <h2
        id="music-heading"
        className="section-title"
      >
        What I've been listening to
      </h2>
      <p className="mt-2 text-[15px] text-muted">
        Recently played, straight from Spotify.
      </p>
      <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-8 min-[440px]:grid-cols-3 sm:grid-cols-5">
        {tracks.slice(0, TRACK_COUNT).map((track) => (
          <li key={`${track.title}-${track.playedAt}`} className="min-w-0">
            <TrackCard track={track} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function TrackCard({ track }: { track: Track }) {
  const body = (
    <>
      <div className="aspect-square overflow-hidden rounded-[2px] bg-line shadow-[0_8px_16px_-6px_rgba(0,0,0,0.18),0_2px_4px_rgba(0,0,0,0.06)] transition duration-300 ease-out group-hover:-translate-y-[3px] group-hover:shadow-[0_14px_24px_-8px_rgba(0,0,0,0.25),0_2px_4px_rgba(0,0,0,0.06)]">
        <Image
          src={track.cover}
          alt=""
          width={300}
          height={300}
          sizes="(min-width: 640px) 130px, (min-width: 440px) 33vw, 50vw"
          className="h-full w-full object-cover"
        />
      </div>
      <p className="mt-3 truncate text-[14px] leading-snug text-ink">
        {track.title}
      </p>
      <p className="truncate text-[13px] leading-snug text-muted">
        {track.artist}
      </p>
      <time dateTime={track.playedAt} className="label mt-1.5 block">
        {timeAgo(track.playedAt)}
      </time>
    </>
  )

  return track.url ? (
    <a
      href={track.url}
      target="_blank"
      rel="noopener noreferrer"
      title={`${track.title} — ${track.artist}`}
      className="group block hover:text-inherit"
    >
      {body}
    </a>
  ) : (
    <div className="group">{body}</div>
  )
}
