// v2 の文字と演出。各部品は Sequence の中で 0 フレーム始まりとして使う。
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {EASE, ramp} from './lib/Polish';

const LATIN = '"Oswald", "Noto Sans JP", sans-serif';
const JP = '"Noto Sans JP", sans-serif';
const WHITE = 'rgba(240,245,252,0.95)';
export const AMBER = '#e8a24a';

// ── 下から押し上がって出て、上へ抜けて消える行（マスクの中で動く） ──
type Line = {text: string; size: number; font?: 'latin' | 'jp'; weight?: number; tracking?: string; color?: string};
export const KText: React.FC<{
  lines: Line[];
  x: number;
  y: number;
  len: number;
  delay?: number;
  align?: 'left' | 'center' | 'right';
}> = ({lines, x, y, len, delay = 2, align = 'left'}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: 'absolute',
        left: align === 'left' ? x : undefined,
        right: align === 'right' ? 1080 - x : undefined,
        width: align === 'center' ? 1080 : undefined,
        top: y,
        textAlign: align,
      }}
    >
      {lines.map((l, i) => {
        const pIn = ramp(frame, delay + i * 3, 10, EASE.snappy);
        const pOut = ramp(frame, len - 6 + i, 5, EASE.exit);
        const ty = (1 - pIn) * 110 - pOut * 110;
        return (
          <div key={i} style={{overflow: 'hidden', lineHeight: 1.12, paddingBottom: 4}}>
            <div
              style={{
                transform: `translateY(${ty}%)`,
                fontFamily: l.font === 'jp' ? JP : LATIN,
                fontWeight: l.weight ?? (l.font === 'jp' ? 700 : 700),
                fontSize: l.size,
                letterSpacing: l.tracking ?? (l.font === 'jp' ? '0.08em' : '0.04em'),
                color: l.color ?? WHITE,
                whiteSpace: 'nowrap',
              }}
            >
              {l.text}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ── 1文字ずつ叩きつける大きな文字（ドロップ用） ──
export const SlamWord: React.FC<{word: string; y: number; size: number; len: number}> = ({word, y, size, len}) => {
  const frame = useCurrentFrame();
  const out = ramp(frame, len - 6, 6, EASE.exit);
  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        width: 1080,
        display: 'flex',
        justifyContent: 'center',
        fontFamily: LATIN,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: '0.02em',
        lineHeight: 1,
        opacity: 1 - out,
        transform: `translateY(${-out * 30}px)`,
      }}
    >
      {word.split('').map((ch, i) => {
        const p = ramp(frame, 1 + i * 1.2, 7, EASE.overshoot);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              color: WHITE,
              opacity: Math.min(1, p * 1.6),
              transform: `scale(${interpolate(p, [0, 1], [1.9, 1])})`,
              textShadow: '0 6px 30px rgba(0,6,20,0.55)',
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

// ── 字間が広がる文字（バッジ用） ──
export const SpreadWord: React.FC<{word: string; sub: string; y: number; len: number}> = ({word, sub, y, len}) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, 1, len - 2, EASE.out);
  const inO = ramp(frame, 1, 8, EASE.snappy);
  const out = ramp(frame, len - 5, 5, EASE.exit);
  return (
    <div style={{position: 'absolute', top: y, width: 1080, textAlign: 'center', opacity: inO * (1 - out)}}>
      <div
        style={{
          fontFamily: LATIN,
          fontWeight: 500,
          fontSize: 112,
          color: WHITE,
          letterSpacing: `${interpolate(p, [0, 1], [0.05, 0.42])}em`,
          paddingLeft: `${interpolate(p, [0, 1], [0.05, 0.42])}em`,
          lineHeight: 1,
        }}
      >
        {word}
      </div>
      <div style={{fontFamily: LATIN, fontWeight: 500, fontSize: 26, letterSpacing: '0.6em', color: 'rgba(240,245,252,0.6)', marginTop: 22}}>{sub}</div>
    </div>
  );
};

// ── 横に走る光の筋（ヘッドライトから出る。画面の中の光源） ──
export const Streak: React.FC<{y: number; cx: number}> = ({y, cx}) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, 0, 14, EASE.snappy);
  const o = interpolate(frame, [0, 3, 18, 26], [0, 1, 0.55, 0], {extrapolateRight: 'clamp'});
  const w = interpolate(p, [0, 1], [80, 2200]);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', opacity: o}}>
      <div
        style={{
          position: 'absolute',
          left: cx - w / 2,
          top: y - 3,
          width: w,
          height: 6,
          background: 'linear-gradient(90deg, transparent, rgba(120,170,255,0.6) 30%, rgba(235,245,255,1) 50%, rgba(120,170,255,0.6) 70%, transparent)',
          filter: 'blur(1.5px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: cx - w / 2,
          top: y - 40,
          width: w,
          height: 80,
          background: 'radial-gradient(ellipse at 50% 50%, rgba(140,180,255,0.35), transparent 60%)',
        }}
      />
    </AbsoluteFill>
  );
};

// ── ホイールに回る輪 ──
export const Ring: React.FC<{cx: number; cy: number; r: number}> = ({cx, cy, r}) => {
  const frame = useCurrentFrame();
  const draw = ramp(frame, 1, 12, EASE.snappy);
  const C = 2 * Math.PI * r;
  const out = ramp(frame, 22, 5, EASE.exit);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - out}}>
      <g transform={`rotate(${-90 + frame * 4} ${cx} ${cy})`}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(240,245,252,0.85)" strokeWidth={3} strokeDasharray={C} strokeDashoffset={C * (1 - draw)} />
        <circle cx={cx} cy={cy} r={r + 22} fill="none" stroke="rgba(240,245,252,0.35)" strokeWidth={2} strokeDasharray="4 14" opacity={draw} />
      </g>
      <circle cx={cx} cy={cy - r - 22} r={7} fill={AMBER} opacity={draw} transform={`rotate(${frame * 4 - 30} ${cx} ${cy})`} />
    </svg>
  );
};

// ── 横に流れる速度の線 ──
export const SpeedLines: React.FC<{len: number}> = ({len}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 3, len - 6, len], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const lines = Array.from({length: 16}, (_, i) => {
    const h = Math.sin(i * 91.7) * 0.5 + 0.5;
    const y = 300 + h * 1320;
    const len2 = 240 + ((i * 137) % 420);
    const speed = 70 + ((i * 53) % 60);
    const x = ((i * 311 + frame * speed) % (1080 + len2 * 2)) - len2;
    return {y, len: len2, x, t: 1 + (i % 3)};
  });
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: o * 0.6, mixBlendMode: 'screen'}}>
      {lines.map((l, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: 1080 - l.x - l.len,
            top: l.y,
            width: l.len,
            height: l.t,
            background: 'linear-gradient(90deg, transparent, rgba(220,235,255,0.9), transparent)',
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

// ── 横から叩き込むように入る（ぶれ付き） ──
export const WhipIn: React.FC<{children: React.ReactNode; dir?: 1 | -1}> = ({children, dir = 1}) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, 0, 7, EASE.snappy);
  const x = (1 - p) * 260 * dir;
  const blur = (1 - p) * 22;
  return (
    <AbsoluteFill style={{background: '#05070c'}}>
      <AbsoluteFill style={{transform: `translateX(${x}px) scale(${1 + (1 - p) * 0.12})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined}}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
