'use client'
import { useEffect, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

/** 標準のカーソルは残したまま、後ろを小さな光がついてくる。マウス操作のときだけ */
export function Cursor() {
  const [on, setOn] = useState(false)
  const [big, setBig] = useState(false)
  const still = useReducedMotion()
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 420, damping: 38 })
  const sy = useSpring(y, { stiffness: 420, damping: 38 })

  useEffect(() => {
    if (still || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      setOn(true)
      x.set(e.clientX)
      y.set(e.clientY)
      const el = e.target instanceof Element ? e.target : null
      setBig(Boolean(el?.closest('a,button,select')) && !el?.closest('input,textarea'))
    }
    const leave = () => setOn(false)
    addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('mouseleave', leave)
    return () => {
      removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('mouseleave', leave)
    }
  }, [still, x, y])

  if (!on) return null
  return (
    <motion.div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[60]" style={{ x: sx, y: sy }}>
      <motion.div className="h-2.5 w-2.5 bg-signal outline outline-1 outline-ink" style={{ marginLeft: 14, marginTop: 14 }} animate={{ scale: big ? 2.2 : 1, rotate: big ? 45 : 0 }} transition={{ duration: 0.3 }} />
    </motion.div>
  )
}
