// 12/13 こことしげのナムル × うんぱぱのジビエ｜思い出リール（約27秒）v2：テロップ英語＋音楽に合わせた演出
// BGM：bright-a.mp3（ElevenLabs Music 生成, 約96BPM）。10.00秒のキック開始＝91f がドロップ。以降 18.747f ごと
// 実測（librosa）：キックは整数拍に ±1f、ハイハットは裏拍、32拍目から次のフレーズ
// 拍に合わせる場所はすべて「文字・括弧・カード」の層。画面全体の衝撃は3か所だけ（ドロップ／大鍋／乾杯の停止）
import React from 'react';
import {AbsoluteFill, Audio, Freeze, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {EASE, Grain, Vignette, ramp} from './lib/Polish';
import {FlashCut} from './lib/FlashCut';
import {EndCard} from './EndCard';
import {CHILI, CREAM, Card, Clip, DishLabel, EMBER, FPS, GRADE, H, INK, LATIN, Photo, ScanBracket, Shade, TearStrips, W, hash, pulse, shake, useFonts} from './Kit';

// ── 書き換えやすい文字 ─────────────────────────────
const DATE = '12.13';
const NAMUL_BY = 'KOKO & SHIGE';
const GIBIER_BY = 'UNPAPA'; // うんぱぱ
const NAMUL_DISHES = [
  {src: 'kimchi', en: 'KIMCHI', sub: 'SPICY & SOUR', fx: 0.5, fy: 0.5},
  {src: 'carrot', en: 'CARROT', sub: 'SHREDDED', fx: 0.5, fy: 0.47},
  {src: 'radish', en: 'RED TURNIP', sub: 'PICKLED', fx: 0.45, fy: 0.5},
  {src: 'noodle', en: 'GLASS NOODLE', sub: 'WITH CILANTRO', fx: 0.5, fy: 0.55},
];

// ── 拍 ───────────────────────────────────────────
const DROP = 91;
const BEAT = 18.747; // 0.6249秒（librosa 実測）
const beatF = (k: number) => DROP + k * BEAT;
const beat = (k: number) => Math.round(beatF(k));
export const DURATION = beat(54); // エンドカード込み
const BGM_FROM = 10.0 - DROP / FPS; // 曲の 10.00秒のキックが 91f に来る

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
  outro: [beat(40), beat(46) + 16],
  end: [beat(46), DURATION],
} as const;
// 区間の中での k 拍目（区間の頭からのフレーム）
const lb = (t: readonly [number, number], k: number) => beatF(k) - t[0];
const FREEZE_AT = beat(37) - beat(35);

const Seq: React.FC<{t: readonly [number, number]; children: React.ReactNode}> = ({t, children}) => (
  <Sequence from={t[0]} durationInFrames={t[1] - t[0]}>
    {children}
  </Sequence>
);

// 拍に乗る見出し：文字が上から落ちて少し行き過ぎて止まる
const Hit: React.FC<{text: string; at: number; size: number; y: number; color?: string; stroke?: string; spacing?: number; rot?: number; stagger?: number}> = ({
  text,
  at,
  size,
  y,
  color = CREAM,
  stroke,
  spacing = 2,
  rot = 0,
  stagger = 1,
}) => {
  const f = useCurrentFrame();
  const chars = Array.from(text);
  return (
    <div style={{position: 'absolute', left: 0, width: W, top: y, display: 'flex', justifyContent: 'center', letterSpacing: spacing, transform: `rotate(${rot}deg)`}}>
      {chars.map((c, i) => {
        // 拍の 2f 前から動き出し、拍ちょうどで着地する
        const p = ramp(f, at - 2 + i * stagger, 7, EASE.overshoot);
        const o = ramp(f, at - 2 + i * stagger, 2, EASE.linear);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              fontFamily: LATIN,
              fontSize: size,
              lineHeight: 1.05,
              color,
              opacity: o,
              WebkitTextStroke: stroke,
              paintOrder: 'stroke',
              transform: `translateY(${(1 - p) * -size * 0.45}px) scale(${1.6 - 0.6 * p})`,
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

// ───────── 0–91f：opening/text-as-mask（ブレイク中。拍 -4 で上の文字、-2 で下の文字、-1 で吸って、ドロップで全画面） ─────────
const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const fontSize = 520;
  const textX = 60;
  const textW = 960;
  const cy = 940;
  const O = {x: 150, y: 960};
  const wipe = ramp(f, 4, 16, EASE.snappy);
  const settle = interpolate(wipe, [0, 1], [1.05, 1]);
  const inB = beatF(-1);
  const inhale = interpolate(ramp(f, inB, 6, EASE.swift), [0, 1], [1, 0.96]);
  const ex0 = inB + 6;
  const t = Math.min(1, Math.max(0, (f - ex0) / (DROP - ex0)));
  const tp = Math.pow(t, 1.9);
  const S = f < ex0 ? settle * inhale : 0.96 * Math.pow(60 / 0.96, tp);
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
  const outT = 1 - ramp(f, inB, 6, EASE.exit);
  const e1 = ramp(f, beatF(-4) - 2, 8, EASE.snappy) * outT;
  const e2 = ramp(f, beatF(-2) - 2, 8, EASE.snappy) * outT;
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
      <div style={{position: 'absolute', left: 0, width: W, top: 560, textAlign: 'center', opacity: e1, transform: `translateY(${(1 - e1) * -24}px)`, fontFamily: LATIN, fontSize: 46, letterSpacing: 18, color: CREAM}}>
        2026 · SUN
      </div>
      <div style={{position: 'absolute', left: 0, width: W, top: 1290, textAlign: 'center', opacity: e2, transform: `translateY(${(1 - e2) * 24}px)`, fontFamily: LATIN, fontSize: 40, letterSpacing: 7, color: 'rgba(251,243,230,0.9)'}}>
        A WINTER FEAST IN THE COUNTRYSIDE
      </div>
    </AbsoluteFill>
  );
};

// ───────── ドロップ：NAMUL（0拍）× （1拍）GIBIER（2拍）名前（3拍） ─────────
const Title: React.FC = () => {
  const f = useCurrentFrame();
  const t = T.title;
  const s = shake(f, 0, 18);
  const zoom = interpolate(f, [0, 59], [1.12, 1.2]);
  const sub = ramp(f, lb(t, 3) - 2, 8, EASE.snappy);
  const line = ramp(f, lb(t, 2), 10, EASE.snappy);
  const x = ramp(f, lb(t, 1) - 2, 8, EASE.overshoot);
  return (
    <AbsoluteFill style={{transform: `translate(${s.x}px, ${s.y}px) rotate(${s.r}deg)`}}>
      <Photo src="table" zoom={zoom} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(23,17,12,0.35), rgba(23,17,12,0.72) 80%)'}} />
      <Hit text="NAMUL" at={2} size={250} y={560} spacing={6} />
      <div style={{position: 'absolute', left: 0, width: W, top: 835, textAlign: 'center', fontFamily: LATIN, fontSize: 120, color: EMBER, opacity: Math.min(1, x * 2), transform: `scale(${1.8 - 0.8 * x}) rotate(${(1 - x) * 120}deg)`}}>×</div>
      <Hit text="GIBIER" at={lb(t, 2)} size={250} y={990} spacing={6} />
      <div style={{position: 'absolute', left: 540 - 300 * line, top: 1290, width: 600 * line, height: 5, background: CHILI}} />
      <div style={{position: 'absolute', left: 0, width: W, top: 1320, textAlign: 'center', opacity: sub, transform: `translateY(${(1 - sub) * 24}px)`, fontFamily: LATIN, fontSize: 62, color: CREAM, letterSpacing: 10}}>
        {NAMUL_BY} × {GIBIER_BY}
      </div>
    </AbsoluteFill>
  );
};

// ───────── 章扉：番号は頭の拍、単語は次の拍、名前は裏拍 ─────────
const Chapter: React.FC<{no: string; word: string; by: string; bg: string; fx?: number; fy?: number; accent: string; b1?: number}> = ({no, word, by, bg, fx = 0.5, fy = 0.5, accent, b1 = BEAT}) => {
  const f = useCurrentFrame();
  const num = ramp(f, 0, 8, EASE.snappy);
  const spread = ramp(f, b1 - 3, 14, EASE.snappy);
  const op = ramp(f, b1 - 3, 4, EASE.linear);
  const sub = ramp(f, b1 + BEAT / 2 - 2, 8, EASE.out);
  // 裏拍のハイハットで番号の縁がまたたく
  const hat = [0.5, 1.5].reduce((a, k) => a + pulse(f, k * BEAT, 2.5), 0);
  return (
    <AbsoluteFill style={{background: INK}}>
      <Photo src={bg} fx={fx} fy={fy} zoom={interpolate(f, [0, 30], [1.25, 1.3])} filter={`${GRADE} brightness(0.42) blur(3px)`} />
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(23,17,12,0.2), rgba(23,17,12,0.65))`}} />
      <div style={{position: 'absolute', left: 0, width: W, top: 560, textAlign: 'center', fontFamily: LATIN, fontSize: 260, color: `rgba(255,154,60,${0.15 + 0.6 * hat})`, WebkitTextStroke: `3px ${accent}`, opacity: num, transform: `translateY(${(1 - num) * 60}px)`}}>
        {no}
      </div>
      <div style={{position: 'absolute', left: 0, width: W, top: 860, textAlign: 'center', fontFamily: LATIN, fontSize: 190, color: CREAM, opacity: op, letterSpacing: interpolate(spread, [0, 1], [60, 14]), filter: `blur(${(1 - spread) * 10}px)`}}>
        {word}
      </div>
      <div style={{position: 'absolute', left: 0, width: W, top: 1130, textAlign: 'center', opacity: sub, transform: `translateY(${(1 - sub) * 24}px)`}}>
        <span style={{fontFamily: LATIN, fontSize: 64, letterSpacing: 8, color: CREAM, background: accent, padding: '6px 28px'}}>BY {by}</span>
      </div>
    </AbsoluteFill>
  );
};

// ───────── 料理のカット：頭の拍で寄って帯、括弧の光は1拍で1往復、2拍目で番号が跳ねる ─────────
const DishCut: React.FC<{src: string; en: string; sub?: string; no: string; fx: number; fy: number; len: number; box?: [number, number, number, number]; color?: string}> = ({
  src,
  en,
  sub,
  no,
  fx,
  fy,
  len,
  box = [150, 520, 780, 780],
  color = CHILI,
}) => {
  const f = useCurrentFrame();
  const zoom = interpolate(ramp(f, 0, 8, EASE.snappy), [0, 1], [1.5, 1.18]) + 0.05 * (f / len);
  return (
    <AbsoluteFill style={{background: INK}}>
      <Photo src={src} fx={fx} fy={fy} zoom={zoom} />
      <Shade from={50} strength={0.7} />
      <ScanBracket x={box[0]} y={box[1]} w={box[2]} h={box[3]} len={len} passes={2} />
      <DishLabel no={no} en={en} sub={sub} len={len} hit2={BEAT - 1} color={color} />
    </AbsoluteFill>
  );
};

// ───────── ui-entrance/deck-deal-flyin（平面版）：着地は 15・16・16.5・16.75 拍（1→½→¼ と詰まる） ─────────
const Deck: React.FC = () => {
  const f = useCurrentFrame();
  const t = T.deck;
  const cw = 440;
  const slots = [
    {x: 80, y: 470, r: -3},
    {x: 560, y: 450, r: 2.5},
    {x: 80, y: 1010, r: 2},
    {x: 560, y: 990, r: -2.5},
  ];
  const lands = [15, 16, 16.5, 16.75].map((k) => lb(t, k));
  const pile = {x: 320, y: 1900};
  const pre = ramp(f, 0, 6, EASE.out);
  const title = ramp(f, lb(t, 17) - 2, 9, EASE.snappy);
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, #3b2618 0%, ${INK} 75%)`}}>
      <Grain opacity={0.1} />
      {NAMUL_DISHES.map((d, i) => {
        const c = lands[i] - 8;
        const fly = ramp(f, c, 8, EASE.swift);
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
      <div style={{position: 'absolute', left: 0, width: W, top: 220, textAlign: 'center', opacity: title, transform: `translateY(${(1 - title) * -30}px)`}}>
        <div style={{fontFamily: LATIN, fontSize: 44, letterSpacing: 16, color: EMBER}}>4 SIDE DISHES</div>
        <div style={{fontFamily: LATIN, fontSize: 110, color: CREAM, letterSpacing: 4}}>KOKO & SHIGE'S NAMUL</div>
      </div>
      <Vignette strength={0.35} color="#120c08" />
    </AbsoluteFill>
  );
};

// ───────── ジビエの写真カット ─────────
const MeatCut: React.FC<{src: string; fx: number; fy: number; z0: number; z1: number; len: number; children?: React.ReactNode}> = ({src, fx, fy, z0, z1, len, children}) => {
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

// 名前の札：頭の拍で名前、2拍目で肩書きと線
const NameTag: React.FC<{name: string; role: string}> = ({name, role}) => {
  const f = useCurrentFrame();
  const a = ramp(f, 0, 8, EASE.snappy);
  const b = ramp(f, BEAT - 2, 8, EASE.snappy);
  return (
    <div style={{position: 'absolute', left: 60, top: 1360}}>
      <div style={{overflow: 'hidden', height: 230}}>
        <div style={{fontFamily: LATIN, fontSize: 210, lineHeight: '230px', color: CREAM, letterSpacing: 4, transform: `translateY(${(1 - a) * 230}px)`, textShadow: '0 10px 30px rgba(0,0,0,0.5)'}}>{name}</div>
      </div>
      <div style={{width: 560 * b, height: 6, background: EMBER, marginTop: 4}} />
      <div style={{marginTop: 14, fontFamily: LATIN, fontSize: 44, letterSpacing: 10, color: EMBER, opacity: b, transform: `translateX(${(1 - b) * -24}px)`}}>{role}</div>
    </div>
  );
};

// 大鍋：camera/crash-zoom-punch。頭の拍で少し引いて溜め、次の拍（キック）で一気に寄って揺れる
const PanPunch: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  const H1 = Math.round(BEAT);
  const pre = ramp(f, 0, H1 - 4, EASE.swift);
  const hit = ramp(f, H1 - 4, 4, EASE.snappy);
  const zoom = 1.05 - 0.06 * pre * (1 - hit) + 0.36 * hit + 0.03 * Math.max(0, (f - H1) / len);
  const s = shake(f, H1, 20);
  const word = ramp(f, H1 - 2, 8, EASE.overshoot);
  const cap = ramp(f, H1 + BEAT / 2 - 2, 8, EASE.out);
  return (
    <AbsoluteFill style={{background: INK, transform: `translate(${s.x}px, ${s.y}px) rotate(${s.r}deg)`}}>
      <Photo src="pan" fx={0.58} fy={0.55} zoom={zoom} />
      <Shade from={55} strength={0.6} />
      <Shade from={70} strength={0.55} top />
      <div style={{position: 'absolute', left: 0, width: W, top: 150, textAlign: 'center', opacity: Math.min(1, word * 1.5), transform: `scale(${1.5 - 0.5 * word}) rotate(${-6 + (1 - word) * -10}deg)`}}>
        <span style={{fontFamily: LATIN, fontSize: 260, color: CREAM, WebkitTextStroke: `8px ${CHILI}`, paintOrder: 'stroke', letterSpacing: 6, textShadow: '0 14px 40px rgba(0,0,0,0.5)'}}>HUGE!!</span>
      </div>
      <div style={{position: 'absolute', left: 0, width: W, top: 1560, textAlign: 'center', opacity: cap, fontFamily: LATIN, fontSize: 56, letterSpacing: 14, color: CREAM}}>
        THE PAELLA PAN
      </div>
      {f >= H1 && f < H1 + 10 && (
        <Sequence from={H1} layout="none">
          <FlashCut duration={10} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

// ───────── パーティの動画 ─────────
// 32拍目（新しいフレーズ）で LET'S、33拍目で EAT
const Party1: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: INK}}>
      <Clip src="party1" from={0.3} rate={1.25} zoom={1.08 + 0.04 * (f / len)} volume={0.5} />
      <Shade from={55} strength={0.65} />
      <Hit text="LET'S" at={2} size={230} y={1180} />
      <Hit text="EAT!" at={BEAT} size={230} y={1420} color={EMBER} />
    </AbsoluteFill>
  );
};

// rhythm/speed-ramp-freeze：37拍目のキックで止め、CHEERS! を叩き、38拍目で日付
const Party2: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  const frozen = f >= FREEZE_AT;
  const lf = f - FREEZE_AT;
  const flash = frozen && lf < 3 ? 1 - lf / 3 : 0;
  const frameIn = ramp(lf, 0, 6, EASE.overshoot);
  const sub = ramp(lf, BEAT - 2, 8, EASE.snappy);
  const push = frozen ? 1 + 0.03 * ramp(lf, 0, len - FREEZE_AT, EASE.smooth) : 1;
  // 止まっている間も拍ごとに四隅の括弧が小さく脈打つ
  const beatsIn = [0, 1, 2].reduce((a, k) => a + pulse(lf, k * BEAT, 3), 0);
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
          <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
            {corners.map(([x, y, sx, sy], i) => {
              const off = (1 - frameIn) * 40 - beatsIn * 10;
              const px = x - sx * off;
              const py = y - sy * off;
              return <path key={i} d={`M ${px} ${py + sy * 90} L ${px} ${py} L ${px + sx * 90} ${py}`} stroke={CREAM} strokeWidth={6} fill="none" opacity={Math.min(1, frameIn * 2)} />;
            })}
          </svg>
          <div style={{position: 'absolute', left: 110, top: 300, fontFamily: LATIN, fontSize: 40, color: CREAM, letterSpacing: 6, opacity: Math.min(1, frameIn * 2)}}>
            <span style={{color: CHILI}}>●</span> PAUSE
          </div>
          <Hit text="CHEERS!" at={FREEZE_AT} size={250} y={1200} stroke={`6px ${CHILI}`} rot={-4} />
          <div style={{position: 'absolute', left: 0, width: W, top: 1500, textAlign: 'center', opacity: sub, transform: `translateY(${(1 - sub) * 20}px)`, fontFamily: LATIN, fontSize: 60, letterSpacing: 20, color: CREAM}}>
            2026.{DATE}
          </div>
        </>
      )}
      {flash > 0 && <AbsoluteFill style={{background: '#fff8ec', opacity: flash * 0.9}} />}
    </AbsoluteFill>
  );
};

// ───────── outro/outro-group-photo-launch（簡略版） ─────────
// カードは 8分音符で 40〜42.5 拍に着地、THANKS（42拍）FOR THE（43拍）FEAST（44拍）、名前（45拍）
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
  const t = T.outro;
  const crane = ramp(f, 0, 40, EASE.out);
  const push = 0.03 * ramp(f, 36, len - 36, EASE.smooth);
  const back = ramp(f, lb(t, 42), 8, EASE.out);
  const rule = ramp(f, lb(t, 44), 12, EASE.snappy);
  const sub = ramp(f, lb(t, 45) - 2, 10, EASE.snappy);
  const fadeEnd = ramp(f, len - 14, 14, EASE.linear);
  return (
    <AbsoluteFill style={{background: INK}}>
      <Photo src="table" zoom={1.25} filter={`${GRADE} brightness(0.45) blur(${ramp(f, 0, 24, EASE.out) * 14}px)`} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(255,150,60,0.2), rgba(23,17,12,0.6) 70%)', opacity: back * (1 - 0.3 * ramp(f, lb(t, 44), 20, EASE.out))}} />
      <AbsoluteFill style={{transform: `perspective(1400px) rotateX(${4 * (1 - crane)}deg) scale(${1.06 - 0.06 * crane + push})`}}>
        {OUTRO_CARDS.map((c, i) => {
          const land = lb(t, 40 + i * 0.5);
          const cue = land - 10;
          const p = ramp(f, cue, 12, EASE.overshoot);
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
        <Hit text="THANKS" at={lb(t, 42)} size={150} y={700} spacing={8} />
        <Hit text="FOR THE" at={lb(t, 43)} size={90} y={865} spacing={14} color={EMBER} />
        <Hit text="FEAST" at={lb(t, 44)} size={190} y={950} spacing={10} />
        <div style={{position: 'absolute', left: 540 - 330 * rule, top: 1160, width: 660 * rule, height: 4, background: EMBER}} />
        <div style={{position: 'absolute', left: 0, width: W, top: 1180, textAlign: 'center', opacity: sub, transform: `translateY(${(1 - sub) * 16}px)`}}>
          <div style={{fontFamily: LATIN, fontSize: 44, color: CREAM, letterSpacing: 6}}>
            NAMUL BY {NAMUL_BY} × GIBIER BY {GIBIER_BY}
          </div>
        </div>
        {Array.from({length: 18}, (_, i) => {
          const px = hash(i * 3.3) * W;
          const py = H - ((f * (0.8 + hash(i) * 1.6) + hash(i * 9) * H) % H);
          const r = 2.4 + hash(i * 5) * 2;
          return <div key={i} style={{position: 'absolute', left: px, top: py, width: r * 2, height: r * 2, borderRadius: r, background: '#ffd9a0', boxShadow: '0 0 10px rgba(255,190,110,0.9)', opacity: (0.35 + 0.35 * Math.sin(f / 6 + i)) * back}} />;
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{background: INK, opacity: fadeEnd}} />
    </AbsoluteFill>
  );
};

// ───────── 拍のメーター（画面の下）：4つの四角が拍ごとに点き、小節番号が進む ─────────
const BeatMeter: React.FC = () => {
  const f = useCurrentFrame();
  const k = (f - DROP) / BEAT;
  if (k < -0.2) return null;
  const bi = Math.floor(k + 0.05);
  const inBar = ((bi % 4) + 4) % 4;
  const bar = Math.floor(bi / 4) + 1;
  const show = ramp(f, DROP, 8, EASE.out) * (1 - ramp(f, T.outro[0], 10, EASE.exit));
  const kick = pulse(f, beatF(bi), 3);
  return (
    <div style={{position: 'absolute', right: 60, top: 96, display: 'flex', alignItems: 'center', gap: 12, opacity: 0.9 * show}}>
      <span style={{fontFamily: LATIN, fontSize: 30, letterSpacing: 4, color: CREAM, marginRight: 8}}>BAR {String(bar).padStart(2, '0')}</span>
      {[0, 1, 2, 3].map((i) => {
        const on = i === inBar;
        const past = i < inBar;
        return <div key={i} style={{width: 26, height: 26, background: on ? EMBER : past ? 'rgba(251,243,230,0.55)' : 'rgba(251,243,230,0.18)', transform: `scale(${on ? 1 + 0.35 * kick : 1})`, boxShadow: on ? `0 0 ${14 * kick}px ${EMBER}` : undefined}} />;
      })}
    </div>
  );
};

// ───────── 本体 ─────────
export const Reel: React.FC<{bgm?: boolean}> = ({bgm = true}) => {
  useFonts();
  const len = (t: readonly [number, number]) => t[1] - t[0];
  const sfx = (at: number, file: string, volume = 0.5) => (
    <Sequence from={Math.round(at)} durationInFrames={60}>
      <Audio src={staticFile(`audio/${file}`)} volume={volume} />
    </Sequence>
  );
  const ch2 = <Chapter no="02" word="GIBIER" by={GIBIER_BY} bg="grill" fx={0.62} fy={0.45} accent="#c2621f" b1={BEAT - 8} />;
  return (
    <AbsoluteFill style={{background: INK}}>
      <Sequence from={0} durationInFrames={DROP}>
        <Intro />
      </Sequence>
      <Seq t={T.title}>
        <Title />
      </Seq>
      <Seq t={T.ch1}>
        <Chapter no="01" word="NAMUL" by={NAMUL_BY} bg="kimchi" accent={CHILI} />
      </Seq>
      {NAMUL_DISHES.map((d, i) => {
        const from = beat(6 + i * 2);
        const to = beat(8 + i * 2);
        return (
          <Sequence key={d.src} from={from} durationInFrames={to - from}>
            <DishCut src={d.src} en={d.en} sub={d.sub} no={`0${i + 1}`} fx={d.fx} fy={d.fy} len={to - from} />
          </Sequence>
        );
      })}
      <Seq t={T.deck}>
        <Deck />
      </Seq>
      {/* 帯ずれで章を切り替える：18拍目ちょうどで切り替わる */}
      <Sequence from={T.ch2[0] - 8} durationInFrames={16}>
        <TearStrips
          cutAt={8}
          dur={16}
          a={
            <Freeze frame={len(T.deck) - 9}>
              <Deck />
            </Freeze>
          }
          b={ch2}
        />
      </Sequence>
      <Sequence from={T.ch2[0] + 8} durationInFrames={len(T.ch2) - 8}>
        <Sequence from={-8} layout="none">
          {ch2}
        </Sequence>
      </Sequence>
      <Seq t={T.grill}>
        <MeatCut src="grill" fx={0.62} fy={0.42} z0={1.15} z1={1.22} len={len(T.grill)}>
          <NameTag name={GIBIER_BY} role="CHEF · WILD BOAR" />
        </MeatCut>
      </Seq>
      <Seq t={T.raw}>
        <MeatCut src="raw" fx={0.32} fy={0.6} z0={1.3} z1={1.38} len={len(T.raw)}>
          <ScanBracket x={110} y={640} w={640} h={620} len={len(T.raw)} />
          <DishLabel no="01" en="WILD BOAR" sub="PREPARED BY HAND" len={len(T.raw)} hit2={BEAT - 1} color="#c2621f" />
        </MeatCut>
      </Seq>
      <Seq t={T.pan}>
        <PanPunch len={len(T.pan)} />
      </Seq>
      <Seq t={T.cutting}>
        <MeatCut src="cutting" fx={0.55} fy={0.55} z0={1.2} z1={1.3} len={len(T.cutting)}>
          <DishLabel no="02" en="SLICE" sub="FRESH OFF THE GRILL" len={len(T.cutting)} hit2={BEAT - 1} color="#c2621f" />
        </MeatCut>
      </Seq>
      <Seq t={T.board}>
        <MeatCut src="board" fx={0.32} fy={0.42} z0={1.35} z1={1.5} len={len(T.board)}>
          <ScanBracket x={120} y={480} w={760} h={720} len={len(T.board)} color="255,170,100" />
          <DishLabel no="03" en="CHARCOAL" sub="GRILLED WILD BOAR" len={len(T.board)} hit2={BEAT - 1} color="#c2621f" />
        </MeatCut>
      </Seq>
      <Seq t={T.plate}>
        <MeatCut src="plate" fx={0.45} fy={0.42} z0={1.2} z1={1.28} len={len(T.plate)}>
          <DishLabel no="04" en="SALT & PEPPER" sub="THAT'S ALL IT NEEDS" len={len(T.plate)} hit2={BEAT - 1} color="#c2621f" />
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
      <Seq t={T.end}>
        <EndCard beat={BEAT} len={len(T.end)} />
      </Seq>

      <BeatMeter />
      <Grain opacity={0.07} />
      <Vignette strength={0.28} color="#120c08" />

      {/* 音 */}
      {bgm && (
        <Audio
          src={staticFile('audio/bright-a.mp3')}
          trimBefore={Math.round(BGM_FROM * FPS)}
          volume={(f) => interpolate(f, [0, 10, DURATION - 30, DURATION], [0, 0.85, 0.85, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
        />
      )}
      {sfx(beatF(-1), 'whoosh.wav', 0.45)}
      {sfx(DROP, 'impact.wav', 0.7)}
      {sfx(T.ch1[0], 'whoosh.wav', 0.35)}
      {[0, 1, 2, 3].map((i) => sfx(beatF(6 + i * 2), 'tick.wav', 0.35))}
      {[15, 16, 16.5, 16.75].map((k) => sfx(beatF(k) - 1, 'tick.wav', 0.25))}
      {sfx(T.ch2[0] - 8, 'glitch.wav', 0.45)}
      {sfx(beatF(24), 'whoosh.wav', 0.35)}
      {sfx(beatF(25), 'impact.wav', 0.6)}
      {sfx(beatF(37), 'tick.wav', 0.6)}
      {sfx(T.outro[0], 'whoosh.wav', 0.4)}
      {sfx(beatF(44), 'impact.wav', 0.45)}
    </AbsoluteFill>
  );
};
