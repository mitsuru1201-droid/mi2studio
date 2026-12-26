'use client'
import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { partners, partnerSlots } from '@/content/partners'
import { useLang } from '@/i18n/provider'
import { Lines, Reveal } from './Reveal'

const CARD = 'grid grid-cols-[42%_minmax(0,1fr)] items-start gap-5 sm:grid-cols-1 sm:gap-0'
const NAME = 'display text-[clamp(17px,4.9vw,24px)] leading-[1.1] wrap-anywhere sm:mt-6 lg:text-[clamp(24px,2vw,40px)]'

/** 掲載する人がいない間は、欄ごと出さない（確認用ページだけ空の枠を出す） */
export function Partners() {
  const { lang, t } = useLang()
  const p = t.partners
  if (!partners.length && !partnerSlots) return null
  return (
    <section className="tone-concrete band" aria-labelledby="partners">
      <div className="gutter">
        <div className="mb-14 flex flex-col gap-7 lg:mb-20 lg:flex-row lg:items-end lg:justify-between">
          <Lines id="partners" lines={['BUSINESS', 'PARTNERS']} className="display-xl" />
          <p className="lead max-w-[24em]">{p.lead}</p>
        </div>
        <ul className="grid gap-x-[2.4vw] gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-20">
          {partners.map((x, i) => {
            const me = x.text[lang]
            return (
              <li key={x.id}>
                <Reveal delay={(i % 3) * 0.1} className={CARD}>
                  <div className="relative aspect-4/5 w-full overflow-hidden bg-graphite">
                    <Image src={x.portrait} alt={me.name ?? x.name} fill sizes="(min-width: 64rem) 32vw, (min-width: 40rem) 48vw, 42vw" quality={82} placeholder="blur" className="object-cover grayscale" />
                  </div>
                  <div className="min-w-0 wrap-anywhere">
                    <h3 lang="en" className={NAME}>{x.name}</h3>
                    {me.name && <p className="mt-2 text-[14px] font-bold">{me.name}</p>}
                    <p className="mt-3 border-t border-ink/30 pt-3 text-[14px] font-bold leading-[1.6]">{me.role}</p>
                    <p className="mt-2 text-[15px] leading-[1.75]">{me.bio}</p>
                    {x.href && (
                      <a href={x.href} target="_blank" rel="noopener noreferrer" aria-label={`${me.name ?? x.name} ${p.link}`} className="mt-2 inline-flex min-h-11 items-center gap-2 text-[14px] font-bold underline underline-offset-4">
                        {p.link}<ArrowUpRight aria-hidden className="size-4" />
                      </a>
                    )}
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
      </div>
    </section>
  )
}
