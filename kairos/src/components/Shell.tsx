import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource/zen-kaku-gothic-new/500.css'
import '@fontsource/zen-kaku-gothic-new/700.css'
import '@/app/globals.css'
import { site, social } from '@/content/site'
import { LANG_INFO, type Lang } from '@/i18n/config'
import { dicts } from '@/i18n/dicts'
import { LangProvider } from '@/i18n/provider'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { Cursor } from '@/components/Cursor'
import { Motion } from '@/components/Motion'

const OG = { url: '/og.jpg', width: 1200, height: 630, alt: 'KAIROS — HUMAN CONNECTION CREATIVITY' }

export const baseMetadata = (lang: Lang): Metadata => ({
  metadataBase: new URL(site.url),
  title: { default: dicts[lang].meta.title, template: lang === 'ja' ? '%s｜KAIROS' : '%s | KAIROS' },
  description: dicts[lang].meta.description,
  applicationName: site.name,
  openGraph: { type: 'website', siteName: site.name, locale: LANG_INFO[lang].og, images: [OG] },
  twitter: { card: 'summary_large_image', images: [OG] },
  icons: { icon: { url: '/icon.svg', type: 'image/svg+xml' } },
  formatDetection: { telephone: false },
})
export const viewport: Viewport = { themeColor: '#080808', colorScheme: 'dark', viewportFit: 'cover' }

const jsonLd = (lang: Lang) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization', '@id': `${site.url}/#org`, name: site.name, url: site.url, slogan: site.tagline.join(' '),
      description: dicts[lang].meta.description, logo: `${site.url}/icon.svg`, founder: { '@id': `${site.url}/#founder` },
      ...(social.some((s) => s.href) && { sameAs: social.flatMap((s) => s.href ?? []) }),
    },
    { '@type': 'Person', '@id': `${site.url}/#founder`, name: 'Oba Mitsuru', jobTitle: 'Business Producer', worksFor: { '@id': `${site.url}/#org` } },
    { '@type': 'WebSite', '@id': `${site.url}/#site`, name: site.name, url: site.url, inLanguage: LANG_INFO[lang].tag, publisher: { '@id': `${site.url}/#org` } },
  ],
})

/** 全言語共通の外枠 */
export function Shell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const t = dicts[lang]
  return (
    <html lang={LANG_INFO[lang].tag} data-scroll-behavior="smooth">
      <body>
        <noscript><style>{'[data-reveal]{opacity:1!important;transform:none!important}'}</style></noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(lang)).replace(/</g, '\\u003c') }} />
        <a href="#main" className="fixed left-4 top-3 z-[70] -translate-y-24 bg-signal px-5 py-3 font-bold text-ink focus:translate-y-0">{t.ui.skip}</a>
        <LangProvider lang={lang} t={t}><Motion>
          <Header />
          <main id="main" tabIndex={-1} className="outline-none">{children}</main>
          <Footer />
          <Cursor />
        </Motion></LangProvider>
      </body>
    </html>
  )
}
