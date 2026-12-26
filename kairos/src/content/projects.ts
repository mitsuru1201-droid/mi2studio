import type { StaticImageData } from 'next/image'
import fabric from '@/assets/img/fabric.jpg'
import screen from '@/assets/img/screen.jpg'
import towers from '@/assets/img/towers.jpg'
import city from '@/assets/img/city.jpg'
import slot from '@/assets/img/slot.jpg'

/**
 * 実績（事例）。公開の許可が取れ、内容を確認できたものだけを追加する。
 * 企業名・売上・成果は、確認できていない限り書かない。
 *
 * 例：
 *   {
 *     title: '…', client: '…（公開許可がある場合だけ）', year: '2027',
 *     image: caseImage, alt: '…',
 *     summary: '…', value: ['…'], scope: ['…'],
 *   }
 */
export type ProjectCase = {
  title: string
  client?: string
  year?: string
  image: StaticImageData
  alt: string
  summary: string
  value: string[]
  scope: string[]
}

export type ProjectCategory = {
  slug: string
  title: string
  image: StaticImageData
  alt: string
  summary: string
  /** 何と何がつながり、何になるか（図に出す） */
  link: { from: string; to: string; result: string }
  /** 提供価値 */
  value: string[]
  /** 担当範囲 */
  scope: string[]
  /** お問い合わせフォームで最初に選んでおく種別 */
  inquiry: string
  cases: ProjectCase[]
}

export const projects: ProjectCategory[] = [
  {
    slug: 'influencer-brand-development',
    title: 'Influencer Brand Development',
    image: fabric,
    alt: 'コンクリートの壁の前に吊るされた黒い布',
    summary: '発信力のある個人と企業が組み、その人にしかつくれないブランドを立ち上げる。',
    link: { from: '発信力のある個人', to: '企業', result: 'その人にしかつくれないブランド' },
    value: ['個性を商品の理由にする', '広告出演ではなく、共同の事業にする', 'ファンとの関係を販売までつなげる'],
    scope: ['コンセプト設計', '商品企画', 'パートナー企業の開拓', '販売導線の設計'],
    inquiry: 'Influencer Collaboration',
    cases: [],
  },
  {
    slug: 'ai-drama-social-marketing',
    title: 'AI Drama & Social Marketing',
    image: screen,
    alt: 'コンクリートのホールで、光るスクリーンの前に立つ人影',
    summary: 'AIでつくるショートドラマとSNS運用で、見られる物語を、選ばれる理由に変える。',
    link: { from: 'AIでつくる物語', to: 'SNS', result: '選ばれる理由' },
    value: ['広告として流されない、続きが気になる届け方', '少ない撮影で検証を重ねる制作体制', '視聴から問い合わせ・購入までの一本化'],
    scope: ['企画・脚本', 'AI映像制作', 'SNS運用設計', 'LINE・広告との連携'],
    inquiry: 'AI Marketing',
    cases: [],
  },
  {
    slug: 'fashion-beauty-business',
    title: 'Fashion & Beauty Business',
    image: slot,
    alt: 'コンクリートの壁の隙間から差し込む一筋の光',
    summary: 'ファッションと美容の領域で、世界観と事業性を両立させるブランドをつくる。',
    link: { from: '世界観', to: '事業性', result: '発売後も続くブランド' },
    value: ['世界観を、売り場と画面の両方で通す', '作り手・売り手・発信者を一つのチームにする', '発売後も続く企画の設計'],
    scope: ['ブランドプロデュース', '商品企画', 'コラボレーション企画', 'ビジュアルディレクション'],
    inquiry: 'Brand & Product Creation',
    cases: [],
  },
  {
    slug: 'ai-business-solutions',
    title: 'AI Business Solutions',
    image: city,
    alt: '窓の明かりが無数に灯る夜の都市の俯瞰',
    summary: 'AIを導入すること自体ではなく、事業のどこを伸ばすかから逆算して組み込む。',
    link: { from: '伸ばしたい事業', to: 'AI', result: '使い続けられる仕組み' },
    value: ['人がやるべき仕事に時間を戻す', '制作・接客・集計を一つの流れにする', '社内で使い続けられる形で残す'],
    scope: ['活用領域の見極め', '業務設計', 'マーケティング自動化', '運用支援'],
    inquiry: 'AI Marketing',
    cases: [],
  },
  {
    slug: 'strategic-partnerships',
    title: 'Strategic Partnerships',
    image: towers,
    alt: 'コンクリートの高層建築を真下から見上げた光景',
    summary: '業界の外にいる相手と組む。単独では選べなかった一手を、両者にとっての事業にする。',
    link: { from: '自社', to: '業界の外の相手', result: '両者にとっての事業' },
    value: ['これまで接点のなかった相手との出会い', '双方に利益が残る組み方の設計', '合意から実行までの伴走'],
    scope: ['パートナー探索', '条件の整理', '共同事業の企画', 'プロジェクト進行'],
    inquiry: 'Partnership',
    cases: [],
  },
]
