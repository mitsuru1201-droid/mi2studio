import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import '@fontsource/oswald/500.css';
import '@fontsource/oswald/700.css';
import '@fontsource/noto-sans-jp/500.css';
import '@fontsource/noto-sans-jp/700.css';
import '@fontsource/anton/400.css';
import {EASE, Grain, Vignette, ramp} from './lib/Polish';
import {FlashCut} from './lib/FlashCut';
import {KText} from './Fx';
import {ScanBracket, TearStrips, TextMaskIntro} from './Shotcraft';

// ── 基本 ─────────────────────────────────────────────
export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const DURATION = 840; // 28秒

// BGM（cat-walk 27.85秒から）：ドロップ 45f、以降 13.93f ごとに拍
const beat = (k: number) => Math.round(45 + k * 13.93);

// 店の情報（ここを書き換える）
const STORE = 'ROADHOUSE';
const ADDRESS = '［住所］';
const HOURS = '［営業時間］';

const LATIN = '"Oswald", "Noto Sans JP", sans-serif';
const JP = '"Noto Sans JP", sans-serif';
const INK = '#05070c';
const AMBER = '#e8a24a';
const GRADE = 'contrast(1.14) saturate(0.9) brightness(0.88)';

const useFonts = () => {
  const [handle] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    Promise.all([
      document.fonts.load('400 100px Anton', 'ROADHOUSE KADDIS'),
      document.fonts.load('700 100px Oswald', 'ROADHOUSE KADDIS 0123'),
      document.fonts.load('500 100px Oswald', 'SUV & TRUCK CUSTOM WHEEL TIRE'),
      document.fonts.load('700 40px "Noto Sans JP"', 'ホイールタイヤカスタムパーツデリカ'),
      document.fonts.load('500 40px "Noto Sans JP"', 'お問い合わせはDMへ住所営業時間［］展示車'),
    ])
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);
};

const shake = (frame: number, at: number, amp = 14) => {
  const t = frame - at;
  if (t < 0) return {x: 0, y: 0, r: 0};
  const env = amp * Math.exp(-t / 1.8);
  return {x: env * 0.55 * Math.sin(t * 2.4 + 0.6), y: env * Math.cos(t * 2.9), r: env * 0.025 * Math.sin(t * 3.7 + 1.9)};
};

// ── 写真：窓（1080x1440）を覆う大きさにして、焦点(fx,fy)を (cx,cy) に置く ──
const Photo: React.FC<{
  src: string;
  ar: number; // 縦/横
  fx?: number;
  fy?: number;
  scale: number;
  cx?: number;
  cy?: number;
  filter?: string;
  shakeAt?: number;
}> = ({src, ar, fx = 0.5, fy = 0.5, scale, cx = 540, cy = 960, filter = GRADE, shakeAt}) => {
  const frame = useCurrentFrame();
  const baseW = Math.max(W, 1440 / ar);
  const w = baseW * scale;
  const h = w * ar;
  const s = shakeAt === undefined ? {x: 0, y: 0, r: 0} : shake(frame, shakeAt);
  return (
    <AbsoluteFill style={{transform: `translate(${s.x}px, ${s.y}px) rotate(${s.r}deg)`}}>
      <Img src={staticFile(`photos/${src}`)} style={{position: 'absolute', width: w, height: h, left: cx - fx * w, top: cy - fy * h, filter}} />
    </AbsoluteFill>
  );
};

// 横長の店内動画（1920x1080）。窓の高さ 1440 に合わせ、fx で横の位置を選ぶ
const Clip: React.FC<{from: number; rate?: number; fx?: number; fy?: number; scale?: number; len: number; drift?: number; shakeAt?: number}> = ({
  from,
  rate = 1,
  fx = 0.5,
  fy = 0.5,
  scale = 1,
  len,
  drift = 0.04,
  shakeAt,
}) => {
  const frame = useCurrentFrame();
  const sc = scale * (1 + drift * (frame / len));
  const h = 1440 * sc;
  const w = h * (16 / 9);
  const s = shakeAt === undefined ? {x: 0, y: 0, r: 0} : shake(frame, shakeAt);
  return (
    <AbsoluteFill style={{background: INK, transform: `translate(${s.x}px, ${s.y}px)`}}>
      <OffthreadVideo
        src={staticFile('clips/shop.mp4')}
        trimBefore={Math.round(from * FPS)}
        playbackRate={rate}
        muted
        style={{position: 'absolute', width: w, height: h, left: 540 - fx * w, top: 960 - fy * h, filter: GRADE}}
      />
    </AbsoluteFill>
  );
};

const CoolGrade: React.FC<{strength?: number}> = ({strength = 1}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill style={{background: '#16305e', mixBlendMode: 'soft-light', opacity: 0.5 * strength}} />
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, rgba(4,8,18,0.55) 0%, rgba(4,8,18,0.15) 28%, rgba(4,8,18,0) 45%, rgba(4,8,18,0) 72%, rgba(4,8,18,0.5) 100%)',
        opacity: strength,
      }}
    />
  </AbsoluteFill>
);

// light-play-moves B：光の帯が1回だけ通る
const Sheen: React.FC<{start: number; dur: number}> = ({start, dur}) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, start, dur, EASE.smooth);
  const x = interpolate(p, [0, 1], [-60, 160]);
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        mixBlendMode: 'screen',
        opacity: frame < start || p >= 1 ? 0 : 0.85,
        background: `linear-gradient(115deg, transparent ${x - 14}%, rgba(190,215,255,0.10) ${x - 6}%, rgba(235,244,255,0.5) ${x}%, rgba(190,215,255,0.10) ${x + 6}%, transparent ${x + 14}%)`,
      }}
    />
  );
};

// ── 黒帯：0〜44f は 2.39:1、ドロップで 3:4 の窓へ ─────────
const barHeight = (frame: number) => interpolate(ramp(frame, 43, 6, EASE.snappy), [0, 1], [(H - W / 2.39) / 2, 240]);
const Bars: React.FC = () => {
  const b = barHeight(useCurrentFrame());
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: b, background: INK}} />
      <div style={{position: 'absolute', left: 0, bottom: 0, width: W, height: b, background: INK}} />
    </AbsoluteFill>
  );
};

// 帯の文字：上は店名、下は章の番号と名前
const CH: {from: number; en: string}[] = [
  {from: beat(0), en: 'SHOP'},
  {from: beat(4), en: 'WHEEL & TIRE'},
  {from: beat(8), en: 'CUSTOM PARTS'},
  {from: beat(14), en: 'KADDIS'},
  {from: beat(18), en: 'DELICA'},
  {from: beat(28), en: 'DETAIL'},
  {from: beat(38), en: 'STYLE'},
];
const BarText: React.FC<{end: number}> = ({end}) => {
  const frame = useCurrentFrame();
  const b = barHeight(frame);
  const idx = CH.map((c) => frame >= c.from).lastIndexOf(true);
  const cur = idx >= 0 ? CH[idx] : undefined;
  const op = ramp(frame, 46, 10, EASE.out) * (1 - ramp(frame, end - 5, 5, EASE.exit));
  const labelIn = cur ? ramp(frame, cur.from, 8, EASE.snappy) : 0;
  const base: React.CSSProperties = {position: 'absolute', color: 'rgba(225,233,245,0.82)', fontFamily: LATIN, fontWeight: 500, fontSize: 30, letterSpacing: '0.18em'};
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: op}}>
      <div style={{...base, left: 64, top: b - 92}}>
        {STORE} <span style={{color: 'rgba(225,233,245,0.45)'}}>SUV &amp; TRUCK CUSTOM</span>
      </div>
      {cur && (
        <div style={{...base, right: 64, top: H - b + 52, opacity: labelIn, transform: `translateY(${(1 - labelIn) * 14}px)`}}>
          <span style={{color: AMBER}}>{String(idx + 1).padStart(2, '0')}</span>
          <span style={{color: 'rgba(225,233,245,0.35)'}}> / {String(CH.length).padStart(2, '0')} </span> {cur.en}
        </div>
      )}
    </AbsoluteFill>
  );
};

const IntroText: React.FC = () => {
  const frame = useCurrentFrame();
  const o = ramp(frame, 6, 12, EASE.out) * (1 - ramp(frame, 34, 6, EASE.exit));
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: o}}>
      <div style={{position: 'absolute', top: 734 - 70, width: W, textAlign: 'center', fontFamily: LATIN, fontWeight: 500, fontSize: 26, letterSpacing: '0.6em', color: 'rgba(230,238,250,0.7)'}}>
        SUV &amp; TRUCK CUSTOM
      </div>
      <div style={{position: 'absolute', top: H - 734 + 36, width: W, textAlign: 'center', fontFamily: JP, fontWeight: 500, fontSize: 30, letterSpacing: '0.5em', color: 'rgba(230,238,250,0.9)'}}>
        お店紹介
      </div>
    </AbsoluteFill>
  );
};

// ── 写真1枚のカット（ゆっくり寄る／横に流す） ─────────
const Still: React.FC<{src: string; ar: number; fx: number; fy: number; from: number; to: number; len: number; panX?: number; panY?: number; shakeAt?: number; sheen?: boolean}> = ({
  src,
  ar,
  fx,
  fy,
  from,
  to,
  len,
  panX = 0,
  panY = 0,
  shakeAt,
  sheen,
}) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, 0, len, EASE.smooth);
  return (
    <AbsoluteFill style={{background: INK}}>
      <Photo src={src} ar={ar} fx={fx + panX * p} fy={fy + panY * p} scale={interpolate(p, [0, 1], [from, to])} shakeAt={shakeAt} />
      <CoolGrade />
      {sheen && <Sheen start={4} dur={Math.min(30, len - 4)} />}
    </AbsoluteFill>
  );
};

// ── crash-zoom-punch：引いて → 6f で急に寄る → 止まって揺れる ──
const CrashZoom: React.FC<{src: string; ar: number; from: {fx: number; fy: number}; to: {fx: number; fy: number; s: number}; at: number; len: number}> = ({src, ar, from, to, at, len}) => {
  const frame = useCurrentFrame();
  const back = ramp(frame, at - 8, 8, EASE.smooth);
  const push = ramp(frame, at, 6, EASE.exit);
  const scale = 1.06 - back * 0.06 + push * (to.s - 1) + interpolate(frame, [at + 6, len], [0, 0.06], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: INK}}>
      <Photo
        src={src}
        ar={ar}
        fx={interpolate(push, [0, 1], [from.fx, to.fx])}
        fy={interpolate(push, [0, 1], [from.fy, to.fy])}
        scale={scale}
        shakeAt={at + 6}
      />
      <CoolGrade />
    </AbsoluteFill>
  );
};

// ── quad-split-parallel-scenes：2×2 の4マス。出る・寄る・文字が、3〜6f ずつずれて起きる ──
const QUAD = [
  {src: 'fender.jpg', ar: 0.75, fx: 0.4, fy: 0.55, label: 'OVER FENDER', inAt: 0, pushAt: 22, labelAt: 9},
  {src: 'fuel.jpg', ar: 4 / 3, fx: 0.52, fy: 0.5, label: 'FUEL LID', inAt: 4, pushAt: 31, labelAt: 14},
  {src: 'step.jpg', ar: 4 / 3, fx: 0.5, fy: 0.62, label: 'SIDE STEP', inAt: 7, pushAt: 40, labelAt: 18},
  {src: 'hero34.jpg', ar: 4 / 3, fx: 0.4, fy: 0.2, label: 'ROOF RACK', inAt: 11, pushAt: 47, labelAt: 26},
];
const QuadSplit: React.FC<{len: number}> = ({len}) => {
  const frame = useCurrentFrame();
  const gap = 8;
  const cw = (W - gap) / 2;
  const chh = (1440 - gap) / 2;
  const titleIn = ramp(frame, 30, 10, EASE.overshoot);
  return (
    <AbsoluteFill style={{background: INK}}>
      {QUAD.map((q, i) => {
        const x = (i % 2) * (cw + gap);
        const y = 240 + Math.floor(i / 2) * (chh + gap);
        const pin = ramp(frame, q.inAt, 8, EASE.overshoot);
        const slow = interpolate(frame, [0, len], [1, 1.08]);
        const push = ramp(frame, q.pushAt, 7, EASE.snappy);
        const sc = slow * (1 + push * 0.22) * interpolate(pin, [0, 1], [1.2, 1]);
        const blur = Math.sin(Math.PI * Math.min(1, Math.max(0, (frame - q.pushAt) / 7))) * 4;
        const iw = Math.max(cw, chh / q.ar) * sc;
        const ih = iw * q.ar;
        const lab = ramp(frame, q.labelAt, 8, EASE.snappy);
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: cw, height: chh, overflow: 'hidden', opacity: Math.min(1, pin * 2)}}>
            <Img
              src={staticFile(`photos/${q.src}`)}
              style={{position: 'absolute', width: iw, height: ih, left: cw / 2 - q.fx * iw, top: chh / 2 - q.fy * ih, filter: `${GRADE}${blur > 0.2 ? ` blur(${blur}px)` : ''}`}}
            />
            <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(4,8,18,0.7), transparent 40%)'}} />
            <div style={{position: 'absolute', left: 28, bottom: 26, overflow: 'hidden'}}>
              <div style={{transform: `translateY(${(1 - lab) * 110}%)`, fontFamily: LATIN, fontWeight: 700, fontSize: 40, letterSpacing: '0.08em', color: '#f0f5fc'}}>
                <span style={{color: AMBER, fontWeight: 500, fontSize: 26, marginRight: 12}}>{String(i + 1).padStart(2, '0')}</span>
                {q.label}
              </div>
            </div>
          </div>
        );
      })}
      {/* 中央の札：4マスの交点に「CUSTOM PARTS」 */}
      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 960,
          transform: `translate(-50%, -50%) scale(${interpolate(titleIn, [0, 1], [0.6, 1])})`,
          opacity: Math.min(1, titleIn * 1.5),
          background: INK,
          padding: '18px 34px 22px',
          textAlign: 'center',
          border: '2px solid rgba(240,245,252,0.9)',
        }}
      >
        <div style={{fontFamily: LATIN, fontWeight: 700, fontSize: 58, letterSpacing: '0.06em', color: '#f0f5fc', lineHeight: 1}}>CUSTOM PARTS</div>
        <div style={{fontFamily: JP, fontWeight: 500, fontSize: 26, letterSpacing: '0.3em', color: 'rgba(240,245,252,0.7)', marginTop: 10}}>カスタムパーツ</div>
      </div>
    </AbsoluteFill>
  );
};

// ── outline-word-fill：輪郭だけの大きな字が縮んで止まり、狙いの円が寄って、1フレームで白く点く ──
const OutlineFill: React.FC<{word: string; litAt: number; len: number}> = ({word, litAt, len}) => {
  const frame = useCurrentFrame();
  const shrink = ramp(frame, 2, 11, EASE.snappy);
  const scale = interpolate(shrink, [0, 1], [3.2, 1]);
  const vel = frame >= 2 && frame < 13 ? (1 - shrink) * 10 : 0;
  const circleIn = ramp(frame, 8, 10, EASE.out);
  const circleScale = interpolate(ramp(frame, 8, litAt - 10, EASE.out), [0, 1], [2.8, 1]);
  const lit = frame >= litAt;
  const heat = ramp(frame, litAt - 9, 9, EASE.smooth);
  const rot = lit ? (litAt - 8) * 0.6 : frame * 0.6;
  const lines = ramp(frame, litAt - 26, 18, EASE.snappy);
  const out = ramp(frame, len - 5, 5, EASE.exit);
  const strokeCol = lit ? AMBER : `rgba(${Math.round(200 + 40 * heat)},${Math.round(210 + 30 * heat)},${Math.round(225 + 25 * heat)},${0.75 + 0.25 * heat})`;
  const cy = 960;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 1 - out}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: circleIn}}>
        <g transform={`translate(540 ${cy}) scale(${circleScale}) rotate(${rot})`}>
          <circle r={330} fill="none" stroke={lit ? AMBER : 'rgba(230,238,250,0.7)'} strokeWidth={3} strokeDasharray="22 18" />
        </g>
        <line x1={0} y1={cy} x2={540 - 330 - 28} y2={cy} stroke={lit ? AMBER : 'rgba(230,238,250,0.6)'} strokeWidth={2} strokeDasharray="14 12" opacity={lines} transform={`translate(${-(1 - lines) * 200} 0)`} />
        <line x1={540 + 330 + 28} y1={cy} x2={W} y2={cy} stroke={lit ? AMBER : 'rgba(230,238,250,0.6)'} strokeWidth={2} strokeDasharray="14 12" opacity={lines} transform={`translate(${(1 - lines) * 200} 0)`} />
      </svg>
      <div
        style={{
          position: 'absolute',
          top: cy,
          width: W,
          textAlign: 'center',
          transform: `translateY(-50%) scale(${scale})`,
          opacity: ramp(frame, 2, 6, EASE.out),
          filter: vel > 0.3 ? `blur(${vel}px)` : undefined,
          fontFamily: LATIN,
          fontWeight: 500,
          fontSize: 210,
          letterSpacing: '0.06em',
          lineHeight: 1,
        }}
      >
        <span
          style={{
            color: lit ? '#fbfdff' : 'transparent',
            WebkitTextStroke: lit ? '0px' : `3px ${strokeCol}`,
            textShadow: lit ? `0 0 ${interpolate(frame, [litAt, litAt + 8], [40, 10], {extrapolateRight: 'clamp'})}px rgba(170,205,255,0.9)` : heat > 0 ? `0 0 ${heat * 14}px rgba(170,205,255,0.6)` : undefined,
          }}
        >
          {word}
        </span>
      </div>
    </AbsoluteFill>
  );
};

// ── 最後：店名と問い合わせ ─────────────────────────────
const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const a = (s: number) => ramp(frame, s, 12, EASE.snappy);
  const up = (s: number, d = 30) => ({opacity: a(s), transform: `translateY(${(1 - a(s)) * d}px)`});
  const rule = ramp(frame, 24, 14, EASE.snappy);
  return (
    <AbsoluteFill style={{background: INK}}>
      <Photo src="buildingv.jpg" ar={4 / 3} fx={0.55} fy={0.4} scale={interpolate(frame, [0, 138], [1.1, 1.2])} filter="contrast(1.1) saturate(0.7) brightness(0.3) blur(3px)" />
      <CoolGrade />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,7,12,0.2), rgba(5,7,12,0.78) 75%)'}} />
      <div style={{position: 'absolute', left: 80, top: 470, color: '#eef3fa'}}>
        <div style={{fontFamily: LATIN, fontWeight: 500, fontSize: 32, letterSpacing: '0.42em', color: 'rgba(238,243,250,0.7)', ...up(2)}}>SUV &amp; TRUCK CUSTOM</div>
        <div style={{fontFamily: '"Anton", sans-serif', fontSize: 170, lineHeight: 1.05, letterSpacing: '0.02em', marginTop: 10, ...up(5, 40)}}>{STORE}</div>
        <div style={{fontFamily: LATIN, fontWeight: 500, fontSize: 40, letterSpacing: '0.24em', marginTop: 16, ...up(10)}}>
          KADDIS <span style={{color: 'rgba(238,243,250,0.5)'}}>/ DELICA / WHEEL &amp; TIRE</span>
        </div>
      </div>
      <div style={{position: 'absolute', left: 80, top: 1010, width: 920 * rule, height: 3, background: AMBER}} />
      <div style={{position: 'absolute', left: 80, top: 1056, color: '#eef3fa', fontFamily: JP}}>
        <div style={{fontWeight: 700, fontSize: 48, letterSpacing: '0.12em', ...up(28)}}>お問い合わせはDMへ</div>
        <div style={{fontWeight: 500, fontSize: 32, letterSpacing: '0.08em', color: 'rgba(238,243,250,0.75)', marginTop: 26, ...up(34)}}>{ADDRESS}</div>
        <div style={{fontWeight: 500, fontSize: 32, letterSpacing: '0.08em', color: 'rgba(238,243,250,0.75)', marginTop: 10, ...up(38)}}>{HOURS}</div>
      </div>
    </AbsoluteFill>
  );
};

// ── 全体 ────────────────────────────────────────────
export const ShopReel: React.FC = () => {
  useFonts();
  const b = beat;
  const c = {
    reveal: 45,
    wheel: b(4), // 101
    quad: b(8), // 156
    hero: b(14), // 240
    lineup: b(18), // 296
    lineupPhoto: b(24), // 379
    ladder: b(28), // 435
    stickers: b(30), // 463
    decal: b(32), // 491
    poster: b(38), // 574
    sun: b(42), // 630
    end: b(47), // 700
  };
  const len = (x: number, y: number) => y - x;
  const S = (from: number, to: number, node: React.ReactNode) => (
    <Sequence from={from} durationInFrames={to - from}>
      {node}
    </Sequence>
  );

  return (
    <AbsoluteFill style={{background: INK}}>
      {/* 0–45：text-as-mask。ROADHOUSE の文字の窓から店が見え、ドロップで全画面に */}
      {S(0, 45, <TextMaskIntro word="ROADHOUSE" src="buildingv.jpg" ar={4 / 3} startFy={0.3} endFy={0.42} endScale={1.15} endCy={960} origin={{x: 405, y: 1000}} />)}
      {/* 店の正面：衝撃の揺れ */}
      {S(c.reveal, c.wheel, <Still src="buildingv.jpg" ar={4 / 3} fx={0.5} fy={0.42} from={1.15} to={1.05} len={56} shakeAt={0} />)}
      {/* ホイールの棚（動画） */}
      {S(
        c.wheel,
        c.quad,
        <AbsoluteFill>
          <Clip from={9.0} rate={1.2} fx={0.42} fy={0.5} scale={1.0} len={55} />
          <CoolGrade />
        </AbsoluteFill>,
      )}
      {/* quad-split：パーツ4つを同時に */}
      {S(c.quad, c.hero, <QuadSplit len={len(c.quad, c.hero)} />)}
      {/* デリカの正面：屋根のライトに括弧と走査線 */}
      {S(c.hero, c.lineup, <CrashZoom src="front.jpg" ar={4 / 3} from={{fx: 0.5, fy: 0.5}} to={{fx: 0.5, fy: 0.42, s: 1.12}} at={0} len={56} />)}
      {/* 展示車の列（動画を速めに） */}
      {S(
        c.lineup,
        c.lineupPhoto,
        <AbsoluteFill>
          <Clip from={0.2} rate={1.9} fx={0.55} fy={0.5} scale={1.0} len={83} drift={0.06} />
          <CoolGrade />
        </AbsoluteFill>,
      )}
      {/* 展示車の列（写真）＋光の帯 */}
      {S(c.lineupPhoto, c.ladder, <Still src="lineupv.jpg" ar={4 / 3} fx={0.4} fy={0.45} from={1.05} to={1.18} len={56} panX={0.06} sheen />)}
      {/* 後ろのはしご → 窓のステッカーへ急に寄る（2回目の衝撃） */}
      {S(c.ladder, c.stickers, <CrashZoom src="ladder.jpg" ar={4 / 3} from={{fx: 0.5, fy: 0.5}} to={{fx: 0.52, fy: 0.3, s: 2.2}} at={14} len={28} />)}
      {S(c.stickers, c.decal, <Still src="stickers.jpg" ar={4 / 3} fx={0.5} fy={0.38} from={1.25} to={1.1} len={28} />)}
      {/* 側面の KADDIS → 輪郭の字が点く */}
      {S(
        c.decal,
        c.poster,
        <AbsoluteFill>
          <Photo src="decal.jpg" ar={4 / 3} fx={0.5} fy={0.45} scale={1.12} filter="contrast(1.1) saturate(0.8) brightness(0.42)" />
          <CoolGrade />
          <OutlineFill word="KADDIS" litAt={b(35) - c.decal} len={len(c.decal, c.poster)} />
        </AbsoluteFill>,
      )}
      {/* 店のポスター */}
      {S(c.poster, c.sun, <Still src="poster.jpg" ar={4 / 3} fx={0.5} fy={0.42} from={1.1} to={1.25} len={56} panY={-0.08} />)}
      {/* 逆光の展示車 */}
      {S(c.sun, c.end, <Still src="lineup.jpg" ar={0.75} fx={0.35} fy={0.5} from={1.0} to={1.12} len={70} panX={0.12} sheen />)}
      {S(c.end, DURATION, <EndCard />)}

      {/* ── 文字と演出（黒帯より下の層） ── */}
      {S(c.reveal + 6, c.wheel, <KText x={72} y={1360} len={len(c.reveal + 6, c.wheel)} lines={[{text: 'SUV & TRUCK', size: 92}, {text: 'CUSTOM SHOP', size: 92, color: AMBER}]} />)}
      {S(c.wheel + 3, c.quad, <KText x={1008} y={330} align="right" len={len(c.wheel + 3, c.quad)} lines={[{text: 'WHEEL & TIRE', size: 84}, {text: 'ホイール・タイヤ', size: 40, font: 'jp', weight: 500}]} />)}
      {S(
        c.hero,
        c.lineup,
        <>
          <ScanBracket x={250} y={330} w={580} h={190} len={len(c.hero, c.lineup)} />
          <KText x={72} y={1380} len={len(c.hero, c.lineup)} delay={8} lines={[{text: 'KADDIS', size: 110}, {text: 'ルーフラック・バンパーガード', size: 34, font: 'jp', weight: 500}]} />
        </>,
      )}
      {S(c.lineup + 8, c.lineupPhoto, <KText x={72} y={330} len={len(c.lineup + 8, c.lineupPhoto)} lines={[{text: 'DELICA', size: 130}, {text: 'デリカのカスタム', size: 44, font: 'jp'}]} />)}
      {S(c.poster + 4, c.sun, <KText x={1008} y={1450} align="right" len={len(c.poster + 4, c.sun)} lines={[{text: 'ランクルも、デリカも。', size: 56, font: 'jp'}]} />)}

      {/* tear-streak：展示車の列へ切り替える */}
      <Sequence from={c.lineup - 6} durationInFrames={13}>
        <TearStrips
          cutAt={6}
          dur={13}
          a={
            <Sequence from={-(c.lineup - 6 - c.hero)}>
              <CrashZoom src="front.jpg" ar={4 / 3} from={{fx: 0.5, fy: 0.5}} to={{fx: 0.5, fy: 0.42, s: 1.12}} at={0} len={56} />
            </Sequence>
          }
          b={
            <Sequence from={6}>
              <AbsoluteFill>
                <Clip from={0.2} rate={1.9} fx={0.55} fy={0.5} scale={1.0} len={83} drift={0.06} />
                <CoolGrade />
              </AbsoluteFill>
            </Sequence>
          }
        />
      </Sequence>

      {/* 光のフラッシュ（全体で4回） */}
      {[c.reveal - 2, c.hero - 2, c.stickers - 2, c.end - 3].map((f) => (
        <Sequence key={f} from={f} durationInFrames={10}>
          <FlashCut duration={10} />
        </Sequence>
      ))}

      <Vignette strength={0.42} />
      <Grain opacity={0.085} />
      <Bars />
      <BarText end={c.end} />
      {S(0, 45, <IntroText />)}

      {/* 音 */}
      <Audio src={staticFile('audio/bgm.wav')} volume={0.82} />
      {[
        {at: 30, f: 'whoosh', v: 0.6, d: 20},
        {at: c.reveal, f: 'impact', v: 0.9, d: 36},
        {at: c.wheel - 10, f: 'whoosh', v: 0.25, d: 16},
        {at: c.quad - 10, f: 'whoosh', v: 0.3, d: 16},
        {at: c.hero - 12, f: 'whoosh', v: 0.45, d: 18},
        {at: c.hero + 6, f: 'impact', v: 0.7, d: 36},
        {at: c.lineup - 7, f: 'glitch', v: 0.45, d: 14},
        {at: c.ladder + 2, f: 'whoosh', v: 0.45, d: 18},
        {at: c.ladder + 20, f: 'impact', v: 0.75, d: 36},
        {at: b(35), f: 'tick', v: 0.8, d: 4},
        {at: b(35), f: 'impact', v: 0.45, d: 30},
        {at: c.end - 12, f: 'whoosh', v: 0.4, d: 18},
      ].map((x, i) => (
        <Sequence key={i} from={x.at} durationInFrames={x.d}>
          <Audio src={staticFile(`audio/${x.f}.wav`)} volume={x.v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
