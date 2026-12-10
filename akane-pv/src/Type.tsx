// テロップと締め。video-shotcraft のレシピ：
//  - Slam      … effects/slam-entrance-moves（文字が画面の手前から一字ずつ砸ち込まれ、止まる）＋抜けは甩り
//  - MaskWord  … opening/text-as-mask（文字の形の窓の中で映像が高速で切り替わり、拍で文字が膨らんで全画面に）
//  - Collage   … rhythm/panel-grid-moves＋ui-entrance/wall-reveal（全世界のタイルがドミノで並び、中心へ吸い込まれる）
//  - LogoEnd   … transition/white-flash-logo-simplify-cut（白い閃光の中から社名とロゴが立つ）
import React from 'react';
import {AbsoluteFill, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Img} from 'remotion';
import {C, COMPANY, GRADE, JP, LOGO_FILE} from './config';

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const easeIn = (t: number) => Math.pow(clamp(t), 2.4);
const h = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ───────── Slam：一字ずつ手前から砸ち込む ─────────
// len フレーム表示。最後の 5 フレームで exit 方向へ甩り抜ける。
export const Slam: React.FC<{
  text: string;
  len: number;
  size: number;
  exit?: 'L' | 'R' | 'U' | 'zoom';
  stagger?: number;
  y?: number; // 画面上の縦位置（0–1）
  accentLast?: boolean;
}> = ({text, len, size, exit = 'L', stagger = 2, y = 0.5, accentLast = true}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const chars = [...text];
  const out = clamp((f - (len - 5)) / 5);
  const oa = easeIn(out);
  const ox = exit === 'L' ? -width * 0.6 * oa : exit === 'R' ? width * 0.6 * oa : 0;
  const oy = exit === 'U' ? -height * 0.5 * oa : 0;
  const osc = exit === 'zoom' ? 1 + 3 * oa : 1;
  const oblur = out > 0 ? Math.min(40, oa * 60) : 0;
  // 下線（茜色）
  const bar = ease((f - chars.length * stagger) / 8);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: height * y,
          transform: `translate(${ox}px, calc(-50% + ${oy}px)) scale(${osc})`,
          filter: oblur > 0.5 ? `blur(${oblur.toFixed(1)}px)` : undefined,
          opacity: exit === 'zoom' ? 1 - out : 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div style={{display: 'flex'}}>
          {chars.map((ch, i) => {
            const k = f - i * stagger;
            const sp = spring({frame: k, fps, config: {damping: 13, stiffness: 320, mass: 0.6}});
            const sc = k < 0 ? 0 : 2.6 - 1.6 * sp;
            const op = clamp(k / 3);
            const bl = k < 0 ? 0 : Math.max(0, 14 * (1 - clamp(k / 5)));
            const accent = accentLast && i === chars.length - 1 && (ch === '。' || ch === '、');
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  fontFamily: JP,
                  fontWeight: 900,
                  fontSize: size,
                  lineHeight: 1.08,
                  letterSpacing: '-0.01em',
                  color: accent ? C.akaneHi : C.paper,
                  transform: `scale(${sc.toFixed(3)}) rotate(${((1 - sp) * (i % 2 ? 7 : -7)).toFixed(2)}deg)`,
                  opacity: op,
                  filter: bl > 0.4 ? `blur(${bl.toFixed(1)}px)` : undefined,
                  textShadow: '0 6px 30px rgba(0,0,0,0.55), 0 2px 6px rgba(0,0,0,0.6)',
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>
        <div style={{width: size * chars.length * 0.82 * bar, height: Math.max(8, size * 0.06), background: C.akane, marginTop: size * 0.04, boxShadow: '0 4px 18px rgba(0,0,0,0.35)'}} />
      </div>
    </AbsoluteFill>
  );
};

// ───────── MaskWord：文字の窓の中で世界が切り替わる ─────────
// 黒地に白文字＋映像を multiply → 映像は文字の中だけに見える。expandAt で文字が指数的に膨らみ全画面へ。
export const MaskWord: React.FC<{word: string; size: number; clips: number[]; every: number; expandAt: number}> = ({word, size, clips, every, expandAt}) => {
  const f = useCurrentFrame();
  const wipe = ease(f / 6);
  const t = clamp((f - expandAt) / 9);
  const S = f < expandAt ? 1.04 - 0.04 * wipe : Math.pow(40, Math.pow(t, 1.8));
  const idx = Math.min(clips.length - 1, Math.floor(f / every));
  const take = clamp((f - expandAt - 6) / 3);
  const word$ = (color: string) => (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div
        style={{
          fontFamily: JP,
          fontWeight: 900,
          fontSize: size,
          lineHeight: 1,
          color,
          letterSpacing: '-0.03em',
          transform: `scale(${S})`,
          transformOrigin: '30% 55%',
          clipPath: `inset(${(1 - wipe) * 100}% 0 0 0)`,
          whiteSpace: 'nowrap',
        }}
      >
        {word}
      </div>
    </AbsoluteFill>
  );
  const vid = (n: number) => (
    <OffthreadVideo src={staticFile(`clips/c${n}.mp4`)} startFrom={36} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: GRADE}} />
  );
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <AbsoluteFill style={{isolation: 'isolate', background: '#000'}}>
        {word$('#fff')}
        <AbsoluteFill style={{mixBlendMode: 'multiply', transform: `scale(${1.15 - 0.05 * ((f % every) / every)})`}}>{vid(clips[idx])}</AbsoluteFill>
        {word$('rgba(248,245,239,0.22)')}
      </AbsoluteFill>
      {take > 0 && <AbsoluteFill style={{opacity: take}}>{vid(clips[idx])}</AbsoluteFill>}
    </AbsoluteFill>
  );
};

// ───────── Collage：全部の世界がタイルで並び、中心へ吸い込まれる ─────────
// cols×rows のタイルが中心から外へドミノで返る → ゆっくり引く → collapseAt から中心へ加速して消える。
export const Collage: React.FC<{clips: number[]; cols: number; rows: number; collapseAt: number; len: number}> = ({clips, cols, rows, collapseAt, len}) => {
  const f = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const gap = 10;
  const tw = (W - gap * (cols + 1)) / cols;
  const th = (H - gap * (rows + 1)) / rows;
  const cam = interpolate(f, [0, collapseAt], [1.28, 1.0], {extrapolateRight: 'clamp', easing: (t) => 1 - Math.pow(1 - t, 2)});
  const col = easeIn((f - collapseAt) / Math.max(1, len - collapseAt));
  const tiles = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const cx = gap + c * (tw + gap) + tw / 2;
      const cy = gap + r * (th + gap) + th / 2;
      const d = Math.hypot((cx - W / 2) / W, (cy - H / 2) / H);
      const k = f - d * 18; // 中心から外へ
      const flip = ease(k / 6);
      const dx = (W / 2 - cx) * col;
      const dy = (H / 2 - cy) * col;
      tiles.push(
        <div
          key={i}
          style={{
            position: 'absolute',
            left: cx - tw / 2,
            top: cy - th / 2,
            width: tw,
            height: th,
            overflow: 'hidden',
            borderRadius: 6,
            opacity: k < 0 ? 0 : 1 - col * 0.4,
            transform: `translate(${dx}px, ${dy}px) perspective(1200px) rotateY(${(1 - flip) * 90}deg) scale(${(1 - col * 0.85) * (0.9 + 0.1 * flip)}) rotate(${col * (h(i) - 0.5) * 50}deg)`,
          }}
        >
          <OffthreadVideo src={staticFile(`clips/c${clips[i % clips.length]}.mp4`)} startFrom={Math.round(h(i + 9) * 40)} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: GRADE}} />
        </div>,
      );
    }
  }
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <AbsoluteFill style={{transform: `scale(${cam})`}}>{tiles}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// ───────── LogoEnd：白い閃光の中から社名とロゴ ─────────
export const LogoEnd: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const V = height > width;
  const white = interpolate(f, [0, 2, 14], [1, 1, 0], {extrapolateRight: 'clamp', easing: (t) => 1 - Math.pow(1 - t, 3)});
  const sp = spring({frame: f - 2, fps, config: {damping: 15, stiffness: 180}});
  const name = ease((f - 8) / 12);
  const fadeOut = clamp((f - (len - 10)) / 10);
  const push = 1 + 0.03 * (f / len);
  const mark = V ? 220 : 200;
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `scale(${push})`}}>
        <div style={{transform: `scale(${1.25 - 0.25 * sp})`, opacity: clamp(f / 3), display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          {LOGO_FILE ? (
            <Img src={staticFile(LOGO_FILE)} style={{height: mark, objectFit: 'contain'}} />
          ) : (
            // ロゴのプレースホルダ（実ロゴが届いたら LOGO_FILE で差し替え）
            <div style={{width: mark, height: mark, border: `4px dashed ${C.dim}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(200,36,58,0.16)'}}>
              <div style={{fontFamily: JP, fontWeight: 700, fontSize: mark * 0.17, color: C.dim, letterSpacing: '0.2em'}}>LOGO</div>
            </div>
          )}
          <div style={{width: (V ? 520 : 640) * name, height: 6, background: C.akane, margin: `${V ? 46 : 40}px 0 ${V ? 40 : 34}px`}} />
          <div style={{fontFamily: JP, fontWeight: 900, fontSize: V ? 66 : 76, color: C.paper, letterSpacing: '0.06em', opacity: name, transform: `translateY(${(1 - name) * 30}px)`, whiteSpace: 'nowrap'}}>{COMPANY}</div>
        </div>
      </AbsoluteFill>
      {white > 0 && <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, #ffffff, #fff6ee 60%, #ffe9e0)', opacity: white}} />}
      {fadeOut > 0 && <AbsoluteFill style={{background: '#000', opacity: fadeOut}} />}
    </AbsoluteFill>
  );
};
