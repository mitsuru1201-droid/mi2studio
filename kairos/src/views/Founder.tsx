'use client'
import { FounderText, Portrait } from '@/components/Founder'
import { Go } from '@/components/Links'
import { Closing } from '@/components/PageHead'
import { Partners } from '@/components/Partners'
import { Lines } from '@/components/Reveal'
import { founder } from '@/content/site'
import { useLang } from '@/i18n/provider'

export default function Founder() {
  const { t, to } = useLang()
  return (
    <>
      <section className="tone-ink">
        <div className="gutter pb-10 pt-36 lg:pb-14 lg:pt-48">
          <Lines as="h1" lines={['OBA', 'MITSURU']} className="text-[clamp(40px,14.2vw,120px)] lg:text-[clamp(110px,13vw,270px)]" />
        </div>
        <div className="grid lg:grid-cols-12">
          <Portrait className="h-[92svh] lg:col-span-7 lg:h-auto lg:min-h-[112svh]" />
          <div className="gutter flex flex-col justify-end py-16 lg:col-span-5 lg:py-24">
            <p lang="en" className="mb-10 font-bold leading-snug [font-stretch:118%]">{founder.title}<br /><span className="soft font-medium">THE PERSON BEHIND KAIROS.</span></p>
            <FounderText />
            <Go href={to('/about')} className="mt-12">{t.founder.cta}</Go>
          </div>
        </div>
      </section>
      <Partners />
      <Closing line={t.founder.closing} />
    </>
  )
}
