'use client'
import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLang } from '@/i18n/provider'
import { projects } from '@/content/projects'

/** 行にカーソルやフォーカスを合わせると、左の写真が入れ替わる */
export function ProjectIndex({ compact }: { compact?: boolean }) {
  const { t, to } = useLang()
  const [i, setI] = useState(0)
  const p = projects[i]
  return (
    <div className="grid gap-[5vw] lg:grid-cols-[5fr_7fr]">
      <div className="relative hidden overflow-hidden bg-graphite lg:block" aria-hidden>
        <AnimatePresence initial={false}>
          <motion.div key={p.slug} className="absolute inset-0" initial={{ clipPath: 'polygon(0 100%, 100% 140%, 100% 140%, 0 140%)' }} animate={{ clipPath: 'polygon(0 -40%, 100% 0%, 100% 140%, 0 140%)' }} exit={{ opacity: 1 }} transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}>
            <Image src={p.image} alt="" fill sizes="42vw" className="object-cover" />
          </motion.div>
        </AnimatePresence>
      </div>
      <ul className="border-b hair">
        {projects.map((x, n) => (
          <li key={x.slug} className="border-t hair">
            <Link href={to(`/projects/${x.slug}`)} onPointerEnter={() => setI(n)} onFocus={() => setI(n)} className="group block py-7 lg:py-9">
              {!compact && <span className="relative mb-5 block aspect-16/10 overflow-hidden lg:hidden"><Image src={x.image} alt="" fill sizes="100vw" className="object-cover" /></span>}
              <span className="flex items-start justify-between gap-5">
                <span lang="en" className="display display-md transition-transform duration-500 ease-gate group-hover:translate-x-3">{x.title}</span>
                <ArrowUpRight aria-hidden className="mt-0.5 size-7 shrink-0 transition-transform duration-500 ease-gate group-hover:-translate-y-1 group-hover:translate-x-1 lg:size-9" strokeWidth={1.75} />
              </span>
              <span className="soft mt-3 block max-w-[36em] text-[15px] leading-relaxed">{t.projects[x.slug].summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
