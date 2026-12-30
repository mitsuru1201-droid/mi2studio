import type { StaticImageData } from 'next/image'
import type { Lang } from '@/i18n/config'
import type { Dict } from '@/i18n/ja'
import type { INQUIRY_TYPES } from '@/lib/contact'
import resonance from '@/assets/img/resonance.jpg'
import awareness from '@/assets/img/awareness.jpg'
import meet from '@/assets/img/meet.jpg'
import sales from '@/assets/img/sales.jpg'
import fashion from '@/assets/img/fashion.jpg'

/** 文章は src/i18n の各言語の辞書にある */
export type ProjectSlug = keyof Dict['projects']

/**
 * 実績（事例）。公開の許可が取れ、内容を確認できたものだけを追加する。
 * 企業名・売上・成果は、確認できていない限り書かない。
 * 文章は4言語ぶん必要（1つでも抜けると型エラーになる）。
 *
 * 例：
 *   {
 *     id: '…', client: '…（公開許可がある場合だけ）', year: '2027', image: caseImage,
 *     text: { ja: { title: '…', alt: '…', summary: '…', value: ['…'], scope: ['…'] }, en: {…}, ko: {…}, zh: {…} },
 *   }
 */
export type ProjectCase = {
  id: string
  client?: string
  year?: string
  image: StaticImageData
  text: Record<Lang, { title: string; alt: string; summary: string; value: string[]; scope: string[] }>
}

export type ProjectCategory = {
  slug: ProjectSlug
  title: string
  image: StaticImageData
  /** お問い合わせフォームで最初に選んでおく種別 */
  inquiry: (typeof INQUIRY_TYPES)[number]
  cases: ProjectCase[]
}

export const projects: ProjectCategory[] = [
  {
    slug: 'influencer-brand-development',
    title: 'Influencer Brand Development',
    image: resonance,
    inquiry: 'Influencer Collaboration',
    cases: [],
  },
  {
    slug: 'ai-drama-social-marketing',
    title: 'AI Drama & Social Marketing',
    image: awareness,
    inquiry: 'AI Marketing',
    cases: [],
  },
  {
    slug: 'fashion-beauty-business',
    title: 'Fashion & Beauty Business',
    image: fashion,
    inquiry: 'Brand & Product Creation',
    cases: [],
  },
  {
    slug: 'ai-business-solutions',
    title: 'AI Business Solutions',
    image: sales,
    inquiry: 'AI Marketing',
    cases: [],
  },
  {
    slug: 'strategic-partnerships',
    title: 'Strategic Partnerships',
    image: meet,
    inquiry: 'Partnership',
    cases: [],
  },
]
