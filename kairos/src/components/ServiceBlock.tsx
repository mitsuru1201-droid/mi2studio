'use client'
import type { Service } from '@/content/services'
import { useLang } from '@/i18n/provider'
import { Flow } from './Figures'
import { Parallax } from './Parallax'
import { Lines, Reveal } from './Reveal'

const TONE = { ink: 'tone-ink', silver: 'tone-silver', coal: 'tone-coal' }

function When({ s }: { s: Service }) {
  const { t } = useLang()
  return (
    <div className="mt-12">
      <h3 className="text-[15px] font-bold">{t.what.when}</h3>
      <ul className="mt-3 space-y-2 soft">{t.services[s.id].when.map((w) => <li key={w}>{w}</li>)}</ul>
    </div>
  )
}

export function ServiceBlock({ s, detailed }: { s: Service; detailed?: boolean }) {
  const { t } = useLang()
  const x = t.services[s.id]
  if (s.layout === 'wide')
    return (
      <article id={s.id} className={TONE[s.tone]}>
        <div className="relative">
          <Parallax src={s.image} alt="" sizes="(orientation: portrait) 250vw, 100vw" className="h-[78svh] lg:h-[96svh]" position="6% 50%" />
          <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/25 to-transparent" />
          <div className="gutter absolute inset-x-0 bottom-0"><Lines lines={s.title} className="display-xl" /></div>
        </div>
        <Reveal className="gutter grid gap-10 pb-24 pt-10 lg:grid-cols-[1fr_1.25fr] lg:gap-[6vw] lg:pb-40 lg:pt-14">
          <div>
            <p className="lead max-w-[22em]">{x.summary}</p>
            {detailed && <When s={s} />}
          </div>
          <Flow stages={x.flow} wide />
        </Reveal>
      </article>
    )

  const right = s.layout === 'right'
  return (
    <article id={s.id} className={`${TONE[s.tone]} grid lg:min-h-svh lg:grid-cols-12`}>
      <Parallax src={s.image} alt="" sizes="(orientation: portrait) 220vw, 100vw" className={`h-[64svh] lg:h-auto lg:min-h-svh ${right ? 'lg:order-2 lg:col-span-5' : 'lg:col-span-6'}`} position={right ? '58% 50%' : '50% 50%'} />
      <div className={`gutter flex flex-col justify-between gap-12 py-14 lg:py-28 ${right ? 'lg:col-span-7' : 'lg:col-span-6'}`}>
        <Lines lines={s.title} className="display-lg lg:text-[clamp(38px,3.75vw,76px)]" />
        <Reveal>
          <p className="lead max-w-[22em]">{x.summary}</p>
          <div className="mt-9 max-w-[560px]"><Flow stages={x.flow} /></div>
          {detailed && <When s={s} />}
        </Reveal>
      </div>
    </article>
  )
}
