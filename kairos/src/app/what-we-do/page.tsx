import type { Metadata } from 'next'
import { Closing, PageHead } from '@/components/PageHead'
import { ServiceBlock } from '@/components/ServiceBlock'
import { services } from '@/content/services'

export const metadata: Metadata = {
  title: 'WHAT WE DO',
  description: '新規事業開発、ブランド・IP開発、AIマーケティング、クリエイティブ。KAIROSの4つの事業領域と、ご相談いただける内容をご紹介します。',
  alternates: { canonical: '/what-we-do' },
}

export default function WhatWeDo() {
  return (
    <>
      <PageHead title={['WHAT', 'WE DO']} lead="人のつながりを起点に、事業をつくり、ブランドにし、届けて、育てる。4つの領域は別々のメニューではなく、一つの事業の中でつながっています。" />
      <nav aria-label="事業領域" className="tone-ink gutter pb-14 lg:pb-20">
        <ul className="grid sm:grid-cols-2 sm:gap-x-[4vw]">
          {services.map((s) => (
            <li key={s.id} className="border-t hair"><a href={`#${s.id}`} lang="en" className="flex min-h-16 items-center font-bold leading-snug transition-transform duration-500 ease-gate [font-stretch:118%] hover:translate-x-2">{s.title.join(' ')}</a></li>
          ))}
        </ul>
      </nav>
      {services.map((s) => <ServiceBlock key={s.id} s={s} detailed />)}
      <Closing line="どの領域か決まっていなくても、ご相談ください。" />
    </>
  )
}
