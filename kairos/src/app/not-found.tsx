import { Go } from '@/components/Links'

export default function NotFound() {
  return (
    <section className="tone-ink gutter flex min-h-svh flex-col justify-center gap-8 py-32">
      <h1 className="text-[clamp(28px,8vw,72px)] font-bold leading-[1.4]">ページが見つかりません</h1>
      <p className="soft">URLが変わったか、ページが移動した可能性があります。</p>
      <Go href="/">ホームへ戻る</Go>
    </section>
  )
}
