'use client'
import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { partners, partnerSlots } from '@/content/partners'
import { useLang } from '@/i18n/provider'
import { ContactLink } from './PageHead'
import { Lines, Reveal } from './Reveal'

const CARD = 'grid grid-cols-[42%_minmax(0,1fr)] items-start gap-5 sm:grid-cols-1 sm:gap-0'
// 1人だけのときは、写真も文字も大きく見せる
const SOLO = 'grid items-start gap-8 lg:items-end sm:grid-cols-2 sm:gap-[4vw]'
const NAME = 'display normal-case! text-[clamp(17px,4.9vw,24px)] leading-[1.1] wrap-anywhere sm:mt-6 lg:text-[clamp(24px,2vw,40px)]'
const SOLO_NAME = 'display normal-case! text-[clamp(40px,12vw,64px)] wrap-anywhere lg:text-[clamp(64px,6vw,120px)]'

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
                    <p className={`border-t border-ink/30 font-bold leading-[1.6] ${solo ? 'mt-6 pt-6' : 'mt-3 pt-3 text-[14px]'}`}>{me.role}</p>
                    <p className={solo ? 'mt-3 max-w-[32em]' : 'mt-2 text-[15px] leading-[1.75]'}>{me.bio}</p>
                    {me.stats && (
                      <div className={solo ? 'mt-8' : 'mt-5'}>
                        <dl className="space-y-5">
                          {me.stats.items.map((n) => (
                            <div key={n.label} className="flex flex-col border-t border-ink/30 pt-4">
                              <dt className="order-2 mt-2 text-[14px] leading-[1.6]">{n.label}</dt>
                              <dd className="font-bold leading-none">
                                <span className={`tabular-nums tracking-[-0.035em] [font-stretch:125%] ${solo ? 'text-[clamp(44px,13vw,64px)] lg:text-[clamp(56px,5.2vw,104px)]' : 'text-[clamp(24px,6.6vw,34px)] lg:text-[clamp(32px,2.8vw,54px)]'}`}>{n.value}</span>
                                <span className={`ml-1.5 ${solo ? 'text-[20px] lg:text-[26px]' : 'text-[14px]'}`}>{n.unit}</span>
                              </dd>
                            </div>
                          ))}
                        </dl>
                        <p className="mt-4 text-[13px] leading-[1.6]">{me.stats.note}</p>
                      </div>
                    )}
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
