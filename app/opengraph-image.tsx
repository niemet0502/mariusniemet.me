import { site } from './config'
import { OG_SIZE, renderShareImage } from '@/lib/og'

export const alt = site.name
export const size = OG_SIZE
export const contentType = 'image/png'

export default function Image() {
  return renderShareImage({
    title: `Hi, I’m ${site.name}. I build things, mostly software, and slowly, myself.`,
  })
}
