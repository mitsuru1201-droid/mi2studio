export const LANGS = ['ja', 'en', 'ko', 'zh'] as const
export type Lang = (typeof LANGS)[number]

/** tag: HTMLと検索エンジン向けの言語コード */
export const LANG_INFO: Record<Lang, { name: string; short: string; tag: string; og: string }> = {
  ja: { name: '日本語', short: 'JA', tag: 'ja', og: 'ja_JP' },
  en: { name: 'English', short: 'EN', tag: 'en', og: 'en_US' },
  ko: { name: '한국어', short: 'KO', tag: 'ko', og: 'ko_KR' },
  zh: { name: '中文', short: 'ZH', tag: 'zh-Hans', og: 'zh_CN' },
}

/** 日本語は今のURLのまま。ほかの言語は /en /ko /zh を頭につける */
export const localize = (lang: Lang, path: string) => (lang === 'ja' ? path : `/${lang}${path === '/' ? '' : path}`)

/** 言語の頭を外した、共通のパス */
export const bare = (path: string) => path.replace(/^\/(en|ko|zh)(?=\/|$)/, '') || '/'
