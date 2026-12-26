'use client'
import { ApproachSteps } from '@/components/ApproachFigure'
import { Closing, PageHead } from '@/components/PageHead'
import { useLang } from '@/i18n/provider'

export default function Approach() {
  const { t } = useLang()
  return (
    <>
      <PageHead title={['FROM CONNECTION', 'TO CREATION.']} lead={t.approach.lead} />
      <section className="tone-ink gutter" aria-label={t.approach.section}><ApproachSteps detailed /></section>
      <Closing line={t.approach.closing} />
    </>
  )
}
