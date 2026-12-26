import Image from 'next/image'
import chair from '@/assets/img/chair.jpg'
import { founder } from '@/content/site'
import { Reveal } from './Reveal'

export function Portrait({ className }: { className?: string }) {
  const real = founder.portrait
  return (
    <figure className={`relative overflow-hidden bg-graphite ${className ?? ''}`}>
      <Image src={real ?? chair} alt={real ? founder.portraitAlt : ''} fill sizes="(orientation: portrait) 220vw, 100vw" quality={82} placeholder="blur" className={`object-cover ${real ? '' : 'object-[58%_50%] lg:object-[60%_50%]'}`} />
      {!real && <figcaption className="absolute bottom-0 left-0 bg-ink px-4 py-2.5 text-[13px] leading-snug">本人のポートレートは準備中です</figcaption>}
    </figure>
  )
}

export function FounderText() {
  return (
    <Reveal>
      <div className="space-y-5">{founder.intro.map((t) => <p key={t}>{t}</p>)}</div>
      <p className="my-10 text-[clamp(21px,5.8vw,30px)] font-bold leading-[1.7] lg:text-[clamp(26px,2.2vw,38px)]">
        {founder.beliefs.map((b) => <span key={b} className="block">{b}</span>)}
      </p>
      <div className="space-y-5">{founder.close.map((t) => <p key={t}>{t}</p>)}</div>
    </Reveal>
  )
}
