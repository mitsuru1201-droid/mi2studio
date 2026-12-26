import type { StaticImageData } from 'next/image'
import { Go } from './Links'
import { Parallax } from './Parallax'
import { Lines } from './Reveal'

export function PageHead({ title, lead, image, alt = '' }: { title: string[]; lead: string; image?: StaticImageData; alt?: string }) {
  return (
    <section className="tone-ink">
      <div className="gutter grid items-end gap-8 pb-12 pt-36 lg:grid-cols-[1.7fr_1fr] lg:gap-[5vw] lg:pb-16 lg:pt-52">
        <Lines as="h1" lines={title} className="display-xl" />
        <p className="max-w-[26em] lg:pb-1">{lead}</p>
      </div>
      {image && <Parallax src={image} alt={alt} sizes="(orientation: portrait) 200vw, 100vw" preload className="h-[56svh] lg:h-[78svh]" />}
    </section>
  )
}

export function Closing({ line = '構想がまだ言葉になっていなくても、構いません。', type }: { line?: string; type?: string }) {
  return (
    <section className="tone-paper band">
      <div className="gutter flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
        <p className="max-w-[14em] text-[clamp(26px,7.4vw,42px)] font-bold leading-[1.45] lg:text-[clamp(38px,3.6vw,68px)]">{line}</p>
        <ContactLink type={type} />
      </div>
    </section>
  )
}

function ContactLink({ type }: { type?: string }) {
  return <Go href={type ? `/contact?type=${encodeURIComponent(type)}` : '/contact'} className="shrink-0">相談してみる</Go>
}
