import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Peak } from '@/components/Figures'
import { Go } from '@/components/Links'
import { Closing, PageHead } from '@/components/PageHead'
import { Parallax } from '@/components/Parallax'
import { Reveal } from '@/components/Reveal'
import { projects } from '@/content/projects'

type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = projects.find((x) => x.slug === slug)
  return p ? { title: p.title, description: p.summary, alternates: { canonical: `/projects/${slug}` } } : {}
}

function Items({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h2 className="text-[clamp(22px,2vw,32px)] font-bold leading-snug">{title}</h2>
      <ul className="mt-6 border-b hair">{items.map((x) => <li key={x} className="border-t hair py-4 font-bold leading-snug">{x}</li>)}</ul>
    </div>
  )
}

export default async function Project({ params }: Props) {
  const { slug } = await params
  const i = projects.findIndex((x) => x.slug === slug)
  if (i < 0) notFound()
  const p = projects[i]
  const next = projects[(i + 1) % projects.length]
  return (
    <>
      <PageHead title={[p.title]} lead={p.summary} image={p.image} alt={p.alt} />
      <section className="tone-paper band">
        <div className="gutter mb-24 lg:mb-36"><Peak {...p.link} className="mx-auto max-w-[720px] text-[18px] lg:text-[clamp(22px,2vw,32px)]" /></div>
        <Reveal className="gutter grid gap-16 lg:grid-cols-2 lg:gap-[6vw]">
          <Items title="提供する価値" items={p.value} />
          <Items title="担当する範囲" items={p.scope} />
        </Reveal>
      </section>
      <section className="tone-concrete band" aria-labelledby="cases">
        <div className="gutter">
          <h2 id="cases" className="text-[clamp(26px,3vw,48px)] font-bold leading-snug">事例</h2>
          {p.cases.length === 0 ? (
            <p className="mt-5 max-w-[34em]">掲載できる事例は、まだありません。公開の許可をいただいたものから、ここに追加します。</p>
          ) : (
            <div className="mt-12 space-y-24">
              {p.cases.map((c) => (
                <article key={c.title} className="grid gap-8 lg:grid-cols-2 lg:gap-[5vw]">
                  <Parallax src={c.image} alt={c.alt} sizes="(min-width: 64rem) 46vw, 100vw" className="aspect-4/3" />
                  <div>
                    <h3 className="lead">{c.title}</h3>
                    {(c.client || c.year) && <p className="mt-1">{[c.client, c.year].filter(Boolean).join('、')}</p>}
                    <p className="mt-5">{c.summary}</p>
                    <dl className="mt-6 space-y-4">
                      <div><dt className="font-bold">提供した価値</dt><dd>{c.value.join('、')}</dd></div>
                      <div><dt className="font-bold">担当範囲</dt><dd>{c.scope.join('、')}</dd></div>
                    </dl>
                  </div>
                </article>
              ))}
            </div>
          )}
          <Go href={`/projects/${next.slug}`} className="mt-16">{`次の領域：${next.title}`}</Go>
        </div>
      </section>
      <Closing type={p.inquiry} />
    </>
  )
}
