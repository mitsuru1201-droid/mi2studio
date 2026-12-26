import type { MetadataRoute } from 'next'
import { site } from '@/content/site'
import { LANGS, localize } from '@/i18n/config'
import { allPaths, languages } from '@/routes'

const abs = (p: string) => site.url + (p === '/' ? '' : p)

export default function sitemap(): MetadataRoute.Sitemap {
  return allPaths.flatMap((path) => {
    const alternates = { languages: Object.fromEntries(Object.entries(languages(path)).map(([k, v]) => [k, abs(v)])) }
    return LANGS.map((l) => ({ url: abs(localize(l, path)), alternates }))
  })
}
