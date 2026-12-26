import type { StaticImageData } from 'next/image'

const url =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  'http://localhost:3000'

export const site = {
  name: 'KAIROS',
  url: url.replace(/\/$/, ''),
  concept: 'HUMAN CONNECTION CREATIVITY',
  tagline: ['CREATE THE MOMENT.', 'CREATE THE FUTURE.'],
}

/** hrefが決まったらURLを入れる。nullの間はリンクにせず「準備中」と表示する */
export const social: { label: string; href: string | null }[] = [
  { label: 'Instagram', href: null },
  { label: 'LinkedIn', href: null },
]

export const nav = [
  { label: 'HOME', href: '/' },
  { label: 'ABOUT', href: '/about' },
  { label: 'WHAT WE DO', href: '/what-we-do' },
  { label: 'OUR APPROACH', href: '/approach' },
  { label: 'PROJECTS', href: '/projects' },
  { label: 'FOUNDER', href: '/founder' },
  { label: 'CONTACT', href: '/contact' },
]

/**
 * 本人の写真に差し替えるとき：
 *   1. src/assets/img/founder.jpg を置く（縦長 4:5、長辺1600px以上）
 *   2. import portrait from '@/assets/img/founder.jpg' を追加し、portrait に入れる
 * nullの間は、空の椅子の画像と「準備中」の表示になる
 */
export const founder: {
  name: string
  title: string
  portrait: StaticImageData | null
} = {
  name: 'OBA MITSURU',
  title: 'BUSINESS PRODUCER',
  portrait: null,
}
