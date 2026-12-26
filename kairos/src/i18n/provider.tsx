'use client'
import { createContext, useContext } from 'react'
import { localize, type Lang } from './config'
import type { Dict } from './ja'

const Ctx = createContext<{ lang: Lang; t: Dict } | null>(null)

export function LangProvider({ lang, t, children }: { lang: Lang; t: Dict; children: React.ReactNode }) {
  return <Ctx.Provider value={{ lang, t }}>{children}</Ctx.Provider>
}

export function useLang() {
  const v = useContext(Ctx)
  if (!v) throw new Error('LangProvider がありません')
  return { ...v, to: (path: string) => localize(v.lang, path) }
}
