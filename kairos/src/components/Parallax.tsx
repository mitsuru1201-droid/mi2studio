'use client'
import { useRef } from 'react'
import Image, { type StaticImageData } from 'next/image'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'

export function Parallax({
  src, alt, sizes, className, preload, position,
}: { src: StaticImageData; alt: string; sizes: string; className?: string; preload?: boolean; position?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-7%', '7%'])
  return (
    <div ref={ref} className={`relative overflow-hidden bg-graphite ${className ?? ''}`}>
      <motion.div className="absolute inset-x-0 -inset-y-[8%]" style={still ? undefined : { y }}>
        <Image src={src} alt={alt} fill sizes={sizes} preload={preload} quality={82} placeholder="blur" className="object-cover" style={{ objectPosition: position }} />
      </motion.div>
    </div>
  )
}
