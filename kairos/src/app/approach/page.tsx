import type { Metadata } from 'next'
import { ApproachSteps } from '@/components/ApproachFigure'
import { Closing, PageHead } from '@/components/PageHead'

export const metadata: Metadata = {
  title: 'OUR APPROACH',
  description: 'DISCOVER、CONNECT、CREATE、GROW。可能性の発見から、つなぎ、事業化し、AIとマーケティングで成長させるまで。KAIROSの4つの進め方。',
  alternates: { canonical: '/approach' },
}

export default function Approach() {
  return (
    <>
      <PageHead title={['FROM CONNECTION', 'TO CREATION.']} lead="点を見つけ、線でつなぎ、形にして、増やしていく。出会いを事業に変えるまでの4つの段階です。" />
      <section className="tone-ink gutter" aria-label="4つの段階"><ApproachSteps detailed /></section>
      <Closing line="今いる段階から、ご一緒します。" />
    </>
  )
}
