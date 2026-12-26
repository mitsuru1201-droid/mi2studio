'use client'
import { Closing, PageHead } from '@/components/PageHead'
import { ServiceMap } from '@/components/Figures'
import { ServiceBlock } from '@/components/ServiceBlock'
import { services } from '@/content/services'
import { useLang } from '@/i18n/provider'

export default function WhatWeDo() {
  const { t } = useLang()
  return (
    <>
      <PageHead title={['WHAT', 'WE DO']} lead={t.what.lead} />
      <section className="tone-ink gutter pb-24 lg:pb-40"><ServiceMap /></section>
      {services.map((s) => <ServiceBlock key={s.id} s={s} detailed />)}
      <Closing line={t.what.closing} />
    </>
  )
}
