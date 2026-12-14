// 部品集：写真・動画・括弧スキャン・帯ずれ切り替え・テロップ
// 色は昼の写真に合わせて暖色。暗く沈めない（Jeep の Waviboy 版の反省）
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/anton/400.css';
import '@fontsource/noto-sans-jp/700.css';
import '@fontsource/noto-sans-jp/900.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/cormorant-garamond/600-italic.css';
import {EASE, ramp} from './lib/Polish';

export const W = 1080;
export const H = 1920;
export const FPS = 30;

export const INK = '#17110c'; // 焦げ茶の黒
export const CREAM = '#fbf3e6';
export const CHILI = '#e2412b'; // キムチの赤
export const EMBER = '#ff9a3c'; // 炭火の橙
export const GRADE = 'contrast(1.05) saturate(1.04) brightness(1.02) sepia(0.12)';
export const SERIF = '"Cormorant Garamond", serif';
export const GOLD = '#d9b77e';
export const LATIN = '"Anton", "Noto Sans JP", sans-serif';
export const JP = '"Noto Sans JP", sans-serif';

export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const useFonts = () => {
  const [handle] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    Promise.all([
      document.fonts.load('400 100px Anton', '0123456789.NAMULGIBIERCHESX×-'),
      document.fonts.load('400 100px Anton', "ABCDEFGHIJKLMNOPQRSTUVWXYZ'!&·●"),
      document.fonts.load('italic 500 100px "Cormorant Garamond"', 'Thank you for the lovely meals. Namul Gibier Koko Shige Unpapa Cheers'),
      document.fonts.load('600 100px "Cormorant Garamond"', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789.&·—'),
    ])
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);
};

// 衝撃の揺れ（crash-zoom-punch）：指数減衰
export const shake = (frame: number, at: number, amp = 16) => {
  const t = frame - at;
  if (t < 0 || t > 14) return {x: 0, y: 0, r: 0};
  const env = amp * Math.exp(-t / 1.8);
  return {x: env * 0.55 * Math.sin(t * 2.4 + 0.6), y: env * Math.cos(t * 2.9), r: env * 0.025 * Math.sin(t * 3.7 + 1.9)};
};

// 写真（3:4、1440x1920）。焦点 (fx,fy) を (cx,cy) に置いて zoom 倍。画面の端が出ないように焦点を詰める
export const Photo: React.FC<{src: string; fx?: number; fy?: number; zoom?: number; cx?: number; cy?: number; filter?: string; style?: React.CSSProperties}> = ({
  src,
  fx = 0.5,
  fy = 0.5,
  zoom = 1,
  cx = 540,
  cy = 960,
  filter = GRADE,
  style,
}) => {
  const w = 1440 * zoom;
  const h = 1920 * zoom;
  const left = Math.min(0, Math.max(W - w, cx - fx * w));
  const top = Math.min(0, Math.max(H - h, cy - fy * h));
  return <Img src={staticFile(`photos/${src}.jpg`)} style={{position: 'absolute', left, top, width: w, height: h, filter, ...style}} />;
};

// 動画（720x1280 → 1080x1920）
export const Clip: React.FC<{src: string; from: number; rate?: number; zoom?: number; fx?: number; fy?: number; volume?: number}> = ({
  src,
  from,
  rate = 1,
  zoom = 1,
  fx = 0.5,
  fy = 0.5,
  volume = 0,
}) => {
  const w = W * zoom;
  const h = H * zoom;
  return (
    <OffthreadVideo
      src={staticFile(`clips/${src}.mp4`)}
      trimBefore={Math.round(from * FPS)}
      playbackRate={rate}
      volume={volume}
      muted={volume === 0}
      style={{position: 'absolute', width: w, height: h, left: 540 - fx * w, top: 960 - fy * h, filter: GRADE}}
    />
  );
};

// 下側の読みやすさ用の暗いグラデーション
export const Shade: React.FC<{from?: number; strength?: number; top?: boolean}> = ({from = 55, strength = 0.75, top}) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: top
        ? `linear-gradient(0deg, rgba(23,17,12,0) ${100 - from}%, rgba(23,17,12,${strength}) 100%)`
        : `linear-gradient(180deg, rgba(23,17,12,0) ${from}%, rgba(23,17,12,${strength}) 100%)`,
    }}
  />
);

// ───────── effects/scan-bracket-sweep ─────────
// 四隅の括弧が 1f ずつずれて落ち、光の線が passes 回往復して読む。対象は動かさない
export const ScanBracket: React.FC<{x: number; y: number; w: number; h: number; len: number; passes?: number; delay?: number; color?: string}> = ({
  x,
  y,
  w,
  h: bh,
  len,
  passes = 2,
  delay = 0,
  color = '255,214,150',
}) => {
  const frame = useCurrentFrame() - delay;
  if (frame < 0) return null;
  const arm = Math.min(w, bh) / 6;
  const fadeOut = 1 - ramp(frame, len - 4, 4, EASE.exit);
  const corners = [
    {cx: x, cy: y, sx: 1, sy: 1},
    {cx: x + w, cy: y, sx: -1, sy: 1},
    {cx: x + w, cy: y + bh, sx: -1, sy: -1},
    {cx: x, cy: y + bh, sx: 1, sy: -1},
  ];
  const s0 = 3;
  const s1 = len - 3;
  const raw = Math.min(1, Math.max(0, (frame - s0) / (s1 - s0))) * passes;
  const pi = Math.min(passes - 1, Math.floor(raw));
  const local = Math.min(1, (raw - pi) / 0.88);
  const sine = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * u);
  const dir = pi % 2 === 0 ? 1 : -1;
  const pos = dir === 1 ? sine(local) : 1 - sine(local);
  const speed = local >= 1 ? 0 : Math.abs(Math.sin(Math.PI * local));
  const tail = 90 * speed;
  const lineY = y + pos * bh;
  const scanOn = interpolate(frame, [s0, s0 + 3, s1 - 1, s1 + 2], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: fadeOut}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {corners.map((c, i) => {
          const p = ramp(frame, i, 6, EASE.overshoot);
          const off = (1 - p) * 14;
          const px = c.cx - c.sx * off;
          const py = c.cy - c.sy * off;
          return (
            <path
              key={i}
              opacity={Math.min(1, p * 2)}
              d={`M ${px} ${py + c.sy * arm} L ${px} ${py} L ${px + c.sx * arm} ${py}`}
              fill="none"
              stroke="rgba(236,214,170,0.95)"
              strokeWidth={2.5}
              strokeLinecap="round"
              style={{filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.45))'}}
            />
          );
        })}
      </svg>
      <div style={{position: 'absolute', left: x, top: y, width: w, height: bh, overflow: 'hidden', opacity: scanOn}}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            width: w,
            top: lineY - y - (dir === 1 ? tail : 0),
            height: tail,
            background: `linear-gradient(${dir === 1 ? 180 : 0}deg, rgba(${color},0), rgba(${color},0.16))`,
            mixBlendMode: 'screen',
          }}
        />
        <div style={{position: 'absolute', left: 0, width: w, top: lineY - y - 1.5, height: 3, background: 'rgba(255,240,210,0.7)', boxShadow: `0 0 10px rgba(${color},0.6)`}} />
      </div>
    </AbsoluteFill>
  );
};

// ───────── transition/tear-streak A：glitch-displace ─────────
export const TearStrips: React.FC<{a: React.ReactNode; b: React.ReactNode; cutAt: number; dur: number}> = ({a, b, cutAt, dur}) => {
  const frame = useCurrentFrame();
  const N = 16;
  const weights = Array.from({length: N}, (_, i) => 0.5 + hash(i * 7.3 + 2));
  const sum = weights.reduce((p, c) => p + c, 0);
  let acc = 0;
  const strips = weights.map((wt, i) => {
    const top = Math.round((acc / sum) * H);
    acc += wt;
    const bottom = Math.round((acc / sum) * H);
    const e = hash(i * 13.1 + 5);
    const cls = e < 0.2 ? 0 : e < 0.5 ? 1 : 0.35;
    return {top, height: bottom - top, cls, i};
  });
  const rise = ramp(frame, 0, cutAt - 2, (u) => 1 - Math.pow(1 - u, 3));
  const fall = 1 - Math.min(1, Math.max(0, (frame - (cutAt + 1)) / (dur - cutAt - 1)));
  const env = rise * fall;
  const exposure = frame === cutAt ? 1.3 : frame === cutAt + 1 ? 1.12 : 1;
  const content = frame < cutAt ? a : b;
  const scan = [hash(frame * 3.1) * H, hash(frame * 5.7 + 9) * H];
  return (
    <AbsoluteFill style={{background: INK, filter: exposure !== 1 ? `brightness(${exposure})` : undefined}}>
      <AbsoluteFill>{content}</AbsoluteFill>
      {strips.map((s) => {
        const n = 2 * hash(s.i * 31 + frame * 7) - 1;
        const dx = 120 * env * s.cls * Math.sign(n) * Math.pow(Math.abs(n), 0.6);
        if (Math.abs(dx) < 0.5) return null;
        return (
          <div key={s.i} style={{position: 'absolute', left: 0, top: s.top, width: W, height: s.height, overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: dx, top: -s.top, width: W, height: H}}>{content}</div>
            {Math.abs(dx) > 35 && <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 2, background: `rgba(255,190,120,0.9)`}} />}
          </div>
        );
      })}
      {env > 0.15 &&
        scan.map((y, i) => <div key={i} style={{position: 'absolute', left: 0, top: y, width: W, height: 3, background: 'rgba(255,200,150,0.6)', mixBlendMode: 'screen'}} />)}
    </AbsoluteFill>
  );
};

// ───────── テロップ（英語）：帯が伸び、文字が下から上がる。hit2 の拍で番号が跳ねる ─────────
export const pulse = (f: number, at: number, decay = 3) => (f >= at ? Math.exp(-(f - at) / decay) : 0);
export const DishLabel: React.FC<{no: string; en: string; sub?: string; len: number; hit2?: number; y?: number; color?: string}> = ({no, en, sub, len, hit2, y = 1400}) => {
  const f = useCurrentFrame();
  const a = ramp(f, 0, 16, EASE.out);
  const line = ramp(f, 2, 20, EASE.smooth);
  const h2 = hit2 === undefined ? 1 : ramp(f, hit2 - 2, 14, EASE.out);
  const out = ramp(f, len - 6, 6, EASE.linear);
  const chars = Array.from(en);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 1 - out}}>
      <div style={{position: 'absolute', left: 80, top: y - 60, fontFamily: SERIF, fontWeight: 600, fontSize: 34, letterSpacing: 10, color: GOLD, opacity: a}}>No. {no}</div>
      <div style={{position: 'absolute', left: 76, top: y, whiteSpace: 'nowrap'}}>
        {chars.map((c, i) => {
          const p = ramp(f, 1 + i * 0.9, 14, EASE.out);
          return (
            <span key={i} style={{display: 'inline-block', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 500, fontSize: en.length > 11 ? 118 : 140, color: CREAM, opacity: p, filter: `blur(${(1 - p) * 8}px)`, transform: `translateY(${(1 - p) * 18}px)`, textShadow: '0 4px 24px rgba(0,0,0,0.55)', whiteSpace: 'pre'}}>
              {c}
            </span>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 80, top: y + 190, width: 420 * line, height: 1.5, background: GOLD}} />
      {sub && <div style={{position: 'absolute', left: 80, top: y + 214, fontFamily: SERIF, fontWeight: 600, fontSize: 34, letterSpacing: 12, color: CREAM, opacity: h2, transform: `translateY(${(1 - h2) * 10}px)`}}>{sub}</div>}
    </AbsoluteFill>
  );
};

// 上品な切り替え：ぼかしながら溶け、暖かい光が横切る
export const Dissolve: React.FC<{a: React.ReactNode; b: React.ReactNode; dur: number}> = ({a, b, dur}) => {
  const f = useCurrentFrame();
  const t = EASE.smooth(Math.min(1, Math.max(0, f / dur)));
  const leak = Math.sin(Math.PI * t);
  return (
    <AbsoluteFill style={{background: INK}}>
      <AbsoluteFill style={{opacity: 1 - t, filter: `blur(${t * 14}px)`}}>{a}</AbsoluteFill>
      <AbsoluteFill style={{opacity: t, filter: `blur(${(1 - t) * 14}px)`}}>{b}</AbsoluteFill>
      <AbsoluteFill style={{mixBlendMode: 'screen', opacity: 0.55 * leak, background: `radial-gradient(ellipse 60% 90% at ${20 + 60 * t}% 45%, rgba(255,190,120,0.9), rgba(255,140,60,0.25) 45%, transparent 75%)`}} />
    </AbsoluteFill>
  );
};

// 1文字ずつ叩きつける見出し（slam-entrance）
export const SlamText: React.FC<{text: string; size: number; y: number; delay?: number; stagger?: number; color?: string; font?: string; weight?: number; spacing?: number; stroke?: string}> = ({
  text,
  size,
  y,
  delay = 0,
  stagger = 2,
  color = CREAM,
  font = JP,
  weight = 900,
  spacing = 0,
  stroke,
}) => {
  const f = useCurrentFrame() - delay;
  const chars = Array.from(text);
  return (
    <div style={{position: 'absolute', left: 0, width: W, top: y, display: 'flex', justifyContent: 'center', letterSpacing: spacing}}>
      {chars.map((c, i) => {
        const p = ramp(f, i * stagger, 9, EASE.overshoot);
        const o = ramp(f, i * stagger, 3, EASE.linear);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              fontFamily: font,
              fontWeight: weight,
              fontSize: size,
              lineHeight: 1.1,
              color,
              opacity: o,
              WebkitTextStroke: stroke,
              transform: `translateY(${(1 - p) * -size * 0.5}px) scale(${1.7 - 0.7 * p})`,
              textShadow: '0 10px 30px rgba(0,0,0,0.45)',
              whiteSpace: 'pre',
            }}
          >
            {c}
          </span>
        );
      })}
    </div>
  );
};

// ポラロイド風のカード
export const Card: React.FC<{src: string; w: number; fx?: number; fy?: number}> = ({src, w, fx = 0.5, fy = 0.5}) => {
  const pad = w * 0.045;
  const iw = w - pad * 2;
  const ih = iw * 1.1;
  return (
    <div style={{width: w, height: ih + pad * 2 + w * 0.06, background: '#fffaf1', padding: pad, boxSizing: 'border-box', boxShadow: '0 24px 50px rgba(0,0,0,0.45)', borderRadius: 6}}>
      <div style={{width: iw, height: ih, overflow: 'hidden', position: 'relative', borderRadius: 2}}>
        <Img
          src={staticFile(`photos/${src}.jpg`)}
          style={{
            position: 'absolute',
            width: iw * 1.25,
            height: iw * 1.6667,
            left: Math.min(0, Math.max(iw - iw * 1.25, iw / 2 - fx * iw * 1.25)),
            top: Math.min(0, Math.max(ih - iw * 1.6667, ih / 2 - fy * iw * 1.6667)),
            filter: GRADE,
          }}
        />
      </div>
    </div>
  );
};
