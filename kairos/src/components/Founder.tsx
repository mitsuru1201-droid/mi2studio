'use client'
import Image from 'next/image'
import chair from '@/assets/img/chair.jpg'
import { founder } from '@/content/site'
import { useLang } from '@/i18n/provider'
import { Reveal } from './Reveal'

export function Portrait({ className }: { className?: string }) {
  const { t } = useLang()
  const real = founder.portrait
  return (
    <figure className={`relative overflow-hidden bg-graphite ${className ?? ''}`}>
      <Image src={real ?? chair} alt={real ? t.ui.portraitAlt : ''} fill sizes="(orientation: portrait) 220vw, 100vw" quality={82} placeholder="blur" className={`object-cover ${real ? '' : 'object-[58%_50%] lg:object-[60%_50%]'}`} />
      {!real && <figcaption className="absolute bottom-0 left-0 bg-ink px-4 py-2.5 text-[13px] leading-snug">{t.ui.portraitSoon}</figcaption>}
    </figure>
  )
}

export function FounderText() {
  const { founder: f } = useLang().t
  return (
    <Reveal>
      <div className="space-y-5">{f.intro.map((t) => <p key={t}>{t}</p>)}</div>
      <p className="my-10 text-[clamp(21px,5.8vw,30px)] font-bold leading-[1.7] lg:text-[clamp(26px,2.2vw,38px)]">
        {f.beliefs.map((b) => <span key={b} className="block">{b}</span>)}
      </p>
      <div className="space-y-5">{f.close.map((t) => <p key={t}>{t}</p>)}</div>
    </Reveal>
  )
}
