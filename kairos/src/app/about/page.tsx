import type { Metadata } from 'next'
import door from '@/assets/img/door.jpg'
import meeting from '@/assets/img/meeting.jpg'
import { Go } from '@/components/Links'
import { Closing, PageHead } from '@/components/PageHead'
import { Parallax } from '@/components/Parallax'
import { Lines, Reveal } from '@/components/Reveal'

export const metadata: Metadata = {
  title: 'ABOUT',
  description: 'KAIROSは、人間のつながりから新しいビジネスを生み出すBusiness Creation Brandです。大切にしている考え方と、AIの位置づけについて。',
  alternates: { canonical: '/about' },
}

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
        <Reveal className="gutter grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-[7vw]">
          <p className="text-[clamp(27px,7.8vw,44px)] font-bold leading-[1.5] lg:text-[clamp(40px,3.9vw,74px)]">人と人をつなぐ。<br />人と企業をつなぐ。<br />才能と可能性をつなぐ。</p>
          <div className="space-y-6 self-end">
            <p>異なる人、企業、技術、アイデアを掛け合わせ、新しいビジネスを創造する。そしてAIを活用することで、その可能性を事業化し、販売・集客・収益化まで実現する。</p>
            <p>カイロスは、古代ギリシャ語で「好機」や「決定的な瞬間」を表す言葉。人と人が出会い、何かが動き出す。その瞬間をつくることが、私たちの仕事です。</p>
          </div>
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
            <p className="soft">誰と誰が組めば面白いか。それを決めるのは人です。決まった構想を、早く試し、広く届け、売れる仕組みにする。そこでAIが力を発揮します。</p>
            <p className="soft">だからKAIROSは、AIの制作会社でも、広告代理店でもありません。事業をつくる側に立ち、必要な手段としてAIと映像とマーケティングを使います。</p>
            <Go href="/approach" className="pt-4">進め方を見る</Go>
          </Reveal>
        </div>
        <Parallax src={door} alt="コンクリートの通路の先に開いた、明るい出口" sizes="(orientation: portrait) 240vw, 100vw" className="h-[70svh] lg:h-auto" />
      </section>

      <Closing line="次の瞬間を、一緒につくりませんか。" />
    </>
  )
}
