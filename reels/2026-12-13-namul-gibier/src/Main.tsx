// 12/13 Koko & Shige のナムル × Unpapa の猪ジビエ｜思い出リール v4：エレガント
// BGM：House Vibez（Mixkit, 122BPM）60.0秒から。63.04秒のキック開始＝91f がドロップ。以降 14.754f ごと
// テイスト：Cormorant Garamond（セリフ体・イタリック）＋金の細い線。動きは、ぼけから合う・ゆっくり溶ける。
// 拍に合わせるのは文字が「現れる瞬間」。画面全体の衝撃は HUGE!!（大鍋）の1か所だけ残す
import React from 'react';
import {AbsoluteFill, Audio, Freeze, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {EASE, Grain, Vignette, ramp} from './lib/Polish';
import {FlashCut} from './lib/FlashCut';
import {EndCard} from './EndCard';
import {CREAM, Card, Clip, Dissolve, DishLabel, FPS, GOLD, GRADE, H, INK, LATIN, Photo, SERIF, ScanBracket, Shade, W, hash, shake, useFonts} from './Kit';

// ── 書き換えやすい文字 ─────────────────────────────
const DATE = '12.13';
const NAMUL_BY = 'Koko & Shige';
const GIBIER_BY = 'Unpapa';
const NAMUL_DISHES = [
  {src: 'kimchi', en: 'Kimchi', sub: 'SPICY & SOUR', fx: 0.5, fy: 0.5},
  {src: 'carrot', en: 'Carrot', sub: 'FINELY SHREDDED', fx: 0.5, fy: 0.47},
  {src: 'radish', en: 'Red Turnip', sub: 'LIGHTLY PICKLED', fx: 0.45, fy: 0.5},
  {src: 'noodle', en: 'Glass Noodle', sub: 'WITH CILANTRO', fx: 0.5, fy: 0.55},
];

// ── 拍 ───────────────────────────────────────────
const DROP = 91;
const BEAT = 14.754;
const beatF = (k: number) => DROP + k * BEAT;
const beat = (k: number) => Math.round(beatF(k));
export const DURATION = beat(58); // エンドカード込み 約30秒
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
  outro: [beat(40), beat(46) + 16],
  end: [beat(46), DURATION],
} as const;
const lb = (t: readonly [number, number], k: number) => beatF(k) - t[0];
const FREEZE_AT = beat(37) - beat(35);
const XF = 10; // 溶ける切り替えの半分の長さ

const Seq: React.FC<{t: readonly [number, number]; children: React.ReactNode}> = ({t, children}) => (
  <Sequence from={t[0]} durationInFrames={t[1] - t[0]}>
    {children}
  </Sequence>
);

// 1文字ずつ、ぼけから合って浮かぶ（拍の少し前から動き出し、拍で読める）
const Reveal: React.FC<{text: string; at: number; size: number; y: number; italic?: boolean; color?: string; spacing?: number; weight?: number; stagger?: number; x?: number; align?: 'center' | 'left'}> = ({
  text,
  at,
  size,
  y,
  italic = true,
  color = CREAM,
  spacing = 0,
  weight = 500,
  stagger = 1.2,
  x = 0,
  align = 'center',
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: x, width: align === 'center' ? W : undefined, top: y, display: 'flex', justifyContent: align === 'center' ? 'center' : 'flex-start', letterSpacing: spacing}}>
      {Array.from(text).map((c, i) => {
        const p = ramp(f, at - 4 + i * stagger, 16, EASE.out);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              fontFamily: SERIF,
              fontStyle: italic ? 'italic' : 'normal',
              fontWeight: weight,
              fontSize: size,
              lineHeight: 1.05,
              color,
              opacity: p,
              filter: `blur(${(1 - p) * 10}px)`,
              transform: `translateY(${(1 - p) * size * 0.12}px)`,
              textShadow: '0 6px 30px rgba(0,0,0,0.5)',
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

// 中央から伸びる金の線＋小さなひし形
const Rule: React.FC<{at: number; y: number; w?: number}> = ({at, y, w = 520}) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, 22, EASE.smooth);
  const d = ramp(f, at + 8, 12, EASE.out);
  return (
    <>
      <div style={{position: 'absolute', left: 540 - (w / 2) * p, top: y, width: w * p, height: 1.5, background: `linear-gradient(90deg, transparent, ${GOLD} 20%, ${GOLD} 80%, transparent)`}} />
      <div style={{position: 'absolute', left: 540 - 7, top: y - 6, width: 14, height: 14, background: INK, border: `1.5px solid ${GOLD}`, transform: `rotate(45deg) scale(${d})`}} />
    </>
  );
};

// 小さく字間の広い大文字（セリフ体）。字間が詰まりながら現れる
const Caps: React.FC<{text: string; at: number; y: number; size?: number; color?: string; spacing?: number}> = ({text, at, y, size = 36, color = GOLD, spacing = 14}) => {
  const f = useCurrentFrame();
  const p = ramp(f, at - 2, 20, EASE.out);
  return (
    <div style={{position: 'absolute', left: 0, width: W, top: y, textAlign: 'center', fontFamily: SERIF, fontWeight: 600, fontSize: size, color, opacity: p, letterSpacing: interpolate(p, [0, 1], [spacing * 2.2, spacing]), filter: `blur(${(1 - p) * 6}px)`}}>
      {text}
    </div>
  );
};

const Line: React.FC<{at: number; x: number; y: number; w: number}> = ({at, x, y, w}) => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: x, top: y, width: w * ramp(f, at, 20, EASE.smooth), height: 1.5, background: GOLD}} />;
};

// ───────── 0–91f：opening/text-as-mask（セリフ体の「12.13」、縁に金の細線） ─────────
const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const fontSize = 560;
  const textX = 70;
  const textW = 940;
  const cy = 930;
  const O = {x: 175, y: 960};
  const wipe = ramp(f, 2, 30, EASE.smooth);
  const inB = beatF(-1);
  const breathe = interpolate(f, [0, inB], [1.04, 1], {extrapolateRight: 'clamp', easing: EASE.out});
  const inhale = interpolate(ramp(f, inB, 6, EASE.swift), [0, 1], [1, 0.975]);
  const ex0 = inB + 6;
  const t = Math.min(1, Math.max(0, (f - ex0) / (DROP - ex0)));
  const tp = Math.pow(t, 2);
  const S = f < ex0 ? breathe * inhale : 0.975 * Math.pow(60 / 0.975, tp);
  const dx = (540 - O.x) * t;
  const dy = (960 - O.y) * t;
  const zoom = interpolate(f, [0, 91], [1.3, 1.1], {easing: EASE.smooth});
  const fx = interpolate(f, [0, 80], [0.35, 0.5], {extrapolateRight: 'clamp', easing: EASE.smooth});
  const takeover = interpolate(tp, [0.6, 0.95], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const tf = `translate(${dx} ${dy}) translate(${O.x} ${O.y}) scale(${S}) translate(${-O.x} ${-O.y})`;
  const w = 1440 * zoom;
  const h = 1920 * zoom;
  const left = Math.min(0, Math.max(W - w, 540 - fx * w));
  const top = Math.min(0, Math.max(H - h, 960 - 0.5 * h));
  const outT = 1 - ramp(f, inB, 8, EASE.linear);
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 48%, #2b1d13, ${INK} 72%)`}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <linearGradient id="fade" x1="0" y1="0" x2="1" y2="0">
            <stop offset={Math.max(0, wipe * 1.3 - 0.3)} stopColor="white" />
            <stop offset={Math.min(1, wipe * 1.3)} stopColor="black" />
          </linearGradient>
          <mask id="word" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
            <rect x={0} y={0} width={W} height={H} fill="black" />
            <g transform={tf}>
              <text x={textX} y={cy} textLength={textW} lengthAdjust="spacingAndGlyphs" dominantBaseline="central" fontFamily="Cormorant Garamond" fontWeight={600} fontSize={fontSize} fill={t > 0 ? 'white' : 'url(#fade)'}>
                {DATE}
              </text>
            </g>
          </mask>
        </defs>
        <g mask="url(#word)">
          <image href={staticFile('photos/table.jpg')} x={left} y={top} width={w} height={h} preserveAspectRatio="none" style={{filter: GRADE}} />
        </g>
        <g transform={tf} opacity={(1 - t) * ramp(f, 10, 20, EASE.out)}>
          <text x={textX} y={cy} textLength={textW} lengthAdjust="spacingAndGlyphs" dominantBaseline="central" fontFamily="Cormorant Garamond" fontWeight={600} fontSize={fontSize} fill="none" stroke={GOLD} strokeWidth={1.5}>
            {DATE}
          </text>
        </g>
      </svg>
      <AbsoluteFill style={{opacity: takeover}}>
        <Img src={staticFile('photos/table.jpg')} style={{position: 'absolute', left, top, width: w, height: h, filter: GRADE}} />
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: outT}}>
        <Caps text="SUNDAY · 2026" at={beatF(-4)} y={560} size={38} />
        <Reveal text="A winter feast in the countryside" at={beatF(-2)} size={56} y={1300} color="rgba(251,243,230,0.92)" stagger={0.5} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ───────── ドロップ：Namul（0拍）& （1拍）Gibier（2拍）名前（3拍） ─────────
const Title: React.FC = () => {
  const f = useCurrentFrame();
  const t = T.title;
  const zoom = interpolate(f, [0, 59], [1.1, 1.16]);
  return (
    <AbsoluteFill>
      <Photo src="table" zoom={zoom} filter={`${GRADE} blur(${interpolate(f, [0, 20], [0, 3], {extrapolateRight: 'clamp'})}px)`} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(23,17,12,0.45), rgba(23,17,12,0.8) 80%)'}} />
      <Reveal text="Namul" at={0} size={250} y={560} />
      <Reveal text="&" at={lb(t, 1)} size={150} y={820} color={GOLD} />
      <Reveal text="Gibier" at={lb(t, 2)} size={250} y={960} />
      <Rule at={lb(t, 3) - 4} y={1260} />
      <Caps text={`${NAMUL_BY.toUpperCase()}  ×  ${GIBIER_BY.toUpperCase()}`} at={lb(t, 3)} y={1300} size={40} color={CREAM} spacing={10} />
    </AbsoluteFill>
  );
};

// ───────── 章扉 ─────────
const Chapter: React.FC<{no: string; word: string; by: string; bg: string; fx?: number; fy?: number}> = ({no, word, by, bg, fx = 0.5, fy = 0.5}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: INK}}>
      <Photo src={bg} fx={fx} fy={fy} zoom={interpolate(f, [0, 30], [1.22, 1.28])} filter={`${GRADE} brightness(0.4) blur(5px)`} />
      <Caps text={`CHAPTER  ${no}`} at={0} y={690} size={36} />
      <Reveal text={word} at={BEAT} size={230} y={760} />
      <Rule at={BEAT + 2} y={1035} w={360} />
      <Reveal text={`by ${by}`} at={BEAT * 1.5} size={70} y={1070} color={GOLD} stagger={0.8} />
    </AbsoluteFill>
  );
};

// ───────── 料理のカット：ゆっくり寄りつつ、金の括弧が静かに囲む ─────────
const DishCut: React.FC<{src: string; en: string; sub?: string; no: string; fx: number; fy: number; len: number; box?: [number, number, number, number]}> = ({src, en, sub, no, fx, fy, len, box = [150, 500, 780, 780]}) => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, len], [1.16, 1.26], {easing: EASE.smooth});
  return (
    <AbsoluteFill style={{background: INK}}>
      <Photo src={src} fx={fx} fy={fy} zoom={zoom} />
      <Shade from={52} strength={0.78} />
      <ScanBracket x={box[0]} y={box[1]} w={box[2]} h={box[3]} len={len} passes={1} />
      <DishLabel no={no} en={en} sub={sub} len={len} hit2={BEAT} />
    </AbsoluteFill>
  );
};

// ───────── 4皿のカード：半拍に1枚ずつ、ふわりと置かれる ─────────
const Deck: React.FC = () => {
  const f = useCurrentFrame();
  const t = T.deck;
  const cw = 420;
  const slots = [
    {x: 95, y: 520, r: -2},
    {x: 565, y: 500, r: 1.5},
    {x: 95, y: 1040, r: 1.2},
    {x: 565, y: 1020, r: -1.5},
  ];
  const lands = [14.5, 15, 15.5, 16].map((k) => lb(t, k));
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, #2e2016 0%, ${INK} 75%)`}}>
      <Grain opacity={0.08} />
      {NAMUL_DISHES.map((d, i) => {
        const p = ramp(f, lands[i] - 10, 18, EASE.out);
        const s = slots[i];
        return (
          <div key={d.src} style={{position: 'absolute', left: s.x, top: s.y - (1 - p) * 70, opacity: p, filter: `blur(${(1 - p) * 8}px)`, transform: `rotate(${s.r + (1 - p) * 4}deg) scale(${1.04 - 0.04 * p})`}}>
            <Card src={d.src} w={cw} fx={d.fx} fy={d.fy} />
          </div>
        );
      })}
      <Caps text="FOUR SIDE DISHES" at={lb(t, 16.5)} y={300} size={34} />
      <Reveal text={`${NAMUL_BY}'s Namul`} at={lb(t, 17)} size={96} y={350} stagger={0.7} />
      <Vignette strength={0.35} color="#120c08" />
    </AbsoluteFill>
  );
};

// ───────── ジビエの写真カット ─────────
const MeatCut: React.FC<{src: string; fx: number; fy: number; z0: number; z1: number; len: number; children?: React.ReactNode}> = ({src, fx, fy, z0, z1, len, children}) => {
  const f = useCurrentFrame();
  const zoom = interpolate(f, [0, len], [z0, z1], {easing: EASE.smooth});
  return (
    <AbsoluteFill style={{background: INK}}>
      <Photo src={src} fx={fx} fy={fy} zoom={zoom} />
      <Shade from={50} strength={0.78} />
      {children}
    </AbsoluteFill>
  );
};

const NameTag: React.FC<{name: string; role: string}> = ({name, role}) => (
  <>
    <Reveal text={name} at={2} size={200} y={1340} x={80} align="left" />
    <Line at={BEAT - 4} x={84} y={1580} w={420} />
    <Reveal text={role} at={BEAT} size={36} y={1605} x={84} align="left" italic={false} weight={600} spacing={10} color={GOLD} stagger={0.4} />
  </>
);

// 大鍋（パエリア鍋）：camera/crash-zoom-punch。ここだけは元気に。HUGE!! は 25拍目のキック
const PanPunch: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  const H1 = Math.round(BEAT);
  const pre = ramp(f, 0, H1 - 4, EASE.swift);
  const hit = ramp(f, H1 - 4, 4, EASE.snappy);
  const zoom = 1.05 - 0.06 * pre * (1 - hit) + 0.36 * hit + 0.03 * Math.max(0, (f - H1) / len);
  const s = shake(f, H1, 18);
  const word = ramp(f, H1 - 2, 8, EASE.overshoot);
  return (
    <AbsoluteFill style={{background: INK, transform: `translate(${s.x}px, ${s.y}px) rotate(${s.r}deg)`}}>
      <Photo src="pan" fx={0.58} fy={0.55} zoom={zoom} />
      <Shade from={55} strength={0.6} />
      <Shade from={70} strength={0.55} top />
      <div style={{position: 'absolute', left: 0, width: W, top: 150, textAlign: 'center', opacity: Math.min(1, word * 1.5), transform: `scale(${1.5 - 0.5 * word}) rotate(${-5 + (1 - word) * -8}deg)`}}>
        <span style={{fontFamily: LATIN, fontSize: 260, color: CREAM, WebkitTextStroke: `5px ${GOLD}`, paintOrder: 'stroke', letterSpacing: 6, textShadow: '0 14px 40px rgba(0,0,0,0.5)'}}>HUGE!!</span>
      </div>
      <Reveal text="The paella pan" at={H1 + BEAT / 2} size={84} y={1530} stagger={0.6} />
      {f >= H1 && f < H1 + 10 && (
        <Sequence from={H1} layout="none">
          <FlashCut duration={10} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

// ───────── パーティ ─────────
const Party1: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: INK}}>
      <Clip src="party1" from={0.3} rate={1} zoom={1.08 + 0.04 * (f / len)} volume={0.45} />
      <Shade from={55} strength={0.7} />
      <Reveal text="Let's eat" at={4} size={170} y={1380} />
      <Caps text="TOGETHER" at={BEAT + 2} y={1580} size={36} spacing={18} />
    </AbsoluteFill>
  );
};

// rhythm/speed-ramp-freeze：37拍目で静かに止め、Cheers! が浮かぶ。止まった絵はゆっくりセピアへ
const Party2: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  const frozen = f >= FREEZE_AT;
  const lf = f - FREEZE_AT;
  const flash = frozen && lf < 6 ? 1 - lf / 6 : 0;
  const push = frozen ? 1 + 0.03 * ramp(lf, 0, len - FREEZE_AT, EASE.smooth) : 1;
  const sepia = frozen ? ramp(lf, 0, 30, EASE.smooth) : 0;
  const frameIn = ramp(lf, 0, 20, EASE.smooth);
  const video = (
    <AbsoluteFill style={{transform: `scale(${push})`, filter: `sepia(${0.45 * sepia}) brightness(${1 - 0.08 * sepia})`}}>
      <Clip src="party2" from={7.7} zoom={1.04} volume={frozen ? 0 : 0.45} />
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{background: INK}}>
      {frozen ? <Freeze frame={FREEZE_AT}>{video}</Freeze> : video}
      <Shade from={45} strength={0.7} />
      {frozen && (
        <>
          <div style={{position: 'absolute', left: 60, top: 220, width: W - 120, height: H - 440, border: `1.5px solid ${GOLD}`, opacity: frameIn, transform: `scale(${1.03 - 0.03 * frameIn})`}} />
          <Reveal text="Cheers!" at={FREEZE_AT + 2} size={220} y={1220} />
          <Caps text={`2026 · ${DATE}`} at={FREEZE_AT + BEAT} y={1480} size={40} spacing={18} />
        </>
      )}
      {flash > 0 && <AbsoluteFill style={{background: '#fff6e6', opacity: flash * 0.45}} />}
    </AbsoluteFill>
  );
};

// ───────── 終わり：カードが寄り添い、Thank you for the feast ─────────
const OUTRO_CARDS = [
  {src: 'kimchi', x: 60, y: 250, r: -5, w: 320},
  {src: 'board', x: 700, y: 230, r: 4, w: 320, fx: 0.35, fy: 0.4},
  {src: 'carrot', x: 390, y: 180, r: 1, w: 300},
  {src: 'karaage', x: 50, y: 1340, r: 4, w: 320},
  {src: 'plate', x: 710, y: 1360, r: -4, w: 310, fx: 0.45, fy: 0.4},
  {src: 'noodle', x: 395, y: 1440, r: -1, w: 290},
];
const Outro: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  const t = T.outro;
  const push = 0.04 * ramp(f, 0, len, EASE.smooth);
  return (
    <AbsoluteFill style={{background: INK}}>
      <Photo src="table" zoom={1.25} filter={`${GRADE} brightness(0.42) blur(${ramp(f, 0, 30, EASE.out) * 16}px)`} />
      <AbsoluteFill style={{transform: `scale(${1 + push})`}}>
        {OUTRO_CARDS.map((c, i) => {
          const p = ramp(f, lb(t, 40 + i * 0.5) - 8, 18, EASE.out);
          return (
            <div key={c.src} style={{position: 'absolute', left: c.x, top: c.y - (1 - p) * 50, opacity: p * 0.92, filter: `blur(${(1 - p) * 10}px)`, transform: `rotate(${c.r}deg)`}}>
              <Card src={c.src} w={c.w} fx={c.fx ?? 0.5} fy={c.fy ?? 0.5} />
            </div>
          );
        })}
        <Reveal text="Thank you" at={lb(t, 42)} size={150} y={760} />
        <Reveal text="for the feast" at={lb(t, 43)} size={100} y={930} color={GOLD} stagger={0.8} />
        {Array.from({length: 16}, (_, i) => {
          const px = hash(i * 3.3) * W;
          const py = H - ((f * (0.5 + hash(i) * 1.0) + hash(i * 9) * H) % H);
          const r = 1.8 + hash(i * 5) * 1.6;
          return <div key={i} style={{position: 'absolute', left: px, top: py, width: r * 2, height: r * 2, borderRadius: r, background: '#f3dcb0', boxShadow: '0 0 8px rgba(240,200,140,0.8)', opacity: (0.3 + 0.3 * Math.sin(f / 8 + i)) * ramp(f, lb(t, 42), 20, EASE.linear)}} />;
        })}
      </AbsoluteFill>
    </AbsoluteFill>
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
  const ch2 = <Chapter no="II" word="Gibier" by={GIBIER_BY} bg="grill" fx={0.62} fy={0.45} />;
  return (
    <AbsoluteFill style={{background: INK}}>
      <Sequence from={0} durationInFrames={DROP}>
        <Intro />
      </Sequence>
      <Seq t={T.title}>
        <Title />
      </Seq>
      <Seq t={T.ch1}>
        <Chapter no="I" word="Namul" by={NAMUL_BY} bg="kimchi" />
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
      {/* 章の切り替え：ぼかして溶かし、暖かい光が横切る */}
      <Sequence from={T.ch2[0] - XF} durationInFrames={2 * XF}>
        <Dissolve
          dur={2 * XF}
          a={
            <Freeze frame={len(T.deck) - XF - 1}>
              <Deck />
            </Freeze>
          }
          b={<Freeze frame={0}>{ch2}</Freeze>}
        />
      </Sequence>
      <Sequence from={T.ch2[0] + XF} durationInFrames={len(T.ch2) - XF}>
        <Sequence from={-XF} layout="none">
          {ch2}
        </Sequence>
      </Sequence>
      <Seq t={T.grill}>
        <MeatCut src="grill" fx={0.62} fy={0.42} z0={1.12} z1={1.2} len={len(T.grill)}>
          <NameTag name={GIBIER_BY} role="CHEF · WILD BOAR" />
        </MeatCut>
      </Seq>
      <Seq t={T.raw}>
        <MeatCut src="raw" fx={0.32} fy={0.6} z0={1.26} z1={1.36} len={len(T.raw)}>
          <ScanBracket x={110} y={640} w={640} h={620} len={len(T.raw)} passes={1} />
          <DishLabel no="01" en="Wild Boar" sub="PREPARED BY HAND" len={len(T.raw)} hit2={BEAT} />
        </MeatCut>
      </Seq>
      <Seq t={T.pan}>
        <PanPunch len={len(T.pan)} />
      </Seq>
      <Seq t={T.cutting}>
        <MeatCut src="cutting" fx={0.55} fy={0.55} z0={1.18} z1={1.28} len={len(T.cutting)}>
          <DishLabel no="02" en="Carving" sub="FRESH OFF THE GRILL" len={len(T.cutting)} hit2={BEAT} />
        </MeatCut>
      </Seq>
      <Seq t={T.board}>
        <MeatCut src="board" fx={0.32} fy={0.42} z0={1.35} z1={1.5} len={len(T.board)}>
          <ScanBracket x={120} y={460} w={760} h={720} len={len(T.board)} passes={1} color="255,200,140" />
          <DishLabel no="03" en="Charcoal-grilled" sub="WILD BOAR" len={len(T.board)} hit2={BEAT} />
        </MeatCut>
      </Seq>
      <Seq t={T.plate}>
        <MeatCut src="plate" fx={0.45} fy={0.42} z0={1.18} z1={1.28} len={len(T.plate)}>
          <DishLabel no="04" en="Salt & Pepper" sub="SIMPLY PERFECT" len={len(T.plate)} hit2={BEAT} />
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

      <Grain opacity={0.06} />
      <Vignette strength={0.3} color="#120c08" />

      {bgm && (
        <Audio
          src={staticFile('audio/house-vibez.mp3')}
          trimBefore={Math.round(BGM_FROM * FPS)}
          volume={(f) => interpolate(f, [0, 10, DURATION - 45, DURATION], [0, 0.8, 0.8, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
        />
      )}
      {sfx(beatF(-1), 'whoosh.wav', 0.3)}
      {sfx(DROP, 'impact.wav', 0.35)}
      {sfx(T.ch2[0] - XF, 'whoosh.wav', 0.25)}
      {sfx(beatF(24), 'whoosh.wav', 0.35)}
      {sfx(beatF(25), 'impact.wav', 0.6)}
      {sfx(beatF(37), 'tick.wav', 0.35)}
      {sfx(beatF(46), 'whoosh.wav', 0.2)}
    </AbsoluteFill>
  );
};
