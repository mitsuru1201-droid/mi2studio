import type { Metadata } from 'next'
import { Closing, PageHead } from '@/components/PageHead'
import { ProjectIndex } from '@/components/ProjectIndex'
import { CASE_NOTE } from '@/content/notes'

export const metadata: Metadata = {
  title: 'PROJECTS',
  description: 'インフルエンサーブランド、AIドラマ、ファッション・美容、AI活用、戦略的パートナーシップ。KAIROSが取り組むプロジェクトの領域。',
  alternates: { canonical: '/projects' },
}

export default function Projects() {
  return (
    <>
      <PageHead title={['PROJECTS']} lead={CASE_NOTE} />
      <section className="tone-paper py-20 lg:py-32"><div className="gutter"><ProjectIndex /></div></section>
      <Closing />
    </>
  )
}
