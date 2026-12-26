'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronDown } from 'lucide-react'
import { LANGS, LANG_INFO, bare, localize } from '@/i18n/config'
import { useLang } from '@/i18n/provider'

/** 今見ているページの、別の言語版へ移る */
export function LangLinks({ className, item = '', onPick }: { className?: string; item?: string; onPick?: () => void }) {
  const { lang, t } = useLang()
  const path = bare(usePathname())
  return (
    <ul className={className} aria-label={t.ui.language}>
      {LANGS.map((l) => (
        <li key={l}>
          <Link href={localize(l, path)} hrefLang={LANG_INFO[l].tag} lang={LANG_INFO[l].tag} onClick={onPick} aria-current={l === lang ? 'true' : undefined} className={`flex min-h-11 items-center font-semibold aria-[current=true]:underline aria-[current=true]:decoration-signal aria-[current=true]:decoration-[3px] aria-[current=true]:underline-offset-[7px] ${item}`}>
            {LANG_INFO[l].name}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function LangSwitch() {
  const { lang, t } = useLang()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const away = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); button.current?.focus() } }
    addEventListener('pointerdown', away)
    addEventListener('focusin', away)
    addEventListener('keydown', key)
    return () => {
      removeEventListener('pointerdown', away)
      removeEventListener('focusin', away)
      removeEventListener('keydown', key)
    }
  }, [open])

  return (
    <div ref={box} className="relative">
      <button ref={button} type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="languages" aria-label={`${t.ui.language} (${LANG_INFO[lang].name})`} className="flex min-h-12 items-center gap-1 px-3 text-[14px] font-semibold [font-stretch:112%] lg:-mr-3 lg:text-[13px]">
        {LANG_INFO[lang].short}
        <ChevronDown aria-hidden size={16} strokeWidth={2.25} className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div id="languages" className="absolute right-0 top-full min-w-[168px] border-[1.5px] border-paper bg-ink py-2">
          <LangLinks className="text-[16px]" item="px-5 hover:bg-graphite" onPick={() => setOpen(false)} />
        </div>
      )}
    </div>
  )
}
