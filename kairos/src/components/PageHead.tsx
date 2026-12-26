'use client'
import type { StaticImageData } from 'next/image'
import { useLang } from '@/i18n/provider'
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

export function Closing({ line, type }: { line?: string; type?: string }) {
  const { t } = useLang()
  return (
    <section className="tone-paper band">
      <div className="gutter flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
        <p className="max-w-[14em] text-[clamp(26px,7.4vw,42px)] font-bold leading-[1.45] lg:text-[clamp(38px,3.6vw,68px)]">{line ?? t.ui.closing}</p>
        <ContactLink type={type} />
      </div>
    </section>
  )
}

export function ContactLink({ type, children }: { type?: string; children?: string }) {
  const { t, to } = useLang()
  return <Go href={to('/contact') + (type ? `?type=${encodeURIComponent(type)}` : '')} className="shrink-0">{children ?? t.ui.cta}</Go>
}
