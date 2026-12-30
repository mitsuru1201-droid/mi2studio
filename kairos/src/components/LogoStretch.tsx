'use client'
import { useEffect, useRef, type RefObject } from 'react'
import { useReducedMotion } from 'framer-motion'
import { LETTERS, LOGO_H, LOGO_W } from './Logo'

/**
 * 伸び縮みするロゴ。Kがひとりで横いっぱいに伸び、次の文字が順に押し入り、最後に6文字がそろう。
 * 線の太さは変えず、文字の中の余白だけを伸ばす。
 */
type Letter = { n: number; gap: number; rings: [number, number][][]; keep: [number, number][]; fix: number }

// 形を保つ範囲（左端・右端の縦線など）。ここ以外が伸び縮みする
const KEEP: ((n: number) => [number, number][])[] = [
  (n) => [[0, 78], [n - 112, n]],
  (n) => [[0, 98], [n / 2 - 62, n / 2 + 62], [n - 98, n]],
  () => [],
  (n) => [[0, 78], [n - 112, n]],
  (n) => [[0, 145], [n - 145, n]],
  (n) => [[0, 112], [n - 112, n]],
]

const L: Letter[] = (() => {
  const raw = LETTERS.map((d) => {
    const rings = d.split('Z').filter((r) => r.trim()).map((r) => [...r.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m): [number, number] => [+m[1], +m[2]]))
    const xs = rings.flat().map((q) => q[0])
    return { rings, x0: Math.min(...xs), x1: Math.max(...xs) }
  })
  return raw.map((r, i) => {
    const n = r.x1 - r.x0, keep = KEEP[i](n)
    return {
      n, keep, fix: keep.reduce((s, k) => s + k[1] - k[0], 0),
      gap: i < raw.length - 1 ? raw[i + 1].x0 - r.x1 : 0,
      rings: r.rings.map((q) => q.map(([x, y]): [number, number] => [x - r.x0, y])),
    }
  })
})()

const outline = (l: Letter, w: number, x: number) => {
  const free = l.n - l.fix, full = Math.max(w, l.fix + free * 0.12), k = (full - l.fix) / free, squeeze = w / full
  const map = (v: number) => {
    let out = 0, c = 0
    for (const [a, b] of l.keep) {
      if (v <= a) return out + (v - c) * k
      out += (a - c) * k
      if (v <= b) return out + v - a
      out += b - a
      c = b
    }
    return out + (v - c) * k
  }
  return l.rings.map((r) => `M${r.map((q) => `${(x + map(q[0]) * squeeze).toFixed(1)} ${q[1]}`).join('L')}Z`).join('')
}

const wideOf = (i: number) => (i === 2 ? 4.2 : 2.1)
/** 今の伸び具合から、各文字の左端と幅を決める。全体の幅はいつも同じ */
const layout = (s: number[]) => {
  const e = s.map((v) => Math.min(1, Math.max(0, v)))
  const gaps = L.map((l, i) => (i < 5 ? l.gap * e[i + 1] : 0))
  const room = LOGO_W - gaps.reduce((a, b) => a + b, 0)
  const sum = L.reduce((a, l, i) => a + Math.max(0, s[i]) * l.n, 0) || 1
  let x = 0
  return L.map((l, i): [number, number] => {
    const w = (room * Math.max(0, s[i]) * l.n) / sum, at = x
    x += w + gaps[i]
    return [at, w]
  })
}

export function LogoStretch({ kick, className }: { kick: RefObject<number>; className?: string }) {
  const ref = useRef<SVGSVGElement>(null)
  const still = useReducedMotion()

  useEffect(() => {
    const svg = ref.current
    if (!svg || still) return
    const back = [...svg.querySelectorAll<SVGPathElement>('[data-back]')]
    const front = [...svg.querySelectorAll<SVGPathElement>('[data-front]')]
    const v = L.map(() => 0)
    // まだ見えていなければKひとりから。もう見えていれば、そろった形からKが伸びて始める
    const seen = Number(getComputedStyle(svg).opacity) > 0.05
    let s: number[] = L.map((_, i) => (seen || !i ? 1 : 0))
    let goal: number[] = L.map((_, i) => (i ? 0 : 1))
    let last: [number, number][] = [], raf = 0, then = 0, intro = true, held = -1
    const start = performance.now() + (seen ? 850 : 750)
    kick.current = 1

    const draw = (dt: number) => {
      const p = layout(s)
      p.forEach(([x, w], i) => {
        const on = w > 3, was = last[i]
        const move = was && dt ? (x + w / 2 - was[0] - was[1] / 2) / dt : 0
        const grow = was && dt ? (w - was[1]) / dt : 0
        const trail = Math.max(-26, Math.min(26, (move * 0.7 + Math.sign(move || 1) * Math.abs(grow) * 0.5) * 0.011))
        front[i].setAttribute('d', on ? outline(L[i], w, x) : '')
        back[i].setAttribute('d', on && Math.abs(trail) > 1 ? outline(L[i], w, x - trail) : '')
      })
      last = p
    }
    const tick = (now: number) => {
      const dt = Math.min(0.034, Math.max(0.001, (now - then) / 1000))
      then = now
      if (intro) {
        const k = now < start ? 0 : Math.floor((now - start) / 215) + 1
        goal = L.map((_, i) => (i > k ? 0 : k > 5 ? 1 : i === k && k > 0 ? wideOf(i) : 1))
        if (k > 5) intro = false
      } else goal = L.map((_, i) => (i === held ? wideOf(i) : 1))
      for (let n = 0; n < 4; n++)
        for (let i = 0; i < 6; i++) {
          v[i] += (((goal[i] - s[i]) * 330 - v[i] * 29) * dt) / 4
          s[i] += (v[i] * dt) / 4
          if (s[i] < 0) s[i] = v[i] = 0
        }
      draw(dt)
      if (intro || s.some((x, i) => Math.abs(x - goal[i]) > 0.001 || Math.abs(v[i]) > 0.01)) raf = requestAnimationFrame(tick)
      else { raf = 0; s = goal.slice(); v.fill(0); draw(0) }
    }
    const go = () => { if (!raf) { then = performance.now(); raf = requestAnimationFrame(tick) } }
    const hold = (i: number) => {
      if (i === held || intro) return
      held = i
      if (i >= 0) kick.current = Math.max(kick.current, 0.45)
      go()
    }
    const over = (e: PointerEvent) => {
      const b = svg.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * LOGO_W
      hold(layout(s).findIndex(([a, w]) => x >= a && x <= a + w + 14))
    }
    let timer = 0
    const off = () => hold(-1)
    const up = (e: PointerEvent) => { if (e.pointerType !== 'mouse') timer = window.setTimeout(off, 260) }
    svg.addEventListener('pointerdown', over)
    svg.addEventListener('pointermove', over)
    svg.addEventListener('pointerup', up)
    svg.addEventListener('pointerleave', off)
    svg.addEventListener('pointercancel', off)
    draw(0)
    go()
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      svg.removeEventListener('pointerdown', over)
      svg.removeEventListener('pointermove', over)
      svg.removeEventListener('pointerup', up)
      svg.removeEventListener('pointerleave', off)
      svg.removeEventListener('pointercancel', off)
    }
  }, [still, kick])

  return (
    <svg ref={ref} viewBox={`0 0 ${LOGO_W} ${LOGO_H}`} className={`after-logo touch-pan-y overflow-visible ${className ?? ''}`} fillRule="evenodd" role="img" aria-label="KAIROS">
      <g fill="#8b929e">{LETTERS.map((_, i) => <path key={i} data-back="" />)}</g>
      <g fill="#fff">{LETTERS.map((d, i) => <path key={i} data-front="" d={d} />)}</g>
    </svg>
  )
}
