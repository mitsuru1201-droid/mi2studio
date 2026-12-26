'use client'
import { Peak } from '@/components/Figures'
import { Go } from '@/components/Links'
import { Closing, PageHead } from '@/components/PageHead'
import { Parallax } from '@/components/Parallax'
import { Reveal } from '@/components/Reveal'
import { projects, type ProjectSlug } from '@/content/projects'
import { useLang } from '@/i18n/provider'

function Items({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h2 className="text-[clamp(22px,2vw,32px)] font-bold leading-snug">{title}</h2>
      <ul className="mt-6 border-b hair">{items.map((v) => <li key={v} className="border-t hair py-4 font-bold leading-snug">{v}</li>)}</ul>
    </div>
  )
}

export default function Project({ slug }: { slug: ProjectSlug }) {
  const { lang, t, to } = useLang()
  const i = projects.findIndex((x) => x.slug === slug)
  const p = projects[i]
  const x = t.projects[slug]
  const next = projects[(i + 1) % projects.length]
  return (
    <>
      <PageHead title={[p.title]} lead={x.summary} image={p.image} alt={x.alt} />
      <section className="tone-paper band">
        <div className="gutter mb-24 lg:mb-36"><Peak {...x.link} className="mx-auto max-w-[720px] text-[18px] lg:text-[clamp(22px,2vw,32px)]" /></div>
        <Reveal className="gutter grid gap-16 lg:grid-cols-2 lg:gap-[6vw]">
          <Items title={t.project.value} items={x.value} />
          <Items title={t.project.scope} items={x.scope} />
        </Reveal>
      </section>
      <section className="tone-concrete band" aria-labelledby="cases">
        <div className="gutter">
          <h2 id="cases" className="text-[clamp(26px,3vw,48px)] font-bold leading-snug">{t.project.cases}</h2>
          {p.cases.length === 0 ? (
            <p className="mt-5 max-w-[34em]">{t.project.none}</p>
          ) : (
            <div className="mt-12 space-y-24">
              {p.cases.map(({ id, client, year, image, text }) => {
                const c = text[lang]
                return (
                  <article key={id} className="grid gap-8 lg:grid-cols-2 lg:gap-[5vw]">
                    <Parallax src={image} alt={c.alt} sizes="(min-width: 64rem) 46vw, 100vw" className="aspect-4/3" />
                    <div>
                      <h3 className="lead">{c.title}</h3>
                      {(client || year) && <p className="mt-1">{[client, year].filter(Boolean).join(' / ')}</p>}
                      <p className="mt-5">{c.summary}</p>
                      <dl className="mt-6 space-y-4">
                        <div><dt className="font-bold">{t.project.value}</dt><dd>{c.value.join(' / ')}</dd></div>
                        <div><dt className="font-bold">{t.project.scope}</dt><dd>{c.scope.join(' / ')}</dd></div>
                      </dl>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
          <Go href={to(`/projects/${next.slug}`)} className="mt-16">{t.project.next + next.title}</Go>
        </div>
      </section>
      <Closing type={p.inquiry} />
    </>
  )
}
