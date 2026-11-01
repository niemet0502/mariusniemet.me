import Image from 'next/image'
import { getRecentTracks, timeAgo, type Track } from '@/lib/music'

export async function Music() {
  const tracks = await getRecentTracks()
  if (tracks.length === 0) return null

  return (
    <section
      aria-labelledby="music-heading"
      className="border-t border-line pt-12"
    >
      <h2 id="music-heading" className="text-[20px] font-normal">
        What I've been listening to
      </h2>
      <p className="mt-2 text-[14px] leading-relaxed text-muted">
        If one thing is 100% sure, it's that I'm always listening to music.
        Here's what I've been playing lately.
      </p>
      <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 min-[440px]:grid-cols-3">
        {tracks.slice(0, 6).map((track) => (
          <li key={`${track.title}-${track.playedAt}`}>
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
      <div className="aspect-square overflow-hidden rounded-md bg-line shadow-[0_2px_8px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.06)] transition duration-300 ease-out group-hover:-translate-y-[3px] group-hover:shadow-[0_10px_24px_rgba(0,0,0,0.12),0_2px_4px_rgba(0,0,0,0.06)]">
        <Image
          src={track.cover}
          alt=""
          width={300}
          height={300}
          className="h-full w-full object-cover"
        />
      </div>
      <p className="mt-3 truncate text-[14px] text-ink">{track.title}</p>
      <p className="truncate text-[13px] text-muted">{track.artist}</p>
      <time dateTime={track.playedAt} className="label mt-1 block">
        {timeAgo(track.playedAt)}
      </time>
    </>
  )

  return track.url ? (
    <a href={track.url} target="_blank" rel="noopener noreferrer" className="group block">
      {body}
    </a>
  ) : (
    <div className="group">{body}</div>
  )
}
