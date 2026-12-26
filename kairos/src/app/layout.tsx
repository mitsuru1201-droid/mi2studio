import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/archivo/wdth.css'
import '@fontsource/zen-kaku-gothic-new/500.css'
import '@fontsource/zen-kaku-gothic-new/700.css'
import './globals.css'
import { site, social } from '@/content/site'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { Cursor } from '@/components/Cursor'
import { Motion } from '@/components/Motion'

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: '%s｜KAIROS' },
  description: site.description,
  applicationName: site.name,
  openGraph: { type: 'website', siteName: site.name, locale: 'ja_JP' },
  twitter: { card: 'summary_large_image' },
  formatDetection: { telephone: false },
}
export const viewport: Viewport = { themeColor: '#080808', colorScheme: 'dark', viewportFit: 'cover' }

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization', '@id': `${site.url}/#org`, name: site.name, url: site.url, slogan: site.tagline.join(' '),
      description: site.description, logo: `${site.url}/icon.svg`, founder: { '@id': `${site.url}/#founder` },
      ...(social.some((s) => s.href) && { sameAs: social.flatMap((s) => s.href ?? []) }),
    },
    { '@type': 'Person', '@id': `${site.url}/#founder`, name: 'Oba Mitsuru', jobTitle: 'Business Producer', worksFor: { '@id': `${site.url}/#org` } },
    { '@type': 'WebSite', '@id': `${site.url}/#site`, name: site.name, url: site.url, inLanguage: 'ja', publisher: { '@id': `${site.url}/#org` } },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" data-scroll-behavior="smooth">
      <body>
        <noscript><style>{'[data-reveal]{opacity:1!important;transform:none!important}'}</style></noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
        <a href="#main" className="fixed left-4 top-3 z-[70] -translate-y-24 bg-signal px-5 py-3 font-bold text-ink focus:translate-y-0">本文へ移動</a>
        <Motion>
          <Header />
          <main id="main" tabIndex={-1} className="outline-none">{children}</main>
          <Footer />
          <Cursor />
        </Motion>
      </body>
    </html>
  )
}
