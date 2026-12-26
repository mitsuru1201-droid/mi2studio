'use client'
import { motion } from 'framer-motion'
import { useLang } from '@/i18n/provider'

type Stage = { step: string; items: string[] }

const EASE = [0.16, 1, 0.3, 1] as const
const VIEW = { once: true, margin: '0px 0px -15% 0px' } as const

/** 2つの点がつながり、頂点で新しいものになる。形はロゴの「Λ」 */
export function Peak({ from, to, result, className, delay = 0 }: { from: string; to: string; result: string; className?: string; delay?: number }) {
  const { t } = useLang()
  const d = 'M20 268 L200 24 L380 268'
  return (
    <figure className={className} role="img" aria-label={t.figure.peak.replace('{from}', from).replace('{to}', to).replace('{result}', result)}>
      <p aria-hidden className="mb-3 text-center font-bold leading-snug">{result}</p>
      <svg viewBox="0 0 400 290" className="block h-auto w-full overflow-visible" aria-hidden fill="none">
        <path d={d} stroke="var(--line)" strokeWidth="2" />
        <motion.path d={d} stroke="currentColor" strokeWidth="9" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={VIEW} transition={{ duration: 1.5, delay, ease: EASE }} />
        <circle cx="20" cy="268" r="15" fill="currentColor" />
        <circle cx="380" cy="268" r="15" fill="currentColor" />
        <circle cx="200" cy="24" r="20" fill="var(--color-signal)" stroke="currentColor" strokeWidth="5" />
      </svg>
      <div aria-hidden className="mt-3 flex justify-between gap-6 font-bold leading-snug"><span>{from}</span><span className="text-right">{to}</span></div>
    </figure>
  )
}

/** サービスを、進む順に並べた流れ */
export function Flow({ stages, wide }: { stages: Stage[]; wide?: boolean }) {
  return (
    <ol className={wide ? 'lg:grid lg:auto-cols-fr lg:grid-flow-col' : ''}>
      {stages.map((s, i) => {
        const last = i === stages.length - 1
        return (
          <li key={s.step} className={`relative pl-10 ${last ? '' : 'pb-9'} ${wide ? 'lg:pb-0 lg:pl-0 lg:pr-6 lg:pt-11' : ''}`}>
            {!last && <span aria-hidden className={`absolute bottom-0 left-[8px] top-3 w-[3px] bg-current ${wide ? 'lg:bottom-auto lg:left-0 lg:right-0 lg:top-[8px] lg:h-[3px] lg:w-auto' : ''}`} />}
            <span aria-hidden className={`absolute left-0 top-[5px] size-[19px] rounded-full border-[3px] border-current ${last ? 'bg-signal' : 'bg-current'} ${wide ? 'lg:top-0' : ''}`} />
            <h3 className="text-[20px] font-bold leading-[1.45] lg:text-[22px]">{s.step}</h3>
            <ul className="mt-2 space-y-1 text-[16px] leading-[1.6] soft">{s.items.map((x) => <li key={x}>{x}</li>)}</ul>
          </li>
        )
      })}
    </ol>
  )
}

const RINGS = [160, 225, 290]

/** 中心で人が決め、AIがその力を外へ広げる */
export function Reach({ className }: { className?: string }) {
  const { t } = useLang()
  const f = t.figure
  return (
    <svg viewBox="0 0 600 600" className={className} role="img" aria-label={f.reach}>
      <g textAnchor="middle" fontWeight="700" fill="currentColor">
        {RINGS.map((r, i) => (
          <motion.g key={r} data-reveal initial={{ opacity: 0, scale: 0.6 }} whileInView={{ opacity: 1, scale: 1 }} viewport={VIEW} transition={{ duration: 1.2, delay: 0.25 + i * 0.18, ease: EASE }} style={{ transformBox: 'view-box', transformOrigin: '50% 50%' }}>
            <circle cx="300" cy="300" r={r} fill="none" stroke={i === 2 ? 'var(--color-signal)' : 'currentColor'} strokeWidth={i === 2 ? 5 : 2.5} />
            <text x="300" y={300 - r + 47} fontSize="25">{f.rings[i]}</text>
          </motion.g>
        ))}
        <path d="M300 398V572M284 556L300 573L316 556" fill="none" stroke="currentColor" strokeWidth="4" />
        <text x="320" y="501" fontSize="25" textAnchor="start" stroke="var(--color-ink)" strokeWidth="14" paintOrder="stroke">{f.arrow}</text>
        <circle cx="300" cy="300" r="98" />
        <g fill="var(--color-ink)"><text x="300" y="309" fontSize={f.center.length > 5 ? 23 : 28}>{f.center}</text></g>
      </g>
    </svg>
  )
}
