'use client'
import meet from '@/assets/img/meet.jpg'
import { Contact } from '@/components/Contact'
import { Domains } from '@/components/Domains'
import { Flow } from '@/components/Figures'
import { STAGES } from '@/content/approach'
import { FounderText, Portrait } from '@/components/Founder'
import { Hero } from '@/components/Hero'
import { Go } from '@/components/Links'
import { Parallax } from '@/components/Parallax'
import { useLang } from '@/i18n/provider'
import { Partners } from '@/components/Partners'
import { ProjectIndex } from '@/components/ProjectIndex'
import { Lines, Reveal } from '@/components/Reveal'
import { Words } from '@/components/Words'
import { founder } from '@/content/site'

export default function Home({ connected }: { connected: boolean }) {
  const { t, to } = useLang()
  const h = t.home
  return (
    <>
      <Hero />

      <section className="tone-coal band">
        <div className="gutter"><Lines lines={['FERVOR STARTS', 'WITH ONE', 'PERSON.']} className="display-xl lg:text-[clamp(66px,6.9vw,150px)]" /></div>
        <div className="mt-14 grid gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-[4vw]">
          <Parallax src={meet} alt="" sizes="(min-width: 64rem) 58vw, 100vw" className="aspect-5/4 lg:col-span-7 lg:aspect-auto lg:min-h-[720px]" />
          <Reveal className="gutter flex flex-col justify-end space-y-6 lg:col-span-5 lg:pl-0">
            {h.intro.map((x) => <p key={x}>{x}</p>)}
            <p className="lead">{h.strong}</p>
            <Go href={to('/about')} className="pt-4">{h.cta}</Go>
          </Reveal>
        </div>
      </section>

      <Words brief />

      <section aria-labelledby="what">
        <div className="tone-ink gutter flex flex-col gap-8 pb-14 pt-24 lg:flex-row lg:items-end lg:justify-between lg:pb-20 lg:pt-44">
          <Lines id="what" lines={['WHAT WE DO']} className="display-xl" />
          <p className="lead max-w-[24em]">{h.what}</p>
        </div>
        <div className="tone-ink gutter pb-24 lg:pb-40">
          <Domains base={to('/what-we-do')} />
          <Go href={to('/what-we-do')} className="mt-12">{t.what.more}</Go>
        </div>
      </section>

      <section className="tone-silver band" aria-labelledby="approach">
        <div className="gutter">
          <Lines id="approach" lines={['FROM CONNECTION', 'TO CREATION.']} className="display-xl" />
          <Reveal className="mt-14 lg:mt-20"><Flow wide stages={STAGES.map((step, i) => ({ step, items: [t.approach.steps[i].line] }))} /></Reveal>
          <Go href={to('/approach')} className="mt-12">{t.about.aiCta}</Go>
        </div>
      </section>

      <section className="tone-coal band" aria-labelledby="projects">
        <div className="gutter">
          <div className="mb-14 flex flex-col gap-7 lg:mb-20 lg:flex-row lg:items-end lg:justify-between">
            <Lines id="projects" lines={['PROJECTS']} className="display-xl" />
            <p className="soft max-w-[30em] text-[15px]">{t.caseNote}</p>
          </div>
          <ProjectIndex compact />
        </div>
      </section>

      <section className="tone-ink grid lg:grid-cols-2" aria-labelledby="founder">
        <Portrait className="h-[88svh] lg:h-auto lg:min-h-svh" />
        <div className="gutter flex flex-col justify-center py-16 lg:py-32">
          <Lines id="founder" lines={['THE PERSON', 'BEHIND KAIROS.']} className="display-lg lg:text-[clamp(38px,3.7vw,76px)]" />
          <p lang="en" className="mb-12 mt-8 font-bold leading-snug [font-stretch:118%]">{founder.name}<br /><span className="soft font-medium">{founder.title}</span></p>
          <div className="max-w-[36em]"><FounderText /></div>
        </div>
      </section>

      <Partners />

      <Contact connected={connected} />
    </>
  )
}
