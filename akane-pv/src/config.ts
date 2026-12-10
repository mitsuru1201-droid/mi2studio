// アカネ AI動画制作 PV：共通の設定。差し替える値はここに集める。
import '@fontsource/noto-sans-jp/700.css';
import '@fontsource/noto-sans-jp/900.css';
import '@fontsource/anton/400.css';

export const FPS = 30;

// ── 音楽の拍（BGM「Cat Walk」Arulo / Mixkit、130 BPM）──
// public/audio/bgm.wav は 0 秒が 1 拍目のキックになるよう編集済み。1 拍 = 0.46156 秒。
export const BEAT = 0.46156;
export const bf = (beat: number) => Math.round(beat * BEAT * FPS);

// ── 差し替え箇所（README 参照）──
export const COMPANY = '株式会社アカネソリューションズ';
// ロゴは未支給。public/logo.png を置いて LOGO_FILE に名前を入れると差し替わる（空なら仮の枠を表示）。
export const LOGO_FILE = '';

// ── 色・書体：茜色（あかねいろ）を差し色に、白と墨 ──
export const C = {
  ink: '#050608',
  paper: '#f8f5ef',
  akane: '#c8243a',
  akaneHi: '#ff4b5c',
  dim: 'rgba(248,245,239,0.7)',
};
export const JP = '"Noto Sans JP", sans-serif';

// 生成映像の色をそろえる軽いグレード
export const GRADE = 'contrast(1.07) saturate(1.06)';

// 本編：音楽 45.46 秒＋余白
export const MAIN_DURATION = 1365; // 45.5 秒
// 縦版：音楽 30.2 秒
export const VERT_DURATION = 906; // 30.2 秒
