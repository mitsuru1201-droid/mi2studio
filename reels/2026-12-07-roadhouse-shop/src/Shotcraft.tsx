// v3：video-shotcraft のレシピカードを車の素材に合わせて組んだ部品。
// - TextMaskIntro … opening/text-as-mask（文字の形の窓から車が見え、最後に文字が膨らんで全画面になる）
// - ScanBracket   … effects/scan-bracket-sweep（四隅の括弧が落ちて、光の線が往復して読む。対象は動かさない）
// - TearStrips    … transition/tear-streak-transitions A glitch-displace（横の帯がずれて震える中で切り替える）
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/anton/400.css';
import {EASE, ramp} from './lib/Polish';

const INK = '#05070c';
const GRADE = 'contrast(1.16) saturate(0.92) brightness(0.86)';
const h = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ───────── text-as-mask ─────────
// 0–12f 下から文字が現れる / 0–32f 文字の中で車が横に流れる / 32–38f 息を吸う（1→0.965）
// 38–45f 文字の縦画（L の縦線）を中心に 46 倍へ膨らませ、45f のドロップで正面の写真が全画面になる
export const TextMaskIntro: React.FC<{
  word?: string;
  src?: string;
  ar?: number; // 写真の 縦/横
  startFy?: number;
  endFy?: number;
  endScale?: number;
  endCy?: number;
  origin?: {x: number; y: number};
}> = ({word = 'WRANGLER', src = 'front.jpg', ar = 4 / 3, startFy = 0.4, endFy = 0.56, endScale = 1.18, endCy = 990, origin = {x: 683, y: 1000}}) => {
  const frame = useCurrentFrame();
  const W = 1080;
  // 文字（band の高さ 452 に収まるように）
  const fontSize = 330;
  const textX = 70;
  const textW = 940;
  const cy = 960;
  const O = origin; // 膨らませる中心：実線の画の中（レンダーで確かめて決める）

  const wipe = ramp(frame, 0, 12, EASE.snappy);
  const settle = interpolate(wipe, [0, 1], [1.04, 1]);
  const inhale = interpolate(ramp(frame, 32, 6, EASE.swift), [0, 1], [1, 0.965]);
  const t = Math.min(1, Math.max(0, (frame - 38) / 6));
  const tp = Math.pow(t, 1.8);
  const S = (frame < 38 ? settle * inhale : 0.965 * Math.pow(46 / 0.965, tp));
  const dx = (540 - O.x) * t;
  const dy = (cy - O.y) * t;

  // 窓の中身：正面の写真。ゆっくり横に流れ、膨らみに合わせてドロップの構図（1.18倍）へ収まる
  const drift = interpolate(frame, [0, 38], [90, -90], {extrapolateRight: 'clamp', easing: EASE.smooth});
  const settleIn = ramp(frame, 38, 8, EASE.snappy);
  const pScale = interpolate(settleIn, [0, 1], [1.4, endScale]);
  const pShift = drift * (1 - settleIn);
  const pw = W * pScale;
  const ph = W * ar * pScale;
  const photoX = 540 - 0.5 * pw + pShift;
  const pfy = interpolate(settleIn, [0, 1], [startFy, endFy]); // 文字の中はボンネットの青い面、最後に正面の構図へ
  const photoY = endCy - pfy * ph;
  const brightness = interpolate(frame, [0, 10, 44], [0.7, 1.15, 1.1], {extrapolateRight: 'clamp'});

  const takeover = interpolate(tp, [0.86, 0.95], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const textTransform = `translate(${dx} ${dy}) translate(${O.x} ${O.y}) scale(${S}) translate(${-O.x} ${-O.y})`;

  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, #0c1424, ${INK} 70%)`}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs>
          <clipPath id="wipe">
            <rect x={0} y={cy + 200 - 420 * wipe} width={1080} height={420 * wipe + 2000} />
          </clipPath>
          <mask id="word" maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
            <rect x={0} y={0} width={1080} height={1920} fill="black" />
            <g transform={textTransform} clipPath={t > 0 ? undefined : 'url(#wipe)'}>
              <text
                x={textX}
                y={cy}
                textLength={textW}
                lengthAdjust="spacingAndGlyphs"
                dominantBaseline="central"
                fontFamily="Anton"
                fontSize={fontSize}
                fill="white"
              >
                {word}
              </text>
            </g>
          </mask>
        </defs>
        <filter id="glow" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        {/* 字形の下に青いにじみ。窓が舞台に掘り込まれたように見せる */}
        <g transform={textTransform} clipPath={t > 0 ? undefined : 'url(#wipe)'} opacity={0.45 * (1 - t)}>
          <text x={textX} y={cy + 10} textLength={textW} lengthAdjust="spacingAndGlyphs" dominantBaseline="central" fontFamily="Anton" fontSize={fontSize} fill="#2f63e0" filter="url(#glow)">
            {word}
          </text>
        </g>
        <g mask="url(#word)">
          <image
            href={staticFile(`photos/${src}`)}
            x={photoX}
            y={photoY}
            width={pw}
            height={ph}
            preserveAspectRatio="none"
            style={{filter: `${GRADE} brightness(${brightness})`}}
          />
        </g>
      </svg>
      {/* 接管の保険：縦画が画面を覆った後だけ、同じ写真を素で重ねる */}
      <AbsoluteFill style={{opacity: takeover}}>
        <Img
          src={staticFile(`photos/${src}`)}
          style={{position: 'absolute', left: photoX, top: photoY, width: pw, height: ph, filter: GRADE}}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ───────── scan-bracket-sweep ─────────
export const ScanBracket: React.FC<{x: number; y: number; w: number; h: number; len: number; passes?: number; label?: string}> = ({
  x,
  y,
  w,
  h: bh,
  len,
  passes = 3,
}) => {
  const frame = useCurrentFrame();
  const arm = Math.min(w, bh) / 6;
  const fadeOut = 1 - ramp(frame, len - 4, 4, EASE.exit);
  // 括弧：外側から対角に 12px 入りながら、1f ずつずらして落ちる（軽い行き過ぎ）
  const corners = [
    {cx: x, cy: y, sx: 1, sy: 1},
    {cx: x + w, cy: y, sx: -1, sy: 1},
    {cx: x + w, cy: y + bh, sx: -1, sy: -1},
    {cx: x, cy: y + bh, sx: 1, sy: -1},
  ];
  // 走査：3f〜len-3f を passes 回に分け、1回ごとに両端ゆっくり・末尾12%で止まる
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
      {corners.map((c, i) => {
        const p = ramp(frame, i * 1, 6, EASE.overshoot);
        const off = (1 - p) * 12;
        const px = c.cx - c.sx * off;
        const py = c.cy - c.sy * off;
        return (
          <svg key={i} width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: Math.min(1, p * 2)}}>
            <path
              d={`M ${px} ${py + c.sy * arm} L ${px} ${py} L ${px + c.sx * arm} ${py}`}
              fill="none"
              stroke="rgba(240,246,255,0.95)"
              strokeWidth={4}
              strokeLinecap="round"
            />
          </svg>
        );
      })}
      <div style={{position: 'absolute', left: x, top: y, width: w, height: bh, overflow: 'hidden', opacity: scanOn}}>
        {/* 尾：動いてきた側に伸びる。向きが変わると尾も反対側へ */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            width: w,
            top: lineY - y - (dir === 1 ? tail : 0),
            height: tail,
            background:
              dir === 1
                ? 'linear-gradient(180deg, rgba(120,175,255,0), rgba(120,175,255,0.28))'
                : 'linear-gradient(0deg, rgba(120,175,255,0), rgba(120,175,255,0.28))',
            mixBlendMode: 'screen',
          }}
        />
        <div style={{position: 'absolute', left: 0, width: w, top: lineY - y - 10, height: 20, background: 'radial-gradient(ellipse at 50% 50%, rgba(150,200,255,0.55), transparent 70%)', mixBlendMode: 'screen'}} />
        <div style={{position: 'absolute', left: 0, width: w, top: lineY - y - 1.5, height: 3, background: 'rgba(235,245,255,0.95)', boxShadow: '0 0 10px rgba(140,190,255,0.9)'}} />
      </div>
    </AbsoluteFill>
  );
};

// ───────── tear-streak A：glitch-displace ─────────
// start から dur の間だけ描く。cutAt（この部品の中のフレーム）で a → b に硬く切り替える。
export const TearStrips: React.FC<{a: React.ReactNode; b: React.ReactNode; cutAt: number; dur: number}> = ({a, b, cutAt, dur}) => {
  const frame = useCurrentFrame();
  const N = 16;
  // 不揃いな高さの16本
  const weights = Array.from({length: N}, (_, i) => 0.5 + h(i * 7.3 + 2));
  const sum = weights.reduce((p, c) => p + c, 0);
  let acc = 0;
  const strips = weights.map((wt, i) => {
    const top = Math.round((acc / sum) * 1920);
    acc += wt;
    const bottom = Math.round((acc / sum) * 1920);
    const e = h(i * 13.1 + 5);
    const cls = e < 0.2 ? 0 : e < 0.5 ? 1 : 0.35; // 2割は動かない、3割は大きく、残りは小さく震える
    return {top, height: bottom - top, cls, i};
  });
  // 包絡：out-cubic で立ち上がり → 平台 → 切り替え後に直線で消える
  const rise = ramp(frame, 0, cutAt - 2, (u) => 1 - Math.pow(1 - u, 3));
  const fall = 1 - Math.min(1, Math.max(0, (frame - (cutAt + 1)) / (dur - cutAt - 1)));
  const env = rise * fall;
  const exposure = frame === cutAt ? 1.28 : frame === cutAt + 1 ? 1.12 : 1;
  const punch = 1 + 0.016 * Math.max(0, 1 - Math.max(0, frame - cutAt) / 6) * (frame >= cutAt ? 1 : 0);
  const content = frame < cutAt ? a : b;
  const scan = [h(frame * 3.1) * 1920, h(frame * 5.7 + 9) * 1920];
  return (
    <AbsoluteFill style={{background: INK, filter: exposure !== 1 ? `brightness(${exposure})` : undefined, transform: `scale(${punch})`}}>
      {/* 下に1枚まるごと敷いて、帯のすき間から底が見えないようにする */}
      <AbsoluteFill>{content}</AbsoluteFill>
      {strips.map((s) => {
        const n = 2 * h(s.i * 31 + frame * 7) - 1;
        const dx = 110 * env * s.cls * Math.sign(n) * Math.pow(Math.abs(n), 0.6);
        if (Math.abs(dx) < 0.5) return null;
        return (
          <div key={s.i} style={{position: 'absolute', left: 0, top: s.top, width: 1080, height: s.height, overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: dx, top: -s.top, width: 1080, height: 1920}}>{content}</div>
            {Math.abs(dx) > 35 && (
              <>
                <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1.5, background: 'rgba(235,245,255,0.9)'}} />
                <div style={{position: 'absolute', left: 0, bottom: 0, width: 1080, height: 3, background: 'linear-gradient(0deg, rgba(0,0,0,0.5), transparent)'}} />
              </>
            )}
          </div>
        );
      })}
      {env > 0.15 &&
        scan.map((y, i) => (
          <div key={i} style={{position: 'absolute', left: 0, top: y, width: 1080, height: 2, background: 'rgba(200,225,255,0.55)', mixBlendMode: 'screen'}} />
        ))}
    </AbsoluteFill>
  );
};
