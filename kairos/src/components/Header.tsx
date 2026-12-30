'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { nav } from '@/content/site'
import { bare } from '@/i18n/config'
import { useLang } from '@/i18n/provider'
import { LangSwitch } from './LangSwitch'
import { Logo } from './Logo'
import { Swap } from './Links'

export function Header() {
  const { t, to } = useLang()
  const path = bare(usePathname())
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [solid, setSolid] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setSolid(y > 40)
    if (Math.abs(y - prev) > 4) setHidden(y > prev && y > 240)
  })

  useEffect(() => setOpen(false), [path])

  // メニューを開いている間は、背面のスクロールとフォーカスを止める
  useEffect(() => {
    if (!open) return
    const outside = [document.querySelector('main'), document.querySelector('footer')]
    document.documentElement.style.overflow = 'hidden'
    outside.forEach((el) => el?.setAttribute('inert', ''))
    menu.current?.querySelector('a')?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); toggle.current?.focus() }
    }
    const wide = window.matchMedia('(min-width: 64rem)')
    const close = () => wide.matches && setOpen(false)
    addEventListener('keydown', key)
    wide.addEventListener('change', close)
    return () => {
      document.documentElement.style.overflow = ''
      outside.forEach((el) => el?.removeAttribute('inert'))
      removeEventListener('keydown', key)
      wide.removeEventListener('change', close)
    }
  }, [open])

  const active = (href: string) => (href === '/' ? path === '/' : path.startsWith(href))

  // 完全な不透明にすると、動く光の画面下がブラウザ側で欠けることがある（隠れる分を上下逆に省くため）
  return (
    <header
      onFocusCapture={() => setHidden(false)}
      className={`fixed inset-x-0 top-0 z-50 text-paper transition-[translate,background-color] duration-500 ease-gate ${hidden && !open ? '-translate-y-full' : ''} ${open ? 'bg-ink' : solid ? 'bg-ink/96' : ''}`}
    >
      <div className="gutter relative z-10 flex h-[72px] items-center justify-between">
        <Link href={to('/')} aria-label={t.ui.home} className="py-3">
          <Logo className="h-[17px] w-auto" />
        </Link>
        <div className="flex items-center gap-1 lg:gap-[clamp(16px,2vw,36px)]">
        <nav aria-label={t.ui.main} className="hidden lg:block">
          <ul className="flex items-center gap-[clamp(20px,2.4vw,44px)] text-[13px] font-semibold [font-stretch:112%]">
            {nav.slice(1).map((n) => (
              <li key={n.href}>
                <Link href={to(n.href)} aria-current={active(n.href) ? 'page' : undefined} className="relative flex min-h-11 items-center aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-0 aria-[current=page]:after:bottom-1 aria-[current=page]:after:h-[3px] aria-[current=page]:after:bg-signal">
                  <Swap>{n.label}</Swap>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <LangSwitch />
        <button
          ref={toggle}
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="menu"
          aria-label={open ? t.ui.close : t.ui.open}
          className="relative -mr-3 h-12 w-14 lg:hidden"
        >
          <span className={`absolute left-3 right-3 h-[3px] bg-current transition-all duration-500 ease-gate ${open ? 'top-[22px] rotate-[34deg]' : 'top-[17px]'}`} />
          <span className={`absolute left-3 right-3 h-[3px] bg-current transition-all duration-500 ease-gate ${open ? 'top-[22px] -rotate-[34deg]' : 'top-[28px]'}`} />
        </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            id="menu"
            ref={menu}
            className="gutter fixed inset-0 flex h-dvh flex-col justify-between overflow-y-auto bg-ink pb-8 pt-28 lg:hidden"
            initial={{ clipPath: 'polygon(0 0, 100% 0, 100% 0%, 0 0%)' }}
            animate={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 130%)' }}
            exit={{ clipPath: 'polygon(0 0, 100% 0, 100% 0%, 0 0%)' }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            <nav aria-label={t.ui.mobile}>
              <ul>
                {nav.map((n, i) => (
                  <motion.li key={n.href} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 + i * 0.045, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
                    <Link href={to(n.href)} onClick={() => setOpen(false)} aria-current={active(n.href) ? 'page' : undefined} className="display flex min-h-14 items-center gap-3 text-[clamp(26px,8.2vw,44px)] aria-[current=page]:before:h-3 aria-[current=page]:before:w-3 aria-[current=page]:before:bg-signal">
                      {n.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <p className="soft mt-10 text-[13px]" lang="en">CREATE THE MOMENT. CREATE THE FUTURE.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
