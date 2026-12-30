'use client'
import { useEffect, useRef, useState } from 'react'
import { getImageProps } from 'next/image'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import wide from '@/assets/img/hero.jpg'
import tall from '@/assets/img/hero-m.jpg'
import { useLang } from '@/i18n/provider'
import { Logo } from './Logo'
import { LogoGlass } from './LogoGlass'

/** 光がゆっくり動く背景。静止画を先に出し、映像は読み込めた時だけ重ねる */
function Light() {
  const video = useRef<HTMLVideoElement>(null)
  const still = useReducedMotion()
  const [src, setSrc] = useState<string>()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const save = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    if (still || save) return
    const t = setTimeout(() => setSrc(innerWidth < innerHeight ? '/video/light-tall.mp4' : '/video/light-wide.mp4'), 900)
    return () => clearTimeout(t)
  }, [still])

  // 画面の外では止める
  useEffect(() => {
    const v = video.current
    if (!v) return
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? void v.play().catch(() => {}) : v.pause()))
    io.observe(v)
    return () => io.disconnect()
  }, [src])

  const base = { alt: '', sizes: '100vw', quality: 82 } as const
  const { props: { srcSet: tallSet } } = getImageProps({ ...base, src: tall })
  const { props } = getImageProps({ ...base, src: wide, loading: 'eager', fetchPriority: 'high' })
  return (
    <div className="absolute inset-0" aria-hidden>
      <picture>
        <source media="(orientation: portrait)" srcSet={tallSet} sizes="100vw" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img {...props} alt="" className="h-full w-full object-cover" />
      </picture>
      {src && (
        <video ref={video} src={src} muted loop playsInline preload="auto" onPlaying={() => setReady(true)} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1800ms] ${ready ? '' : 'opacity-0'}`} />
      )}
    </div>
  )
}

export function Hero() {
  const { lang, t } = useLang()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  // そのまま渡すとブラウザ側の計算に替わり、scroll-padding-top のぶんずれて最初から少し薄くなる
  const p = useTransform(scrollYProgress, (v) => v)
  const first = useTransform(p, [0.025, 0.16], [1, 0])
  const lift = useTransform(p, [0, 0.18], ['0%', '-14%'])
  const dim = useTransform(p, [0.06, 0.25], [0.3, 0.7])
  const zoom = useTransform(p, [0, 1], [1, 1.14])
  // 先に「つなぐ」の3行、それが消えてから「熱狂を。」の3行
  const c0 = useTransform(p, [0.19, 0.26], [0, 1])
  const c1 = useTransform(p, [0.27, 0.34], [0, 1])
  const c2 = useTransform(p, [0.35, 0.42], [0, 1])
  const joined = useTransform(p, [0.52, 0.59], [1, 0])
  const l0 = useTransform(p, [0.61, 0.68], [0, 1])
  const l1 = useTransform(p, [0.69, 0.76], [0, 1])
  const l2 = useTransform(p, [0.77, 0.84], [0, 1])
  const joins = [c0, c1, c2]
  const fades = [l0, l1, l2]
  const firstOff = useTransform(first, (v) => (v < 0.02 ? 'hidden' : 'visible'))

  return (
    <section ref={ref} className="tone-ink relative h-[380svh]" aria-label="KAIROS">
      <div className="sticky top-0 h-svh min-h-[520px] overflow-hidden">
        <motion.div className="absolute inset-0" style={{ scale: zoom }}><Light /></motion.div>
        <motion.div className="absolute inset-0 bg-ink" style={{ opacity: dim }} />

        <motion.div className="gutter absolute inset-0 flex flex-col items-center justify-center pb-[6svh]" style={{ opacity: first, y: lift, visibility: firstOff }}>
          <div className="relative w-full max-w-[1240px] lg:w-[74vw]">
            <h1 className="relative"><Logo animate title="KAIROS" className="block h-auto w-full" /></h1>
            <LogoGlass shown={first} dim={dim} />
          </div>
          <p lang="en" className="after-logo tracked relative mt-[clamp(18px,2.4vw,40px)] text-center text-[clamp(10.5px,2.95vw,14px)] lg:text-[clamp(14px,1.25vw,20px)]">HUMAN CONNECTION CREATIVITY</p>
        </motion.div>

        <motion.div className="gutter after-logo absolute inset-x-0 bottom-0 grid grid-cols-[1fr_auto] items-end gap-6 pb-8 lg:grid-cols-3 lg:pb-11" style={{ visibility: firstOff }}>
          <motion.p style={{ opacity: first }} className="text-[clamp(20px,5.8vw,28px)] font-bold leading-[1.3] lg:text-[clamp(22px,1.9vw,36px)]">{t.hero.map((l) => <span key={l} className="inline-block">{l}{lang === 'ja' || lang === 'zh' ? '' : '\u00a0'}</span>)}</motion.p>
          <motion.div style={{ opacity: first }} className="row-span-2 flex flex-col items-center gap-3 lg:row-auto">
            <span className="sr-only">{t.ui.scroll}</span>
            <span aria-hidden className="cue relative block h-16 w-[3px] overflow-hidden bg-paper/30" />
          </motion.div>
          <motion.p style={{ opacity: first }} lang="en" className="text-[12px] font-semibold tracking-wide [font-stretch:112%] lg:text-right lg:text-[14px]">FOUNDED BY OBA MITSURU</motion.p>
        </motion.div>

        <motion.div style={{ opacity: joined }} className="gutter pointer-events-none absolute inset-0 flex flex-col justify-center gap-[0.5em] text-[clamp(24px,7.7vw,52px)] font-bold leading-[1.35] lg:pl-[13vw] lg:text-[clamp(48px,5vw,92px)]">
          {t.about.links.map((l, i) => <motion.p key={l.text} style={{ opacity: joins[i] }}>{l.text}</motion.p>)}
        </motion.div>
        <div className="gutter pointer-events-none absolute inset-0 flex flex-col justify-center gap-[0.3em] text-[clamp(32px,10.5vw,72px)] font-bold leading-[1.3] lg:pl-[13vw] lg:text-[clamp(56px,6vw,116px)]">
          {t.hero.map((l, i) => <motion.p key={l} data-reveal className={i === 2 ? 'heat text-[1.7em] leading-[1.15]' : 'relative z-[1]'} style={{ opacity: fades[i] }}>{l}</motion.p>)}
        </div>
      </div>
    </section>
  )
}
