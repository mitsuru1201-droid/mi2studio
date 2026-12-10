// 857 提案動画：共通の設定。差し替える値はここに集める。
import '@fontsource/noto-sans-jp/500.css';
import '@fontsource/noto-sans-jp/700.css';
import '@fontsource/noto-sans-jp/900.css';
import '@fontsource/anton/400.css';

export const FPS = 30;

// ── 差し替え箇所（README 参照）─────────────────────────────
// 連絡先・LINE URL は未確定。確定したらこの文字列を書き換える。
export const CONTACT = '[連絡先をここに入力]';

// ── 色・書体（857 Midnight の系統：インクの黒、ティールの影、アンバーの強調）──
export const C = {
  ink: '#07090d',
  ink2: '#0d1117',
  paper: '#f4f1ea',
  dim: 'rgba(244,241,234,0.62)',
  amber: '#f2a541',
  amberDeep: '#c97b1c',
  teal: '#3fb3ad',
};
export const JP = '"Noto Sans JP", sans-serif';
export const NUM = '"Anton", "Noto Sans JP", sans-serif';

// 映像のグレード：影を少し青緑へ、ハイライトは暖かく。生成映像のばらつきを揃える。
export const GRADE = 'contrast(1.08) saturate(0.9) brightness(0.92)';

// ── 本編のセクション（フレーム）──
// カット1（フック）とカット4（実績）は独立ファイル。差し替えは sections/ を入れ替えるだけ。
export const MAIN = {
  hook: {from: 0, len: 150},
  problem: {from: 150, len: 390},
  solution: {from: 540, len: 570},
  results: {from: 1110, len: 590},
  cta: {from: 1700, len: 400},
};
export const MAIN_DURATION = 2100; // 70 秒

// 縦版（ショート）：フック＋実績＋CTA
export const VERT = {
  hook: {from: 0, len: 150},
  results: {from: 150, len: 440},
  cta: {from: 590, len: 330},
};
export const VERT_DURATION = 920; // 約 30.7 秒

// ナレーションの開始位置（各セクションの先頭からのフレーム）
export const VO_OFFSET = {hook: 8, problem: 10, solution: 12, results: 12, cta: 12};
export const VO_LEN = {hook: 73, problem: 311, solution: 467, results: 414, cta: 306}; // 実測（秒×30）
