import type { Metadata } from 'next'
import { projects, type ProjectSlug } from '@/content/projects'
import { nav } from '@/content/site'
import { LANGS, LANG_INFO, localize, type Lang } from '@/i18n/config'
import { dicts } from '@/i18n/dicts'

/** 日本語以外。/en /ko /zh のページになる */
export const langParams = () => LANGS.filter((l) => l !== 'ja').map((lang) => ({ lang }))
export const slugParams = () => projects.map(({ slug }) => ({ slug }))
export const allPaths = [...nav.map((n) => n.href), ...projects.map((p) => `/projects/${p.slug}`)]

/** 同じページの各言語版を、検索エンジンに伝える */
export const languages = (path: string) => ({ ...Object.fromEntries(LANGS.map((l) => [LANG_INFO[l].tag, localize(l, path)])), 'x-default': path })

const PAGES = {
  about: ['ABOUT', '/about'], whatWeDo: ['WHAT WE DO', '/what-we-do'], approach: ['OUR APPROACH', '/approach'],
  projects: ['PROJECTS', '/projects'], founder: ['FOUNDER', '/founder'], contact: ['CONTACT', '/contact'],
} as const

const alternates = (lang: Lang, path: string) => ({ canonical: localize(lang, path), languages: languages(path) })
export const homeMeta = (lang: Lang): Metadata => ({ alternates: alternates(lang, '/') })
export const pageMeta = (lang: Lang, page: keyof typeof PAGES): Metadata => ({ title: PAGES[page][0], description: dicts[lang].meta[page], alternates: alternates(lang, PAGES[page][1]) })
export const projectMeta = (lang: Lang, slug: string): Metadata => {
  const p = projects.find((x) => x.slug === slug)
  return p ? { title: p.title, description: dicts[lang].projects[p.slug as ProjectSlug].summary, alternates: alternates(lang, `/projects/${slug}`) } : {}
}

export type LangProps = { params: Promise<{ lang: Lang }> }
export const formConnected = () => Boolean(process.env.CONTACT_WEBHOOK_URL)
