'use client'
import { useRef } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { STAGES } from '@/content/approach'
import { useLang } from '@/i18n/provider'

/**
 * コンクリートの穴（セパ穴）の格子から、点が見つかり、線でつながり、
 * ロゴの「Λ」になり、上へ増えていく。4つの段階をスクロールで1枚の図にする。
 */
const V: [number, number][] = [[150, 650], [450, 250], [750, 650], [650, 650], [450, 350], [250, 650]]
const D = `M${V.map((v) => v.join(' ')).join('L')}Z`
const DOTS = Array.from({ length: 81 }, (_, i): [number, number] => [50 + (i % 9) * 100, 50 + Math.floor(i / 9) * 100])
const isKey = ([x, y]: [number, number]) => V.findIndex((v) => v[0] === x && v[1] === y)

function Dot({ p, at, n }: { p: MotionValue<number>; at: [number, number]; n: number }) {
  const r = useTransform(p, [0.03 + n * 0.03, 0.08 + n * 0.03], [5, 17])
  const o = useTransform(p, [0.03 + n * 0.03, 0.06 + n * 0.03], [0.4, 1])
  return <motion.circle cx={at[0]} cy={at[1]} r={r} opacity={o} fill="#fff" />
}

function Echo({ p, k }: { p: MotionValue<number>; k: number }) {
  const from = 0.76 + (Math.abs(k) - 1) * 0.05
  const opacity = useTransform(p, [from, from + 0.07], [0, 1])
  const y = useTransform(p, [from, from + 0.12], [(k + 1) * -200, k * -200])
  return <motion.path d={D} fill="#fff" style={{ opacity, y }} />
}

function Figure({ p }: { p: MotionValue<number> }) {
  const line = useTransform(p, [0.27, 0.47], [0, 1])
  const lineOn = useTransform(p, [0.26, 0.28], [0, 1])
  const fill = useTransform(p, [0.51, 0.66], [0, 1])
  const accent = useTransform(p, [0.76, 0.86], ['#ffffff', '#c7ff00'])
  const grid = useTransform(p, [0.5, 0.68], [0.4, 0.16])
  return (
    <svg viewBox="0 0 900 900" className="h-full max-h-full w-full" role="img" aria-label={useLang().t.figure.approach}>
      <motion.g style={{ opacity: grid }}>
        {DOTS.map((d) => isKey(d) < 0 && <circle key={d.join()} cx={d[0]} cy={d[1]} r="5" fill="#fff" />)}
      </motion.g>
      {[1, 2, 3].map((k) => <Echo key={k} p={p} k={k} />)}
      <motion.path d={D} fill={accent} style={{ opacity: fill }} />
      <motion.path d={D} fill="none" stroke={accent} strokeWidth="5" style={{ pathLength: line, opacity: lineOn }} />
      {V.map((v, n) => <Dot key={n} p={p} at={v} n={n} />)}
    </svg>
  )
}

export function ApproachSteps({ detailed }: { detailed?: boolean }) {
  const { t } = useLang()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.68', 'end 0.68'] })
  return (
    <div className="lg:grid lg:grid-cols-2 lg:gap-[6vw]">
      <div className="sticky top-0 z-10 h-[50svh] bg-ink pb-4 pt-[76px] lg:h-svh lg:pb-20 lg:pt-24">
        <Figure p={scrollYProgress} />
      </div>
      <div ref={ref}>
        <ol>
          {t.approach.steps.map((s, i) => (
            <li key={STAGES[i]} className="flex min-h-[62svh] flex-col justify-center py-10 lg:min-h-svh">
              <p className="text-[15px] font-semibold [font-stretch:112%] soft" aria-hidden>0{i + 1}</p>
              <h3 lang="en" className="display display-xl mt-3">{STAGES[i]}</h3>
              <p className="lead mt-6 max-w-[24em]">{s.line}</p>
              {detailed && <p className="soft mt-5 max-w-[34em]">{s.detail}</p>}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
