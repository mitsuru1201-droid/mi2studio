import type { Lang } from './config'
import { ja, type Dict } from './ja'
import { en } from './en'
import { ko } from './ko'
import { zh } from './zh'

/** サーバー側で使う。ブラウザには、表示中の言語の1つだけを LangProvider で渡す */
export const dicts: Record<Lang, Dict> = { ja, en, ko, zh }
