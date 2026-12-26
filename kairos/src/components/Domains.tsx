'use client'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, ArrowRight, ArrowUp } from 'lucide-react'
import { services } from '@/content/services'
import { useLang } from '@/i18n/provider'
import { Reveal } from './Reveal'

const TONE = ['bg-graphite text-paper', 'bg-concrete text-ink', 'bg-paper text-ink']

/** 事業領域を1枚で見せる図。今ある事業が認知から販売まで進み、人材の共有が下で支える */
export function Domains({ base = '' }: { base?: string }) {
  const { lang, t } = useLang()
  return (
    <nav aria-label={t.figure.map}>
      <p className="flex items-center gap-4 pb-5 text-[17px] font-bold leading-snug lg:text-[20px]">
        <span aria-hidden className="size-[19px] shrink-0 rounded-full bg-signal" />
        {t.what.start}
        <ArrowDown aria-hidden size={22} />
      </p>
      <ul className="grid gap-[3px] lg:grid-cols-3">
        {services.map((s, i) => {
          const x = t.services[s.id]
          const support = i === 3
          return (
            <li key={s.id} className={support ? 'lg:col-span-3' : ''}>
              <Reveal delay={i * 0.08} className="h-full">
                <Link href={`${base}#${s.id}`} className={`group flex h-full flex-col ${support ? 'border-[1.5px] border-paper lg:flex-row' : TONE[i]}`}>
                  <span className={`relative block shrink-0 overflow-hidden ${support ? 'hidden lg:block lg:w-1/3' : 'aspect-16/9 lg:aspect-4/3'}`}>
                    <Image src={s.image} alt="" fill sizes="(min-width: 64rem) 44vw, 130vw" className="object-cover transition-transform duration-700 ease-gate group-hover:scale-[1.04]" />
                  </span>
                  <span className="flex flex-1 flex-col p-5 lg:p-8">
                    <span className="flex items-start justify-between gap-4 text-[clamp(25px,7vw,30px)] font-bold leading-[1.35] lg:text-[clamp(26px,2.2vw,40px)]">
                      {x.role}
                      {i < 2 && <><ArrowRight aria-hidden className="mt-1 hidden size-8 shrink-0 lg:block" /><ArrowDown aria-hidden className="mt-1 size-7 shrink-0 lg:hidden" /></>}
                      {support && <ArrowUp aria-hidden className="mt-1 size-7 shrink-0 lg:size-8" />}
                    </span>
                    {lang !== 'en' && <span lang="en" className="mt-2 block text-[13px] font-bold leading-snug [font-stretch:118%]">{s.title.join(' ')}</span>}
                    <span className="mb-6 mt-5 block text-[16px] leading-[1.75]">{x.plain}</span>
                    <span className="mt-auto block border-t border-current/30 pt-4 text-[15px] leading-[1.6]"><b className="mr-3">{t.what.for}</b>{x.for}</span>
                  </span>
                </Link>
              </Reveal>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
