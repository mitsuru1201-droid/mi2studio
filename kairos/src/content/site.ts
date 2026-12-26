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
  title: 'KAIROS｜人のつながりから、新しいビジネスをつくる',
  description:
    'KAIROSは、人と人、企業と才能、アイデアとテクノロジーをつなぎ、新しいビジネスを生み出すビジネスプロデュースブランドです。事業開発、ブランド・IP開発、AIを活用した集客と販売まで。',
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
  portraitAlt: string
  intro: string[]
  beliefs: string[]
  close: string[]
} = {
  name: 'OBA MITSURU',
  title: 'BUSINESS PRODUCER',
  portrait: null,
  portraitAlt: 'KAIROS 創業者 Oba Mitsuru',
  intro: [
    '私が大切にしているのは、人と人とのつながりから生まれる可能性です。',
    '異なる業界、異なる才能、異なる価値観。その組み合わせによって、今まで存在しなかったビジネスが生まれる。',
  ],
  beliefs: ['人と人をつなぐこと。', '可能性を見つけること。', 'アイデアを形にすること。'],
  close: [
    'そして現在、AIという新しい力を活用することで、構想を実際のビジネスへと変えていく。',
    'KAIROSは、その思想を形にするためのブランドです。',
  ],
}
