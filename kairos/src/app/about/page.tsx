import type { Metadata } from 'next'
import meeting from '@/assets/img/meeting.jpg'
import { Peak, Reach } from '@/components/Figures'
import { Go } from '@/components/Links'
import { Closing, PageHead } from '@/components/PageHead'
import { Lines, Reveal } from '@/components/Reveal'

export const metadata: Metadata = {
  title: 'ABOUT',
  description: 'KAIROSは、人間のつながりから新しいビジネスを生み出すBusiness Creation Brandです。大切にしている考え方と、AIの位置づけについて。',
  alternates: { canonical: '/about' },
}

const links = [
  { from: '人', to: '人', text: '人と人をつなぐ。' },
  { from: '人', to: '企業', text: '人と企業をつなぐ。' },
  { from: '才能', to: '可能性', text: '才能と可能性をつなぐ。' },
]

const words = [
  { en: 'HUMAN', ja: '始まりは、いつも人。', text: '事業の種は、資料の中ではなく人の中にあります。その人が何を見てきて、何を面白いと思うのか。そこから考え始めます。' },
  { en: 'CONNECTION', ja: '違うもの同士を、つなぐ。', text: '異なる業界、異なる才能、異なる価値観。離れているほど、つながったときに今までなかったものが生まれます。' },
  { en: 'CREATIVITY', ja: '組み合わせを、形にする。', text: '創造とは、ゼロから生み出すことだけではありません。出会いに名前と仕組みを与え、事業として動かすことです。' },
]

export default function About() {
  return (
    <>
      <PageHead title={['CREATE', 'THE MOMENT.']} lead="KAIROSは、人と人、企業と才能、アイデアとテクノロジーをつなぎ、新しいビジネスを生み出すブランドです。" image={meeting} alt="コンクリートの壁で出会い、一つになる二筋の光" />

      <section className="tone-paper band">
        <div className="gutter grid gap-14 lg:grid-cols-3 lg:gap-[5vw]">
          {links.map((l, i) => (
            <div key={l.text} className="grid grid-cols-[150px_1fr] items-center gap-7 lg:block">
              <Peak {...l} result="新しいビジネス" delay={i * 0.2} className="mx-auto w-full max-w-[420px] text-[14px] lg:text-[20px]" />
              <p className="text-[clamp(20px,5.4vw,28px)] font-bold leading-[1.5] lg:mt-8 lg:text-center lg:text-[clamp(22px,1.9vw,34px)]">{l.text}</p>
            </div>
          ))}
        </div>
        <Reveal className="gutter mt-24 grid gap-6 lg:mt-36 lg:grid-cols-2 lg:gap-[6vw]">
          <p>異なる人、企業、技術、アイデアを掛け合わせ、新しいビジネスを創造する。そしてAIを活用することで、その可能性を事業化し、販売・集客・収益化まで実現する。</p>
          <p>カイロスは、古代ギリシャ語で「好機」や「決定的な瞬間」を表す言葉。人と人が出会い、何かが動き出す。その瞬間をつくることが、私たちの仕事です。</p>
        </Reveal>
      </section>

      <section className="tone-concrete" aria-label="HUMAN CONNECTION CREATIVITY">
        {words.map((w) => (
          <Reveal key={w.en} className="gutter grid gap-5 border-b hair py-14 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-[5vw] lg:py-24">
            <h2 lang="en" className="display display-xl lg:text-[clamp(64px,7.2vw,146px)]">{w.en}</h2>
            <div><p className="lead">{w.ja}</p><p className="mt-3">{w.text}</p></div>
          </Reveal>
        ))}
      </section>

      <section className="tone-ink grid lg:min-h-svh lg:grid-cols-2">
        <div className="gutter flex flex-col justify-center py-20 lg:py-36">
          <Lines lines={['AI EXTENDS', 'THE HUMAN.']} className="display-lg lg:text-[clamp(38px,3.8vw,78px)]" />
          <Reveal className="mt-10 max-w-[34em] space-y-6">
            <p className="lead">中心にあるのは、人のつながり。AIは、その力を広げる手段です。</p>
            <p className="soft">だからKAIROSは、AIの制作会社でも、広告代理店でもありません。事業をつくる側に立ち、必要な手段としてAIと映像とマーケティングを使います。</p>
            <Go href="/approach" className="pt-4">進め方を見る</Go>
          </Reveal>
        </div>
        <div className="gutter flex items-center justify-center pb-24 lg:py-28"><Reach className="h-auto w-full max-w-[640px]" /></div>
      </section>

      <Closing line="次の瞬間を、一緒につくりませんか。" />
    </>
  )
}
