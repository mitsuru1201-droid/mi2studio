'use client'
import Link from 'next/link'
import { nav, site, social } from '@/content/site'
import { useLang } from '@/i18n/provider'
import { LangLinks } from './LangSwitch'
import { Logo } from './Logo'
import { Swap } from './Links'

const links = nav.filter((n) => !['/approach', '/founder'].includes(n.href))

export function Footer() {
  const { t, to } = useLang()
  return (
    <footer className="tone-ink overflow-hidden border-t hair">
      <div className="gutter grid gap-14 pb-16 pt-16 md:grid-cols-[1.4fr_1fr_1fr] lg:pt-24">
        <div>
          <p className="tracked text-[12px] sm:text-[14px]" lang="en">{site.concept}</p>
          <p className="mt-6 text-[14px] leading-relaxed soft" lang="en">CREATE THE MOMENT. CREATE THE FUTURE.<br />FOUNDED BY OBA MITSURU</p>
        </div>
        <nav aria-label={t.ui.footer}>
          <ul className="text-[15px] font-semibold [font-stretch:112%]">
            {links.map((n) => (
              <li key={n.href}><Link href={to(n.href)} className="inline-flex min-h-11 items-center"><Swap>{n.label}</Swap></Link></li>
            ))}
          </ul>
        </nav>
        <ul className="text-[15px] font-semibold [font-stretch:112%]" aria-label={t.ui.social}>
          {social.map((s) => (
            <li key={s.label} className="flex min-h-11 items-center gap-3">
              {s.href ? (
                <a href={s.href} target="_blank" rel="noopener noreferrer"><Swap>{s.label}</Swap></a>
              ) : (
                <><span className="soft">{s.label}</span><span className="soft text-[13px] font-medium">{t.ui.soon}</span></>
              )}
            </li>
          ))}
        </ul>
      </div>
      <LangLinks className="gutter flex flex-wrap gap-x-7 pb-12 text-[15px]" />
      <div className="gutter"><Logo className="block h-auto w-full" title="KAIROS" /></div>
      <p className="gutter pb-8 pt-8 text-[13px] soft" lang="en">© KAIROS. All Rights Reserved.</p>
    </footer>
  )
}
