'use client'
import { Closing, PageHead } from '@/components/PageHead'
import { ProjectIndex } from '@/components/ProjectIndex'
import { useLang } from '@/i18n/provider'

export default function Projects() {
  const { t } = useLang()
  return (
    <>
      <PageHead title={['PROJECTS']} lead={t.caseNote} />
      <section className="tone-paper py-20 lg:py-32"><div className="gutter"><ProjectIndex /></div></section>
      <Closing />
    </>
  )
}
