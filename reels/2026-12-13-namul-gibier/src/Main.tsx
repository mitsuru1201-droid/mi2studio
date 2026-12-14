// 12/13 こことしげのナムル × うんぱぱのジビエ｜思い出リール（約27秒）
// BGM：House Vibez（Mixkit, 122BPM）60.0秒から。63.04秒のキック開始＝91f がドロップ。以降 14.754f ごと
import React from 'react';
import {AbsoluteFill, Audio, Freeze, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {EASE, Grain, Vignette, ramp} from './lib/Polish';
import {FlashCut} from './lib/FlashCut';
import {CHILI, CREAM, Card, Clip, DishLabel, EMBER, FPS, GRADE, H, INK, JP, LATIN, Photo, ScanBracket, Shade, SlamText, TearStrips, W, hash, shake, useFonts} from './Kit';

// ── 書き換えやすい文字 ─────────────────────────────
const DATE = '12.13';
const NAMUL_BY = 'こことしげ';
const GIBIER_BY = 'うんぱぱ';
const NAMUL_DISHES = [
  {src: 'kimchi', jp: 'キムチ', en: 'KIMCHI', fx: 0.5, fy: 0.5},
  {src: 'carrot', jp: 'にんじん', en: 'CARROT', fx: 0.5, fy: 0.47},
  {src: 'radish', jp: '赤かぶ', en: 'RED TURNIP', fx: 0.45, fy: 0.5},
  {src: 'noodle', jp: 'パクチー春雨', en: 'GLASS NOODLE', fx: 0.5, fy: 0.55},
];

// ── 拍 ───────────────────────────────────────────
const DROP = 91;
const beat = (k: number) => Math.round(DROP + k * 14.754);
export const DURATION = beat(46) + 50; // 820f
const BGM_FROM = 60.0;

const T = {
  title: [DROP, beat(4)],
  ch1: [beat(4), beat(6)],
  dishes: [beat(6), beat(14)],
  deck: [beat(14), beat(18)],
  ch2: [beat(18), beat(20)],
  grill: [beat(20), beat(22)],
  raw: [beat(22), beat(24)],
  pan: [beat(24), beat(26)],
  cutting: [beat(26), beat(28)],
  board: [beat(28), beat(30)],
  plate: [beat(30), beat(32)],
  party1: [beat(32), beat(35)],
  party2: [beat(35), beat(40)],
  outro: [beat(40), DURATION],
} as const;
const FREEZE_AT = beat(37) - beat(35); // party2 の中で止めるフレーム

const Seq: React.FC<{t: readonly [number, number]; children: React.ReactNode; pre?: number}> = ({t, children, pre = 0}) => (
  <Sequence from={t[0] - pre} durationInFrames={t[1] - t[0] + pre}>
    {children}
  </Sequence>
);

// ───────── 0–91f：opening/text-as-mask ─────────
// 「12.13」の字形の窓から長テーブルが見える。息を吸って（1→0.965）、1 の縦画を中心に膨らませドロップで全画面
const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const fontSize = 520;
  const textX = 60;
  const textW = 960;
  const cy = 940;
  const O = {x: 150, y: 960}; // 「1」の縦画の中（スチルで確かめる）
  const wipe = ramp(f, 4, 16, EASE.snappy);
  const settle = interpolate(wipe, [0, 1], [1.05, 1]);
  const inhale = interpolate(ramp(f, 72, 8, EASE.swift), [0, 1], [1, 0.965]);
  const t = Math.min(1, Math.max(0, (f - 80) / 11));
  const tp = Math.pow(t, 1.9);
  const S = f < 80 ? settle * inhale : 0.965 * Math.pow(60 / 0.965, tp);
  const dx = (540 - O.x) * t;
  const dy = (960 - O.y) * t;
  const zoom = interpolate(f, [0, 91], [1.35, 1.12], {easing: EASE.smooth});
  const fx = interpolate(f, [0, 80], [0.3, 0.5], {extrapolateRight: 'clamp', easing: EASE.smooth});
  const takeover = interpolate(tp, [0.8, 0.95], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const tf = `translate(${dx} ${dy}) translate(${O.x} ${O.y}) scale(${S}) translate(${-O.x} ${-O.y})`;
  const w = 1440 * zoom;
  const h = 1920 * zoom;
  const left = Math.min(0, Math.max(W - w, 540 - fx * w));
  const top = Math.min(0, Math.max(H - h, 960 - 0.5 * h));
  const eyebrow = ramp(f, 14, 10, EASE.out) * (1 - ramp(f, 70, 8, EASE.exit));
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 48%, #3a2416, ${INK} 72%)`}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <clipPath id="wipe">
            <rect x={0} y={cy + 260 - 560 * wipe} width={W} height={560 * wipe + 2000} />
          </clipPath>
          <mask id="word" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
            <rect x={0} y={0} width={W} height={H} fill="black" />
            <g transform={tf} clipPath={t > 0 ? undefined : 'url(#wipe)'}>
              <text x={textX} y={cy} textLength={textW} lengthAdjust="spacingAndGlyphs" dominantBaseline="central" fontFamily="Anton" fontSize={fontSize} fill="white">
                {DATE}
              </text>
            </g>
          </mask>
          <filter id="glow" x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation="22" />
          </filter>
        </defs>
        <g transform={tf} clipPath={t > 0 ? undefined : 'url(#wipe)'} opacity={0.5 * (1 - t)}>
          <text x={textX} y={cy + 12} textLength={textW} lengthAdjust="spacingAndGlyphs" dominantBaseline="central" fontFamily="Anton" fontSize={fontSize} fill={EMBER} filter="url(#glow)">
            {DATE}
          </text>
        </g>
        <g mask="url(#word)">
          <image href={staticFile('photos/table.jpg')} x={left} y={top} width={w} height={h} preserveAspectRatio="none" style={{filter: GRADE}} />
        </g>
      </svg>
      <AbsoluteFill style={{opacity: takeover}}>
        <Img src={staticFile('photos/table.jpg')} style={{position: 'absolute', left, top, width: w, height: h, filter: GRADE}} />
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 0, width: W, top: 560, textAlign: 'center', opacity: eyebrow, fontFamily: LATIN, fontSize: 46, letterSpacing: 18, color: CREAM}}>
        2026 · SUN
      </div>
      <div style={{position: 'absolute', left: 0, width: W, top: 1290, textAlign: 'center', opacity: eyebrow, fontFamily: JP, fontWeight: 700, fontSize: 40, letterSpacing: 12, color: 'rgba(251,243,230,0.85)'}}>
        冬の里山ごはん会
      </div>
    </AbsoluteFill>
  );
};

// ───────── ドロップ：タイトル ─────────
const Title: React.FC = () => {
  const f = useCurrentFrame();
  const s = shake(f, 0, 18);
  const zoom = interpolate(f, [0, 59], [1.12, 1.2]);
  const sub = ramp(f, 14, 10, EASE.out);
  const line = ramp(f, 10, 12, EASE.snappy);
  return (
    <AbsoluteFill style={{transform: `translate(${s.x}px, ${s.y}px) rotate(${s.r}deg)`}}>
      <Photo src="table" zoom={zoom} fx={0.5} fy={0.5} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(23,17,12,0.35), rgba(23,17,12,0.72) 80%)'}} />
      <SlamText text="ナムル" size={210} y={600} stagger={2} />
      <div style={{position: 'absolute', left: 0, width: W, top: 845, textAlign: 'center', fontFamily: LATIN, fontSize: 110, color: EMBER, opacity: ramp(f, 4, 4, EASE.linear), transform: `scale(${1.6 - 0.6 * ramp(f, 4, 8, EASE.overshoot)}) rotate(${(1 - ramp(f, 4, 10, EASE.out)) * 90}deg)`}}>
        ×
      </div>
      <SlamText text="ジビエ" size={210} y={990} delay={6} stagger={2} />
      <div style={{position: 'absolute', left: 540 - 300 * line, top: 1260, width: 600 * line, height: 4, background: CHILI}} />
      <div style={{position: 'absolute', left: 0, width: W, top: 1290, textAlign: 'center', opacity: sub, transform: `translateY(${(1 - sub) * 20}px)`, fontFamily: JP, fontWeight: 900, fontSize: 56, color: CREAM, letterSpacing: 6}}>
        {NAMUL_BY} × {GIBIER_BY}
      </div>
    </AbsoluteFill>
  );
};

// ───────── 章扉 ─────────
const Chapter: React.FC<{no: string; word: string; jp: string; bg: string; fx?: number; fy?: number; accent: string}> = ({no, word, jp, bg, fx = 0.5, fy = 0.5, accent}) => {
  const f = useCurrentFrame();
  const len = 30;
  const spread = ramp(f, 2, 18, EASE.snappy);
  const op = ramp(f, 2, 6, EASE.linear);
  const sub = ramp(f, 8, 10, EASE.out);
  const num = ramp(f, 0, 8, EASE.snappy);
  return (
    <AbsoluteFill style={{background: INK}}>
      <Photo src={bg} fx={fx} fy={fy} zoom={interpolate(f, [0, len], [1.25, 1.3])} filter={`${GRADE} brightness(0.42) blur(3px)`} />
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(23,17,12,0.2), rgba(23,17,12,0.65))`}} />
      <div style={{position: 'absolute', left: 0, width: W, top: 560, textAlign: 'center', fontFamily: LATIN, fontSize: 260, color: 'transparent', WebkitTextStroke: `3px ${accent}`, opacity: num, transform: `translateY(${(1 - num) * 60}px)`}}>
        {no}
      </div>
      <div style={{position: 'absolute', left: 0, width: W, top: 860, textAlign: 'center', fontFamily: LATIN, fontSize: 190, color: CREAM, opacity: op, letterSpacing: interpolate(spread, [0, 1], [60, 14]), filter: `blur(${(1 - spread) * 10}px)`}}>
        {word}
      </div>
      <div style={{position: 'absolute', left: 0, width: W, top: 1130, textAlign: 'center', opacity: sub, transform: `translateY(${(1 - sub) * 24}px)`}}>
        <span style={{fontFamily: JP, fontWeight: 900, fontSize: 64, color: CREAM, background: accent, padding: '8px 28px'}}>{jp}</span>
      </div>
    </AbsoluteFill>
  );
};

// ───────── 料理のカット（beat-cut＋scan-bracket＋テロップ） ─────────
const DishCut: React.FC<{src: string; jp: string; en: string; no: string; fx: number; fy: number; len: number; box?: [number, number, number, number]; color?: string}> = ({
  src,
  jp,
  en,
  no,
  fx,
  fy,
  len,
  box = [150, 520, 780, 780],
  color = CHILI,
}) => {
  const f = useCurrentFrame();
  // 急に寄ってから、ゆっくり押す（crash-in → drift）
  const zoom = interpolate(ramp(f, 0, 8, EASE.snappy), [0, 1], [1.5, 1.18]) + 0.05 * (f / len);
  return (
    <AbsoluteFill style={{background: INK}}>
      <Photo src={src} fx={fx} fy={fy} zoom={zoom} />
      <Shade from={50} strength={0.7} />
      <ScanBracket x={box[0]} y={box[1]} w={box[2]} h={box[3]} len={len - 2} delay={2} passes={2} />
      <DishLabel no={no} en={en} jp={jp} len={len} color={color} />
    </AbsoluteFill>
  );
};

// ───────── ui-entrance/deck-deal-flyin（平面版） ─────────
// 4枚のカードが下の山から硬く加速しながら 2x2 に配られ、満板で止まる
const Deck: React.FC = () => {
  const f = useCurrentFrame();
  const cw = 440;
  const slots = [
    {x: 80, y: 470, r: -3},
    {x: 560, y: 450, r: 2.5},
    {x: 80, y: 1010, r: 2},
    {x: 560, y: 990, r: -2.5},
  ];
  const cues = [4, 11, 16, 19]; // 7 → 5 → 3f と詰まる
  const pile = {x: 320, y: 1900};
  const pre = ramp(f, 0, 4, EASE.out); // 預備：山が少し沈む
  const title = ramp(f, 26, 10, EASE.snappy);
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, #3b2618 0%, ${INK} 75%)`}}>
      <Grain opacity={0.1} />
      {NAMUL_DISHES.map((d, i) => {
        const c = cues[i];
        const fly = ramp(f, c, 8, (u) => EASE.swift(u));
        const settle = ramp(f, c + 8, 4, EASE.overshoot);
        const s = slots[i];
        const x = interpolate(fly, [0, 1], [pile.x, s.x]);
        const y = interpolate(fly, [0, 1], [pile.y + 30 * pre - i * 6, s.y]) - Math.sin(Math.PI * fly) * 110;
        const rot = interpolate(fly, [0, 1], [-14 + i * 6, s.r * 1.8]) + (s.r - s.r * 1.8) * settle;
        const sc = (1 + 0.08 * Math.sin(Math.PI * fly)) * (f >= c + 8 ? 1 - 0.012 * Math.sin(Math.PI * Math.min(1, (f - c - 8) / 4)) : 1);
        const ghost = f >= c && f < c + 8 ? 0.25 * (1 - fly) : 0;
        return (
          <React.Fragment key={d.src}>
            {ghost > 0 && (
              <div style={{position: 'absolute', left: x, top: y + 50, opacity: ghost, filter: 'blur(8px)', transform: `rotate(${rot}deg)`}}>
                <Card src={d.src} w={cw} fx={d.fx} fy={d.fy} />
              </div>
            )}
            <div style={{position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg) scale(${sc})`, transformOrigin: '50% 50%'}}>
              <Card src={d.src} w={cw} fx={d.fx} fy={d.fy} />
            </div>
          </React.Fragment>
        );
      })}
      <div style={{position: 'absolute', left: 0, width: W, top: 230, textAlign: 'center', opacity: title, transform: `translateY(${(1 - title) * -30}px)`}}>
        <div style={{fontFamily: LATIN, fontSize: 44, letterSpacing: 16, color: EMBER}}>BY {'KOKOTOSHIGE'}</div>
        <div style={{fontFamily: JP, fontWeight: 900, fontSize: 92, color: CREAM, marginTop: 6}}>{NAMUL_BY}のナムル</div>
      </div>
      <Vignette strength={0.35} color="#120c08" />
    </AbsoluteFill>
  );
};

// ───────── ジビエの写真カット ─────────
const MeatCut: React.FC<{src: string; fx: number; fy: number; z0: number; z1: number; len: number; children?: React.ReactNode; cx?: number; cy?: number}> = ({src, fx, fy, z0, z1, len, children}) => {
  const f = useCurrentFrame();
  const zoom = interpolate(ramp(f, 0, 7, EASE.snappy), [0, 1], [z0 * 1.25, z0]) + (z1 - z0) * (f / len);
  return (
    <AbsoluteFill style={{background: INK}}>
      <Photo src={src} fx={fx} fy={fy} zoom={zoom} />
      <Shade from={48} strength={0.72} />
      {children}
    </AbsoluteFill>
  );
};

// 名前の札（lower third）
const NameTag: React.FC<{name: string; role: string}> = ({name, role}) => {
  const f = useCurrentFrame();
  const a = ramp(f, 2, 8, EASE.snappy);
  const b = ramp(f, 6, 9, EASE.out);
  return (
    <div style={{position: 'absolute', left: 60, top: 1380}}>
      <div style={{fontFamily: LATIN, fontSize: 40, letterSpacing: 10, color: EMBER, opacity: b, transform: `translateX(${(1 - b) * -24}px)`}}>{role}</div>
      <div style={{marginTop: 10, overflow: 'hidden', height: 190}}>
        <div style={{fontFamily: JP, fontWeight: 900, fontSize: 160, lineHeight: '190px', color: CREAM, transform: `translateY(${(1 - a) * 190}px)`, textShadow: '0 10px 30px rgba(0,0,0,0.5)'}}>{name}</div>
      </div>
      <div style={{width: 460 * a, height: 6, background: EMBER, marginTop: 6}} />
    </div>
  );
};

// 大鍋：camera/crash-zoom-punch。鍋の中心へ一気に寄って揺れる
const PanPunch: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  const pre = ramp(f, 0, 5, EASE.anticip); // 預備：少し引く
  const hit = ramp(f, 5, 5, EASE.snappy);
  const zoom = 1.05 - 0.04 * (1 - hit) * pre + 0.33 * hit + 0.03 * (f / len);
  const s = shake(f, 10, 20);
  const word = ramp(f, 10, 8, EASE.overshoot);
  return (
    <AbsoluteFill style={{background: INK, transform: `translate(${s.x}px, ${s.y}px) rotate(${s.r}deg)`}}>
      <Photo src="pan" fx={0.58} fy={0.55} zoom={zoom} />
      <Shade from={55} strength={0.6} />
      <Shade from={70} strength={0.55} top />
      <div style={{position: 'absolute', left: 0, width: W, top: 170, textAlign: 'center', opacity: Math.min(1, word * 1.5), transform: `scale(${1.5 - 0.5 * word}) rotate(${-6 + (1 - word) * -10}deg)`}}>
        <span style={{fontFamily: JP, fontWeight: 900, fontSize: 180, color: CREAM, WebkitTextStroke: `6px ${CHILI}`, paintOrder: 'stroke', textShadow: '0 14px 40px rgba(0,0,0,0.5)'}}>デカッ!!</span>
      </div>
      <div style={{position: 'absolute', left: 0, width: W, top: 1560, textAlign: 'center', opacity: ramp(f, 14, 8, EASE.out), fontFamily: LATIN, fontSize: 52, letterSpacing: 12, color: CREAM}}>
        PAELLA PAN · BIG SIZE
      </div>
      {f >= 10 && f < 20 && <FlashCut duration={10} />}
    </AbsoluteFill>
  );
};

// ───────── パーティの動画：rhythm/speed-ramp-freeze ─────────
const Party2: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  const frozen = f >= FREEZE_AT;
  const lf = f - FREEZE_AT;
  const flash = frozen && lf < 3 ? 1 - lf / 3 : 0;
  const frameIn = ramp(lf, 0, 6, EASE.overshoot);
  const word = ramp(lf, 3, 9, EASE.overshoot);
  const sub = ramp(lf, 9, 8, EASE.out);
  const push = frozen ? 1 + 0.03 * ramp(lf, 0, len - FREEZE_AT, EASE.smooth) : 1;
  const video = (
    <AbsoluteFill style={{transform: `scale(${push})`}}>
      <Clip src="party2" from={7.7} zoom={1.04} volume={frozen ? 0 : 0.5} />
    </AbsoluteFill>
  );
  const corners = [
    [70, 260, 1, 1],
    [1010, 260, -1, 1],
    [1010, 1660, -1, -1],
    [70, 1660, 1, -1],
  ];
  return (
    <AbsoluteFill style={{background: INK}}>
      {frozen ? <Freeze frame={FREEZE_AT}>{video}</Freeze> : video}
      <Shade from={45} strength={0.65} />
      {frozen && (
        <>
          <AbsoluteFill style={{background: 'rgba(23,17,12,0.12)'}} />
          <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
            {corners.map(([x, y, sx, sy], i) => {
              const off = (1 - frameIn) * 40;
              const px = x - sx * off;
              const py = y - sy * off;
              return <path key={i} d={`M ${px} ${py + sy * 90} L ${px} ${py} L ${px + sx * 90} ${py}`} stroke={CREAM} strokeWidth={6} fill="none" opacity={Math.min(1, frameIn * 2)} />;
            })}
          </svg>
          <div style={{position: 'absolute', left: 110, top: 300, fontFamily: LATIN, fontSize: 40, color: CREAM, letterSpacing: 6, opacity: Math.min(1, frameIn * 2)}}>
            <span style={{color: CHILI}}>●</span> PAUSE · 12.13
          </div>
          <div style={{position: 'absolute', left: 0, width: W, top: 1290, textAlign: 'center', opacity: Math.min(1, word * 1.6), transform: `scale(${1.8 - 0.8 * word}) rotate(${-4 * word}deg)`}}>
            <span style={{fontFamily: JP, fontWeight: 900, fontSize: 210, color: CREAM, WebkitTextStroke: `5px ${CHILI}`, paintOrder: 'stroke'}}>カンパイ!</span>
          </div>
          <div style={{position: 'absolute', left: 0, width: W, top: 1560, textAlign: 'center', opacity: sub, fontFamily: LATIN, fontSize: 56, letterSpacing: 20, color: CREAM}}>CHEERS</div>
        </>
      )}
      {flash > 0 && <AbsoluteFill style={{background: '#fff8ec', opacity: flash * 0.9}} />}
    </AbsoluteFill>
  );
};

const Party1: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  const a = ramp(f, 3, 9, EASE.snappy);
  return (
    <AbsoluteFill style={{background: INK}}>
      <Clip src="party1" from={0.3} rate={1.25} zoom={1.08 + 0.04 * (f / len)} volume={0.5} />
      <Shade from={60} strength={0.6} />
      <div style={{position: 'absolute', left: 60, top: 1500, overflow: 'hidden', height: 150}}>
        <div style={{fontFamily: JP, fontWeight: 900, fontSize: 120, lineHeight: '150px', color: CREAM, transform: `translateY(${(1 - a) * 150}px)`}}>いただきます</div>
      </div>
      <div style={{position: 'absolute', left: 64, top: 1420, fontFamily: LATIN, fontSize: 38, letterSpacing: 12, color: EMBER, opacity: a}}>LET'S EAT</div>
    </AbsoluteFill>
  );
};

// ───────── outro/outro-group-photo-launch（簡略版） ─────────
const OUTRO_CARDS = [
  {src: 'kimchi', x: 40, y: 230, r: -8, w: 330, from: [-500, -200]},
  {src: 'board', x: 700, y: 210, r: 7, w: 340, from: [500, -300], fx: 0.35, fy: 0.4},
  {src: 'carrot', x: 380, y: 160, r: 2, w: 300, from: [0, -520]},
  {src: 'karaage', x: 20, y: 1330, r: 6, w: 340, from: [-520, 300]},
  {src: 'plate', x: 720, y: 1350, r: -6, w: 320, from: [520, 300], fx: 0.45, fy: 0.4},
  {src: 'noodle', x: 390, y: 1440, r: -2, w: 300, from: [0, 520]},
];
const Outro: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  const crane = ramp(f, 0, 40, EASE.out);
  const push = 0.03 * ramp(f, 36, len - 36, EASE.smooth);
  const back = ramp(f, 30, 8, EASE.out);
  const title = 'ごちそうさまでした';
  const rule = ramp(f, 48, 12, EASE.snappy);
  const sub = ramp(f, 52, 10, EASE.out);
  const fadeEnd = ramp(f, len - 14, 14, EASE.linear);
  return (
    <AbsoluteFill style={{background: INK}}>
      <Photo src="table" zoom={1.25} filter={`${GRADE} brightness(0.45) blur(${ramp(f, 0, 24, EASE.out) * 14}px)`} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(255,150,60,0.18), rgba(23,17,12,0.6) 70%)', opacity: interpolate(f, [30, 40, 56], [0, 1, 0.7], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
      <AbsoluteFill style={{transform: `perspective(1400px) rotateX(${4 * (1 - crane)}deg) scale(${1.06 - 0.06 * crane + push})`}}>
        {OUTRO_CARDS.map((c, i) => {
          const cue = 2 + i * 3;
          const p = ramp(f, cue, 12, (u) => EASE.overshoot(u));
          const lin = ramp(f, cue, 12, EASE.linear);
          const x = c.x + c.from[0] * (1 - p);
          const y = c.y + c.from[1] * (1 - p);
          const rot = c.r * (1 + 2 * (1 - p));
          const sc = 1 + 0.12 * (1 - p);
          return (
            <div key={c.src} style={{position: 'absolute', left: x, top: y, opacity: Math.min(1, lin * 3) * (1 - 0.15 * back), transform: `rotate(${rot}deg) scale(${sc})`, filter: `saturate(${1 - 0.1 * back}) blur(${Math.min(10, (1 - lin) * 14)}px)`}}>
              <Card src={c.src} w={c.w} fx={c.fx ?? 0.5} fy={c.fy ?? 0.5} />
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 0, width: W, top: 815, display: 'flex', justifyContent: 'center'}}>
          {Array.from(title).map((ch, i) => {
            const d = 34 + i * 1.8;
            const p = ramp(f, d, 8, EASE.overshoot);
            return (
              <span key={i} style={{fontFamily: JP, fontWeight: 900, fontSize: 104, color: CREAM, display: 'inline-block', opacity: ramp(f, d, 3, EASE.linear), transform: `translateY(${(1 - p) * 40}px) scale(${1.4 - 0.4 * p})`, textShadow: '0 10px 40px rgba(0,0,0,0.6)'}}>
                {ch}
              </span>
            );
          })}
        </div>
        <div style={{position: 'absolute', left: 540 - 330 * rule, top: 970, width: 660 * rule, height: 4, background: EMBER}} />
        <div style={{position: 'absolute', left: 0, width: W, top: 1000, textAlign: 'center', opacity: sub, transform: `translateY(${(1 - sub) * 16}px)`}}>
          <div style={{fontFamily: LATIN, fontSize: 64, letterSpacing: 14, color: EMBER}}>2026.{DATE}</div>
          <div style={{fontFamily: JP, fontWeight: 900, fontSize: 50, color: CREAM, marginTop: 6, letterSpacing: 4}}>
            {NAMUL_BY}のナムル × {GIBIER_BY}のジビエ
          </div>
        </div>
        {/* 金の粉：確定的に派生 */}
        {Array.from({length: 18}, (_, i) => {
          const px = hash(i * 3.3) * W;
          const py = H - ((f * (0.8 + hash(i) * 1.6) + hash(i * 9) * H) % H);
          const r = 2.4 + hash(i * 5) * 2;
          return <div key={i} style={{position: 'absolute', left: px, top: py, width: r * 2, height: r * 2, borderRadius: r, background: '#ffd9a0', boxShadow: '0 0 10px rgba(255,190,110,0.9)', opacity: (0.35 + 0.35 * Math.sin(f / 6 + i)) * ramp(f, 30, 16, EASE.linear)}} />;
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{background: INK, opacity: fadeEnd}} />
    </AbsoluteFill>
  );
};

// ───────── 本体 ─────────
export const Reel: React.FC<{bgm?: boolean}> = ({bgm = true}) => {
  useFonts();
  const len = (t: readonly [number, number]) => t[1] - t[0];
  const dishLen = 2 * 14.754;
  const sfx = (at: number, file: string, volume = 0.5) => (
    <Sequence from={at} durationInFrames={60}>
      <Audio src={staticFile(`audio/${file}`)} volume={volume} />
    </Sequence>
  );
  return (
    <AbsoluteFill style={{background: INK}}>
      <Sequence from={0} durationInFrames={DROP}>
        <Intro />
      </Sequence>
      <Seq t={T.title}>
        <Title />
      </Seq>
      <Seq t={T.ch1}>
        <Chapter no="01" word="NAMUL" jp={`${NAMUL_BY}のナムル`} bg="kimchi" accent={CHILI} />
      </Seq>
      {NAMUL_DISHES.map((d, i) => {
        const from = Math.round(T.dishes[0] + i * dishLen);
        const to = Math.round(T.dishes[0] + (i + 1) * dishLen);
        return (
          <Sequence key={d.src} from={from} durationInFrames={to - from}>
            <DishCut src={d.src} jp={d.jp} en={d.en} no={`N-0${i + 1}`} fx={d.fx} fy={d.fy} len={to - from} />
          </Sequence>
        );
      })}
      <Seq t={T.deck}>
        <Deck />
      </Seq>
      {/* 帯ずれで章を切り替える：deck の最後 8f と ch2 の最初 8f */}
      <Sequence from={T.ch2[0] - 8} durationInFrames={16}>
        <TearStrips
          cutAt={8}
          dur={16}
          a={
            <Freeze frame={len(T.deck) - 9}>
              <Deck />
            </Freeze>
          }
          b={<Chapter no="02" word="GIBIER" jp={`${GIBIER_BY}のジビエ`} bg="grill" fx={0.62} fy={0.45} accent="#c2621f" />}
        />
      </Sequence>
      <Sequence from={T.ch2[0] + 8} durationInFrames={len(T.ch2) - 8}>
        <SeqOffset offset={8}>
          <Chapter no="02" word="GIBIER" jp={`${GIBIER_BY}のジビエ`} bg="grill" fx={0.62} fy={0.45} accent="#c2621f" />
        </SeqOffset>
      </Sequence>
      <Seq t={T.grill}>
        <MeatCut src="grill" fx={0.62} fy={0.42} z0={1.15} z1={1.22} len={len(T.grill)}>
          <NameTag name={GIBIER_BY} role="CHEF · CHARCOAL GRILL" />
        </MeatCut>
      </Seq>
      <Seq t={T.raw}>
        <MeatCut src="raw" fx={0.32} fy={0.6} z0={1.3} z1={1.38} len={len(T.raw)}>
          <ScanBracket x={110} y={640} w={640} h={620} len={len(T.raw) - 2} delay={2} />
          <DishLabel no="G-01" en="PREP" jp="仕込み" len={len(T.raw)} color="#c2621f" />
        </MeatCut>
      </Seq>
      <Seq t={T.pan}>
        <PanPunch len={len(T.pan)} />
      </Seq>
      <Seq t={T.cutting}>
        <MeatCut src="cutting" fx={0.55} fy={0.55} z0={1.2} z1={1.3} len={len(T.cutting)}>
          <DishLabel no="G-02" en="SLICE" jp="切り分け" len={len(T.cutting)} color="#c2621f" />
        </MeatCut>
      </Seq>
      <Seq t={T.board}>
        <MeatCut src="board" fx={0.32} fy={0.42} z0={1.35} z1={1.5} len={len(T.board)}>
          <ScanBracket x={120} y={480} w={760} h={720} len={len(T.board) - 2} delay={2} color="255,170,100" />
          <DishLabel no="G-03" en="GIBIER" jp="炭火焼き" len={len(T.board)} color="#c2621f" />
        </MeatCut>
      </Seq>
      <Seq t={T.plate}>
        <MeatCut src="plate" fx={0.45} fy={0.42} z0={1.2} z1={1.28} len={len(T.plate)}>
          <DishLabel no="G-04" en="SALT & PEPPER" jp="塩胡椒で" len={len(T.plate)} color="#c2621f" />
        </MeatCut>
      </Seq>
      <Seq t={T.party1}>
        <Party1 len={len(T.party1)} />
      </Seq>
      <Seq t={T.party2}>
        <Party2 len={len(T.party2)} />
      </Seq>
      <Seq t={T.outro}>
        <Outro len={len(T.outro)} />
      </Seq>

      {/* 仕上げ */}
      <Grain opacity={0.07} />
      <Vignette strength={0.28} color="#120c08" />

      {/* 音 */}
      {bgm && (
        <Audio
          src={staticFile('audio/house-vibez.mp3')}
          trimBefore={Math.round(BGM_FROM * FPS)}
          volume={(f) => interpolate(f, [0, 10, DURATION - 30, DURATION], [0, 0.85, 0.85, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
        />
      )}
      {sfx(76, 'whoosh.wav', 0.45)}
      {sfx(DROP, 'impact.wav', 0.7)}
      {sfx(T.ch1[0], 'whoosh.wav', 0.35)}
      {[0, 1, 2, 3].map((i) => sfx(Math.round(T.dishes[0] + i * dishLen) + 3, 'tick.wav', 0.35))}
      {sfx(T.deck[0] + 4, 'whoosh.wav', 0.3)}
      {sfx(T.ch2[0] - 8, 'glitch.wav', 0.45)}
      {sfx(T.pan[0] + 2, 'whoosh.wav', 0.4)}
      {sfx(T.pan[0] + 10, 'impact.wav', 0.6)}
      {sfx(T.party2[0] + FREEZE_AT, 'tick.wav', 0.6)}
      {sfx(T.outro[0], 'whoosh.wav', 0.4)}
      {sfx(T.outro[0] + 34, 'impact.wav', 0.45)}
    </AbsoluteFill>
  );
};

// Sequence の中で子のフレームを offset だけ先に進める
const SeqOffset: React.FC<{offset: number; children: React.ReactNode}> = ({offset, children}) => (
  <Sequence from={-offset} layout="none">
    {children}
  </Sequence>
);
