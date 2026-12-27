import type { StaticImageData } from 'next/image'
import type { Lang } from '@/i18n/config'

/**
 * ビジネスパートナー。本人から掲載の許可（名前・写真・紹介文・リンク）をもらえた人だけを追加する。
 * 経歴や実績は、本人に確認できたことだけを書く。0人の間、本番サイトにこの欄は出ない。
 *
 * 追加のしかた：
 *   1. 写真を src/assets/img/partners/ に置く（縦長 4:5、長辺1200px以上。サイト側で白黒にそろう）
 *   2. import taro from '@/assets/img/partners/taro.jpg' を追加し、下のように書く
 *   {
 *     id: 'taro', name: 'TARO YAMADA', portrait: taro, href: 'https://…（任意）',
 *     text: { ja: { name: '山田 太郎', role: '…', line: '…', can: ['…'] }, en: {…}, ko: {…}, zh: {…} },
 *   }
 */
export type Stat = { value: string; unit: string; label: string }

export type Partner = {
  id: string
  /** 大きく見せる英字表記 */
  name: string
  /** 会社名・屋号。名前の下に小さく添える */
  company?: string
  portrait: StaticImageData
  href?: string
  text: Record<Lang, {
    name?: string
    role: string
    /** 一行で伝える、その人の仕事 */
    line: string
    /** できること。短い名詞で3つまで */
    can: string[]
    /** 実績と成果。画面やURLで確認でき、関係者の了解があるものだけ。数字を載せるときは note を必ず添える */
    record?: Stat[]
    result?: Stat[]
    note?: string
  }>
}

export const partners: Partner[] = []

/** 確認用ページでだけ、空の掲載枠を見せる。本番では設定しない */
export const partnerSlots = process.env.NEXT_PUBLIC_PARTNER_SLOTS === '1'
