'use client'
import { Closing, PageHead } from '@/components/PageHead'
import { Domains } from '@/components/Domains'
import { ServiceBlock } from '@/components/ServiceBlock'
import { services } from '@/content/services'
import { useLang } from '@/i18n/provider'

export default function WhatWeDo() {
  const { t } = useLang()
  return (
    <>
      <PageHead title={['WHAT', 'WE DO']} lead={t.what.lead} />
      <section className="tone-ink gutter pb-24 lg:pb-40"><Domains /></section>
      {services.map((s) => <ServiceBlock key={s.id} s={s} detailed />)}
      <Closing line={t.what.closing} />
    </>
  )
}
