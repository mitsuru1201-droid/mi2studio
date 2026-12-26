import type { Metadata } from 'next'
import { Closing, PageHead } from '@/components/PageHead'
import { ServiceMap } from '@/components/Figures'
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
      <section className="tone-ink gutter pb-24 lg:pb-40"><ServiceMap /></section>
      {services.map((s) => <ServiceBlock key={s.id} s={s} detailed />)}
      <Closing line="どの領域か決まっていなくても、ご相談ください。" />
    </>
  )
}
