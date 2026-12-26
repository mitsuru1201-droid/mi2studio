import type { StaticImageData } from 'next/image'
import towers from '@/assets/img/towers.jpg'
import fabric from '@/assets/img/fabric.jpg'
import city from '@/assets/img/city.jpg'
import screen from '@/assets/img/screen.jpg'

export type Service = {
  id: string
  title: string[]
  summary: string
  services: string[]
  /** 詳細ページで使う「こんなときに」 */
  when: string[]
  image: StaticImageData
  alt: string
  layout: 'wide' | 'left' | 'right'
  tone: 'ink' | 'concrete' | 'paper'
}

export const services: Service[] = [
  {
    id: 'business-development',
    title: ['BUSINESS', 'DEVELOPMENT'],
    summary: '企業や個人が持つ可能性を発見し、新しい事業やビジネスモデルを企画・構築する。',
    services: ['新規事業開発', '事業企画', 'ビジネスパートナー開拓', '戦略的アライアンス', '事業プロデュース'],
    when: [
      '新しい事業を始めたいが、何から組み立てるか決まっていない',
      '自社にない技術や販路を持つ相手と組みたい',
      '構想はあるのに、動かす人がいない',
    ],
    image: towers,
    alt: 'コンクリートの高層建築を真下から見上げた光景',
    layout: 'wide',
    tone: 'ink',
  },
  {
    id: 'brand-ip',
    title: ['BRAND & IP', 'CREATION'],
    summary: 'インフルエンサー、芸能人、クリエイター、企業の個性を活かしたブランド・商品開発。',
    services: ['インフルエンサーブランド', 'IPビジネス', '商品企画', 'ブランドプロデュース', 'コラボレーション企画'],
    when: [
      '自分の名前や世界観を、商品やブランドにしたい',
      '発信力のある人と、単発の広告ではなく事業をつくりたい',
      '持っているIPの次の使い道を探している',
    ],
    image: fabric,
    alt: 'コンクリートの壁の前に吊るされた黒い布',
    layout: 'left',
    tone: 'concrete',
  },
  {
    id: 'ai-marketing',
    title: ['AI MARKETING', '& GROWTH'],
    summary: 'AIを活用し、コンテンツ制作から顧客獲得、販売までの仕組みを構築する。',
    services: [
      'AIコンテンツ制作',
      'AIドラマ',
      'SNSマーケティング',
      '広告戦略',
      'LINEマーケティング',
      '顧客獲得導線設計',
      '販売戦略',
    ],
    when: [
      '良い商品はあるのに、知られていない',
      '投稿や広告が、販売までつながっていない',
      'AIを使いたいが、事業のどこに効くのか見えない',
    ],
    image: city,
    alt: '窓の明かりが無数に灯る夜の都市の俯瞰',
    layout: 'wide',
    tone: 'ink',
  },
  {
    id: 'creative-digital',
    title: ['CREATIVE & DIGITAL', 'SOLUTIONS'],
    summary: '企業の価値を伝えるクリエイティブとデジタル技術を活用する。',
    services: ['映像制作', 'SNSコンテンツ企画', 'デジタルマーケティング', 'AI活用支援', 'マーケティング自動化'],
    when: [
      '自社の価値が、見た目や言葉で伝わりきっていない',
      '制作と運用がばらばらで、積み上がらない',
      '手作業のマーケティング業務を減らしたい',
    ],
    image: screen,
    alt: 'コンクリートのホールで、光るスクリーンの前に立つ人影',
    layout: 'right',
    tone: 'paper',
  },
]
