'use client'
import meet from '@/assets/img/meet.jpg'
import { Peak, Reach } from '@/components/Figures'
import { Go } from '@/components/Links'
import { Closing, PageHead } from '@/components/PageHead'
import { Lines, Reveal } from '@/components/Reveal'
import { Words } from '@/components/Words'
import { useLang } from '@/i18n/provider'

export default function About() {
  const { t, to } = useLang()
  const a = t.about
  return (
    <>
      <PageHead title={['CREATE', 'THE MOMENT.']} lead={a.lead} image={meet} />

      <section className="tone-coal band">
        <div className="gutter grid gap-14 lg:grid-cols-3 lg:gap-[5vw]">
          {a.links.map((l, i) => (
            <div key={l.text} className="grid grid-cols-[150px_1fr] items-center gap-7 lg:block">
              <Peak from={l.from} to={l.to} result={a.result} delay={i * 0.2} className="mx-auto w-full max-w-[420px] text-[14px] lg:text-[20px]" />
              <p className="text-[clamp(20px,5.4vw,28px)] font-bold leading-[1.5] lg:mt-8 lg:text-center lg:text-[clamp(22px,1.9vw,34px)]">{l.text}</p>
            </div>
          ))}
        </div>
        <Reveal className="gutter mt-24 grid gap-6 lg:mt-36 lg:grid-cols-2 lg:gap-[6vw]">
          {a.body.map((x) => <p key={x}>{x}</p>)}
        </Reveal>
      </section>

      <Words />

      <section className="tone-ink grid lg:min-h-svh lg:grid-cols-2">
        <div className="gutter flex flex-col justify-center py-20 lg:py-36">
          <Lines lines={['AI EXTENDS', 'THE HUMAN.']} className="display-lg lg:text-[clamp(38px,3.8vw,78px)]" />
          <Reveal className="mt-10 max-w-[34em] space-y-6">
            <p className="lead">{a.aiLead}</p>
            <p className="soft">{a.aiText}</p>
            <Go href={to('/approach')} className="pt-4">{a.aiCta}</Go>
          </Reveal>
        </div>
        <div className="gutter flex items-center justify-center pb-24 lg:py-28"><Reach className="h-auto w-full max-w-[640px]" /></div>
      </section>

      <Closing line={a.closing} />
    </>
  )
}
