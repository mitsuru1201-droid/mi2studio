'use client'
import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { partners, partnerSlots } from '@/content/partners'
import { useLang } from '@/i18n/provider'
import { ContactLink } from './PageHead'
import { Lines, Reveal } from './Reveal'

const CARD = 'grid grid-cols-[42%_minmax(0,1fr)] items-start gap-5 sm:grid-cols-1 sm:gap-0'
// 1人だけのときは、写真も文字も大きく見せる
const SOLO = 'grid items-start gap-8 sm:grid-cols-2 sm:gap-[4vw]'
const NAME = 'display normal-case! text-[clamp(17px,4.9vw,24px)] leading-[1.1] wrap-anywhere sm:mt-6 lg:text-[clamp(24px,2vw,40px)]'
const SOLO_NAME = 'display normal-case! text-[clamp(40px,12vw,64px)] wrap-anywhere lg:text-[clamp(64px,6vw,120px)]'

/** 文の途中ではなく、文と文の間で改行させる */
function Phrases({ of }: { of: string[] }) {
  return of.map((s) => <span key={s} className="inline-block">{s}&nbsp;</span>)
}

/** 掲載する人がいない間は、欄ごと出さない（確認用ページだけ空の枠を出す） */
export function Partners() {
  const { lang, t } = useLang()
  const p = t.partners
  if (!partners.length && !partnerSlots) return null
  const solo = partners.length === 1
  return (
    <section className="tone-concrete band" aria-labelledby="partners">
      <div className="gutter">
        <div className="mb-14 flex flex-col gap-7 lg:mb-20 lg:flex-row lg:items-end lg:justify-between">
          <Lines id="partners" lines={['BUSINESS', 'PARTNERS']} className="display-xl" />
          <p className="lead max-w-[24em]">{p.lead}</p>
        </div>
        <ul className={`grid gap-x-[2.4vw] gap-y-10 lg:gap-y-20 ${solo ? '' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
          {partners.map((x, i) => {
            const me = x.text[lang]
            return (
              <li key={x.id}>
                <Reveal delay={(i % 3) * 0.1} className={solo ? SOLO : CARD}>
                  <div className="relative aspect-4/5 w-full overflow-hidden bg-graphite">
                    <Image src={x.portrait} alt={me.name ?? x.name} fill sizes={solo ? '(min-width: 40rem) 48vw, 100vw' : '(min-width: 64rem) 32vw, (min-width: 40rem) 48vw, 42vw'} quality={82} placeholder="blur" className="object-cover grayscale" />
                  </div>
                  <div className="min-w-0 wrap-anywhere">
                    <h3 lang="en" className={solo ? SOLO_NAME : NAME}>{x.name}</h3>
                    {(me.name || x.company) && (
                      <p className={`mt-2 flex flex-wrap gap-x-[1em] font-bold ${solo ? 'text-[18px]' : 'text-[14px]'}`}>
                        {me.name && <span>{me.name}</span>}
                        {x.company && <span lang="en">{x.company}</span>}
                      </p>
                    )}
                    <p className={`border-t border-ink/30 ${solo ? 'mt-6 pt-6' : 'mt-3 pt-3'}`}>
                      <span className={`inline-block bg-ink font-bold leading-none text-paper ${solo ? 'px-4 py-3 text-[22px] lg:text-[26px]' : 'px-2.5 py-2 text-[14px]'}`}>{t.services[x.area].role}</span>
                    </p>
                    <p className={`font-bold ${solo ? 'mt-5 text-[clamp(20px,5.4vw,26px)] leading-[1.55] lg:text-[clamp(24px,2vw,36px)]' : 'mt-3 text-[15px] leading-[1.7]'}`}><Phrases of={me.lead} /></p>
                    {me.proof && <p className={`font-bold ${solo ? 'mt-6 text-[17px] leading-[1.8] lg:text-[19px]' : 'mt-3 text-[14px] leading-[1.7]'}`}><Phrases of={me.proof} /></p>}
                    <p className={solo ? 'mt-4 max-w-[34em] leading-[1.9]' : 'mt-3 text-[14px] leading-[1.75]'}>{me.bio}</p>
                    {me.note && <p className={`text-[13px] leading-[1.6] ${solo ? 'mt-6' : 'mt-3'}`}>{me.note}</p>}
                    {x.href && (
                      <a href={x.href} target="_blank" rel="noopener noreferrer" aria-label={`${me.name ?? x.name} ${p.link}`} className="mt-2 inline-flex min-h-11 items-center gap-2 text-[14px] font-bold underline underline-offset-4">
                        {p.link}<ArrowUpRight aria-hidden className="size-4" />
                      </a>
                    )}
                    {solo && <div className="mt-8"><ContactLink type="Partnership">{p.ask}</ContactLink></div>}
                  </div>
                </Reveal>
              </li>
            )
          })}
          {!partners.length && [0, 1, 2].map((i) => (
            <li key={i}>
              <Reveal delay={i * 0.1} className={CARD}>
                <div className="flex aspect-4/5 w-full items-end bg-graphite p-4 text-[13px] text-paper">{p.soon}</div>
                <div className="min-w-0 wrap-anywhere">
                  <p lang="en" className={NAME}>NAME</p>
                  <p className="mt-3 border-t border-ink/30 pt-3 text-[14px] font-bold leading-[1.6]">{p.slot[0]}</p>
                  <p className="mt-2 text-[15px] leading-[1.75]">{p.slot[1]}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
        {partners.length > 1 && <div className="mt-16"><ContactLink type="Partnership">{p.ask}</ContactLink></div>}
      </div>
    </section>
  )
}
