import Image from 'next/image'
import { getBlogPosts } from './blog/utils'
import { site } from './config'
import { Music } from './components/music'
import { RightNow } from './components/right-now'
import { LatestPosts } from './components/latest-posts'

export default function Home() {
  const posts = getBlogPosts()

  return (
    <>
      <section>
        <div className="size-[88px] overflow-hidden rounded-full border border-line bg-line">
          <Image
            src="/images/vincent.webp"
            alt={`Portrait of ${site.name}`}
            width={88}
            height={88}
            preload
            // The photo has white margins; zoom in around the face.
            className="size-full origin-[50%_40%] scale-125 object-cover"
          />
        </div>
        <h1 className="title-shine mt-8 text-[clamp(24px,6.5vw,28px)] leading-[1.15] font-bold tracking-[-0.025em]">
          Hi, I’m {site.name}. I build things, mostly software, and slowly,
          myself.
        </h1>
        <div className="mt-8 flex flex-col gap-[14px] text-[15px] leading-[1.65] text-body">
          <p>
            Not everyone who wanders is lost, but I might be. I don't know exactly
            where I'm going right now, and I'm learning to be okay with that.
            While I figure it out, I'm going back to studying and writing down
            whatever I'm thinking about.
          </p>
          {/* <p>
            In the meantime, I'm also trying to build something of my own:{' '}
            <a
              href={site.company.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline decoration-underline underline-offset-[3px] hover:text-muted"
            >
              {site.company.name}&nbsp;↗
            </a>
            . It's early, uncertain, and probably the most honest bet I've made.
          </p> */}
          <p>
            If there are articles below, I found my way back to writing. If not,
            I'm still somewhere in the abyss, looking for the light.
          </p>
        </div>
      </section>

      <RightNow />

      <LatestPosts posts={posts} limit={5} />

      {/* The Writings list ends with a line; without it, the music section draws its own. */}
      <Music separated={posts.length === 0} />
    </>
  )
}
