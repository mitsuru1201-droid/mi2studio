'use client'
import { MotionConfig } from 'framer-motion'

/** OSの「視差効果を減らす」に従い、移動を止めてフェードだけにする */
export function Motion({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
