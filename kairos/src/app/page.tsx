import type { Metadata } from 'next'
import meeting from '@/assets/img/meeting.jpg'
import { ApproachSteps } from '@/components/ApproachFigure'
import { Contact } from '@/components/Contact'
import { ServiceMap } from '@/components/Figures'
import { FounderText, Portrait } from '@/components/Founder'
import { Hero } from '@/components/Hero'
import { Go } from '@/components/Links'
import { Parallax } from '@/components/Parallax'
import { CASE_NOTE } from '@/content/notes'
import { ProjectIndex } from '@/components/ProjectIndex'
import { Lines, Reveal } from '@/components/Reveal'
import { ServiceBlock } from '@/components/ServiceBlock'
import { services } from '@/content/services'
import { founder } from '@/content/site'

export const metadata: Metadata = { alternates: { canonical: '/' } }

export default function Home() {
  return (
    <>
      <Hero />

      <section className="tone-paper band">
        <div className="gutter"><Lines lines={['BUSINESS IS BUILT', 'THROUGH', 'CONNECTIONS.']} className="display-xl lg:text-[clamp(66px,6.9vw,150px)]" /></div>
        <div className="mt-14 grid gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-[4vw]">
          <Parallax src={meeting} alt="コンクリートの壁で出会い、一つになる二筋の光" sizes="(min-width: 64rem) 58vw, 100vw" className="aspect-5/4 lg:col-span-7 lg:aspect-auto lg:min-h-[720px]" />
          <Reveal className="gutter flex flex-col justify-end space-y-6 lg:col-span-5 lg:pl-0">
            <p>新しいビジネスは、いつも人との出会いから始まる。</p>
            <p>一人では生み出せない価値も、異なる才能やアイデアが交わることで、新しい可能性へと変わっていく。</p>
            <p>KAIROSは、人と人、企業と才能、アイデアとテクノロジーをつなぎ、まだ存在しない価値を創造する。</p>
            <p>私たちが大切にしているのは、単なるつながりではない。</p>
            <p className="lead">その先に生まれる、新しい可能性だ。</p>
            <Go href="/about" className="pt-4">KAIROSについて</Go>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="what">
        <div className="tone-ink gutter flex flex-col gap-8 pb-14 pt-24 lg:flex-row lg:items-end lg:justify-between lg:pb-20 lg:pt-44">
          <Lines id="what" lines={['WHAT WE DO']} className="display-xl" />
          <p className="max-w-[25em]">人のつながりを起点に、事業をつくり、ブランドにし、届けて、育てる。AIはその力を広げる手段です。</p>
        </div>
        <div className="tone-ink gutter pb-24 lg:pb-40"><ServiceMap /></div>
        {services.map((s) => <ServiceBlock key={s.id} s={s} />)}
      </section>

      <section className="tone-ink pt-24 lg:pt-44" aria-labelledby="approach">
        <div className="gutter">
          <Lines id="approach" lines={['FROM CONNECTION', 'TO CREATION.']} className="display-xl" />
          <ApproachSteps />
        </div>
      </section>

      <section className="tone-paper band" aria-labelledby="projects">
        <div className="gutter">
          <div className="mb-14 flex flex-col gap-7 lg:mb-20 lg:flex-row lg:items-end lg:justify-between">
            <Lines id="projects" lines={['PROJECTS']} className="display-xl" />
            <p className="soft max-w-[30em] text-[15px]">{CASE_NOTE}</p>
          </div>
          <ProjectIndex />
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

      <Contact />
    </>
  )
}
