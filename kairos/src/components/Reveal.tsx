'use client'
import { motion } from 'framer-motion'

/** スクロールで現れる。JSが動かない環境では layout の noscript で常に表示する */
export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      data-reveal
      className={className}
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.95, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}

/** 見出しを1行ずつ、下の縁から立ち上げる */
export function Lines({ lines, as: Tag = 'h2', className, id }: { lines: string[]; as?: 'h1' | 'h2' | 'h3'; className?: string; id?: string }) {
  return (
    <Tag id={id} lang="en" className={`display ${className ?? ''}`}>
      {lines.map((l, i) => (
        <motion.span
          key={l}
          className="block overflow-hidden pb-[0.06em] -mb-[0.06em]"
          initial="off"
          whileInView="on"
          viewport={{ once: true, margin: '0px 0px -8% 0px' }}
        >
          <motion.span
            data-reveal
            className="block"
            variants={{ off: { y: '105%' }, on: { y: 0 } }}
            transition={{ duration: 1.05, delay: i * 0.09, ease: [0.16, 1, 0.3, 1] }}
          >
            {l}{' '}
          </motion.span>
        </motion.span>
      ))}
    </Tag>
  )
}
