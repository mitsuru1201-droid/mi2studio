'use client'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { useReducedMotion, type MotionValue } from 'framer-motion'
import { createSilver, START, type Frame } from '@/lib/silver'

type Box = [number, number, number, number]

/**
 * トップで流れ続ける銀の光。描けない環境では、後ろの静止画がそのまま見える。
 * logo と words の位置を毎回測り、その後ろだけ黒に沈める（turn が 0 でロゴ、1 で文章）
 */
export function Silver({ logo, words, turn, heat, kick }: {
  logo: RefObject<HTMLElement | null>; words: RefObject<HTMLElement | null>
  turn: MotionValue<number>; heat: MotionValue<number>; kick: RefObject<number>
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const still = useReducedMotion()
  const [on, setOn] = useState(false)

  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
    if (!gl || gl.isContextLost()) return
    // iPhoneなど、広い色と明るさを出せる画面ではそれを使う
    if (matchMedia('(color-gamut: p3)').matches && 'drawingBufferColorSpace' in gl) gl.drawingBufferColorSpace = 'display-p3'
    const silver = createSilver(gl)
    if (!silver) return

    let { t, flow } = START
    let raf = 0, last = 0, k = 0, scale = 1, frames = 0, sum = 0, seen = true
    const box = (el: HTMLElement | null, sy: number, sh: number, o: DOMRect, d: number): Box => {
      if (!el) return [0, 0, 1, 1]
      const b = el.getBoundingClientRect()
      return [(b.left + b.width / 2 - o.left) * d, (b.top + b.height * sy - o.top) * d, (b.width / 2) * d, b.height * sh * d]
    }
    const paint = () => {
      const d = Math.min(devicePixelRatio || 1, 1.5) * scale
      const w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d)
      if (!w || !h) return
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h }
      const o = cv.getBoundingClientRect(), m = turn.get()
      const a = box(logo.current, 0.8, 1.05, o, d), b = box(words.current, 0.5, 0.5, o, d)
      const f: Frame = { t, flow, heat: k, dpr: d, head: 1, foot: 1 - m, calm: a.map((v, i) => v + (b[i] - v) * m) as Box }
      silver.draw(f)
    }
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const gap = last ? now - last : 16
      last = now
      const dt = Math.min(gap, 100) / 1000
      const goal = heat.get() + kick.current
      k += (goal - k) * Math.min(1, dt * (goal > k ? 6 : 1.8))
      kick.current = Math.max(0, kick.current - dt * 0.55)
      t += dt
      flow += dt * (0.055 + Math.max(0, k) * 0.6)
      // 重い端末では、止めずに細かさだけ下げる
      sum += Math.min(gap, 400)
      if (++frames === 40) {
        if (sum / frames > 42 && scale > 0.5) scale -= 0.25
        frames = sum = 0
      }
      paint()
    }
    const run = () => {
      const go = seen && !document.hidden && !still
      if (go && !raf) { last = 0; raf = requestAnimationFrame(tick) }
      if (!go && raf) { cancelAnimationFrame(raf); raf = 0 }
    }
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run() })
    const lost = () => { seen = false; run(); setOn(false) }
    io.observe(cv)
    document.addEventListener('visibilitychange', run)
    cv.addEventListener('webglcontextlost', lost)
    const offs = still ? [turn.on('change', paint), heat.on('change', (v) => { k = v; paint() })] : []
    if (still) addEventListener('resize', paint)
    k = still ? heat.get() : 0
    paint()
    setOn(true)
    run()
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      document.removeEventListener('visibilitychange', run)
      cv.removeEventListener('webglcontextlost', lost)
      removeEventListener('resize', paint)
      offs.forEach((f) => f())
      silver.free()
    }
  }, [still, logo, words, turn, heat, kick])

  return <canvas ref={ref} aria-hidden className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${on ? '' : 'opacity-0'}`} />
}
