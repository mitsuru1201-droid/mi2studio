import { Shell, baseMetadata } from '@/components/Shell'
import { Go } from '@/components/Links'

export const metadata = { ...baseMetadata('ja'), title: '404', robots: { index: false } }

/** どの言語で来たか分からないので、日本語と英語を並べる */
export default function NotFound() {
  return (
    <Shell lang="ja">
      <section className="tone-ink gutter flex min-h-svh flex-col justify-center gap-8 py-32">
        <h1 className="text-[clamp(28px,8vw,72px)] font-bold leading-[1.4]">ページが見つかりません<span lang="en" className="block text-[0.6em]">Page not found</span></h1>
        <p className="soft">URLが変わったか、ページが移動した可能性があります。</p>
        <Go href="/">ホームへ戻る</Go>
        <Go href="/en">Go to the English home page</Go>
      </section>
    </Shell>
  )
}
