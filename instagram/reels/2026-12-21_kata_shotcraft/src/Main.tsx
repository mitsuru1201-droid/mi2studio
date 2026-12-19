// 型4リール「AIドラマの画作り、8つの型だけ覚えて」— video-shotcraft 版
// 使用カード（デモ実装を読んで移植）:
//   opening/text-as-mask        … 冒頭。「8つの型」の字の中を①の映像が流れ、字が指数で膨らんで①へ乗っ取り
//   transition/shot-transitions B（WhipBrakeReal）… 8枚を横一列に並べ、1本の速度曲線で甩って急停止。
//                                 機械式の番号ロール「Nº 01 / 08」と、レールと一緒に動く目盛り＋固定再生ヘッド
//   transition/mosaic-reframe   … 終盤。レールの8枚が位置・幅・高さを個別補間して2×4の一覧に集まる（再生は止めない）
// 確定的レンダリング（Math.random / Date 不使用）。1080×1920 / 30fps / 516f。
import React from 'react';
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender,
  interpolate, staticFile, useCurrentFrame,
} from 'remotion';
import { EASE, bezier, mix, ramp, velocity, SpeedBlur, Grain, Vignette } from './Polish';

export const DUR = 564;
const W = 1080;
const H = 1920;
const ACCENT = '#ffc04d';
const SERIF = '"KSerif", serif';
const SANS = '"KSans", sans-serif';
const MONO = '"KMono", monospace';

// ───────── フォント読み込み（同梱 woff2） ─────────
let fontsPromise: Promise<void> | null = null;
const loadFonts = () => {
  if (!fontsPromise) {
    const faces = [
      new FontFace('KSerif', `url(${staticFile('fonts/serif900.woff2')})`, { weight: '900' }),
      new FontFace('KSans', `url(${staticFile('fonts/sans700.woff2')})`, { weight: '700' }),
      new FontFace('KMono', `url(${staticFile('fonts/mono.woff2')})`, { weight: '100 900' }),
    ];
    fontsPromise = Promise.all(faces.map((f) => f.load())).then((loaded) => { loaded.forEach((f) => document.fonts.add(f)); });
  }
  return fontsPromise;
};
const useFonts = () => {
  const [handle] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => { loadFonts().then(() => continueRender(handle)).catch(() => continueRender(handle)); }, [handle]);
};

// ───────── 型データ ─────────
type T = { nm: string; pr: string; src: string; slow: string; still?: boolean };
const TYPES: T[] = [
  { nm: '逆光', pr: 'backlit, sunset', src: 'media/k1s.mp4', slow: 'media/k1s.mp4' },
  { nm: '横からの窓明かり', pr: 'window light, one side', src: 'media/k2.mp4', slow: 'media/k2s.mp4' },
  { nm: 'ネオンの映り込み', pr: 'neon reflection, wet street', src: 'media/k3.mp4', slow: 'media/k3s.mp4' },
  { nm: '真上からの俯瞰', pr: 'top-down shot', src: 'media/k4.mp4', slow: 'media/k4s.mp4' },
  { nm: '手前ボケののぞき', pr: 'foreground blur', src: 'media/k5.mp4', slow: 'media/k5s.mp4' },
  { nm: '手元のアップ', pr: 'close-up on hands', src: 'media/k6.mp4', slow: 'media/k6s.mp4' },
  { nm: '一点透視', pr: 'one-point perspective', src: 'media/k7.mp4', slow: 'media/k7s.mp4' },
  { nm: '雨の窓越し', pr: 'through rainy window', src: 'media/k8.jpg', slow: 'media/k8.jpg', still: true },
];

// ───────── タイムライン ─────────
const HOOK_END = 86; // ここまで text-as-mask の合成
const WHIP0 = 124; // ①→② の甩り開始
// 1型ごとの長さを揃えない（前半はゆっくり、⑤〜⑦で詰めて加速、⑧で長く止める）
const STEPS = [48, 46, 44, 40, 40, 40, 54]; // ②..⑧ に向かう甩りの後の長さ
const WHIPS = STEPS.reduce<number[]>((a, d, k) => [...a, k === 0 ? WHIP0 : a[k - 1] + STEPS[k - 1]], []);
const whipStart = (i: number) => WHIPS[i - 1]; // i = 1..7（i 枚目へ向かう甩り）
const END0 = WHIPS[6] + STEPS[6]; // 436：一覧グリッドへの組み替え開始
const CTA0 = 488;

// ───────── whip-brake の速度曲線（WhipBrakeReal と同じ作り：起動 smoothstep＋指数減衰を積分） ─────────
// リールの1拍（40f）に収めるため窓を 30f・減衰 τ=4f に詰め、ピッチを広げて峰値 ≥300px/f を確保
const PITCH = 1140; // カードの隙間 60px（黒帯で隠さず、ブレで隠す）
const WIN = 24;
const TAU = 2.5; // 峰値 ≈ 306px/f
const RAMP_IN = 1.5;
const TSTEP = 0.05;
const TABLE = (() => {
  const n = Math.round(WIN / TSTEP);
  const vel = (u: number) => {
    const r = Math.min(1, u / RAMP_IN);
    return Math.exp(-u / TAU) * r * r * (3 - 2 * r);
  };
  const out = new Float64Array(n + 1);
  for (let i = 1; i <= n; i++) out[i] = out[i - 1] + ((vel((i - 1) * TSTEP) + vel(i * TSTEP)) / 2) * TSTEP;
  const total = out[n];
  for (let i = 0; i <= n; i++) out[i] /= total;
  return out;
})();
const progress = (u: number) => {
  if (u <= 0) return 0;
  if (u >= WIN) return 1;
  const x = u / TSTEP;
  const i = Math.floor(x);
  return TABLE[i] + (TABLE[i + 1] - TABLE[i]) * (x - i);
};
const camX = (f: number) => {
  let x = 0;
  for (let i = 1; i <= 7; i++) x += PITCH * progress(f - whipStart(i));
  return x;
};
const indexAt = (f: number) => 1 + camX(f) / PITCH;

// ───────── 1枚のカード（映像＋型名＋プロンプト） ─────────
const CardBody: React.FC<{ i: number; f: number; labels: number; from: number; rate: number; push: number }> = ({ i, f, labels, from, rate, push }) => {
  const t = TYPES[i];
  const s = 1 + 0.06 * push;
  const kb = t.still ? { s: 1.1 + 0.12 * push, x: -30 * push, y: -40 * push } : { s, x: 0, y: 0 };
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#0b0b0d' }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translate(${kb.x.toFixed(2)}px, ${kb.y.toFixed(2)}px) scale(${kb.s.toFixed(4)})` }}>
        {t.still ? (
          <Img src={staticFile(t.src)} style={{ width: W, height: H, objectFit: 'cover' }} />
        ) : (
          <Sequence from={from} layout="none">
            <OffthreadVideo src={staticFile(t.src)} muted playbackRate={rate} style={{ width: W, height: H, objectFit: 'cover' }} />
          </Sequence>
        )}
      </div>
      {/* 雨の窓越し：静止画に光のゆらぎ（窓を伝う雨の明滅） */}
      {t.still && (
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 40% at 40% 35%, rgba(255,200,150,0.22), rgba(0,0,0,0) 70%)', opacity: 0.55 + 0.45 * Math.sin(f / 7) * Math.sin(f / 13 + 1), mixBlendMode: 'screen' }} />
      )}
      {/* 読ませるための上下スクリム */}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 44%, rgba(0,0,0,0.72) 72%, rgba(0,0,0,0.8) 100%)', opacity: labels }} />
      <div style={{ position: 'absolute', left: 0, width: W, top: 820, height: 420, background: 'radial-gradient(ellipse 60% 50% at 50% 55%, rgba(0,0,0,0.55), rgba(0,0,0,0) 75%)', opacity: labels }} />
      <div style={{ position: 'absolute', left: 0, width: W, top: 930, textAlign: 'center', opacity: labels }}>
        <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: t.nm.length > 6 ? 88 : 112, color: '#fff', lineHeight: 1.1, whiteSpace: 'nowrap', textShadow: '0 0 8px rgba(0,0,0,0.8), 0 6px 22px rgba(0,0,0,0.6)' }}>{t.nm}</div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 14, marginTop: 30, padding: '12px 28px', borderRadius: 999, background: 'rgba(10,10,12,0.6)', boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.22)', fontFamily: MONO, fontWeight: 500, fontSize: 34, color: '#fff', whiteSpace: 'nowrap' }}>
          <span style={{ color: ACCENT, fontWeight: 700 }}>prompt:</span>{t.pr}
        </div>
      </div>
    </div>
  );
};

// レール上の各カードの映像の再生タイミング（到着の少し前から、次の甩りの少し後まで）
const cardTiming = (i: number) => (i === 0 ? { from: 0, rate: 0.98, t0: 0 } : { from: whipStart(i) - 8, rate: Math.min(1, 46 / (STEPS[i - 1] + 14)), t0: whipStart(i) - 8 });

// ───────── レール（世界）：カード列＋目盛り ─────────
const Rail: React.FC<{ f: number; firstLabels: number; ruler: number; fade?: number }> = ({ f, firstLabels, ruler }) => {
  const cx = camX(f);
  const v = velocity(camX, f);
  const RK = 0.25; // 目盛りはレールの 1/4 速度（奥行きの視差）
  return (
    <AbsoluteFill style={{ background: '#050506' }}>
      <SpeedBlur vx={-v} amount={0.085} max={64}>
        {TYPES.map((_, i) => {
          const x = i * PITCH - cx;
          if (x <= -W - 40 || x >= W + 40) return null;
          const tm = cardTiming(i);
          const push = Math.min(1, Math.max(0, (f - tm.t0) / 70));
          return (
            <div key={i} style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, transform: `translateX(${x.toFixed(2)}px)` }}>
              <CardBody i={i} f={f} labels={i === 0 ? firstLabels : 1} from={tm.from} rate={tm.rate} push={push} />
            </div>
          );
        })}
      </SpeedBlur>
      {/* 目盛り（レールと一緒に流れる）＋固定の再生ヘッド */}
      <div style={{ position: 'absolute', left: 0, top: 1196, width: W, height: 60, opacity: ruler }}>
        <svg width={W} height={60} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={0} x2={W} y1={8} y2={8} stroke="rgba(255,255,255,0.28)" strokeWidth={1.5} />
          {Array.from({ length: 8 * 5 + 11 }, (_, j) => {
            const k = j - 5;
            const x = 540 + (k * (PITCH / 5) - cx) * RK;
            if (x < -10 || x > W + 10) return null;
            const major = k % 5 === 0 && k >= 0 && k <= 35;
            return <line key={j} x1={x} x2={x} y1={8} y2={major ? 34 : 20} stroke={major ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.32)'} strokeWidth={major ? 2.5 : 1.5} />;
          })}
          <path d="M526 0 L554 0 L540 16 Z" fill={ACCENT} />
          <line x1={540} x2={540} y1={14} y2={46} stroke={ACCENT} strokeWidth={2.5} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

// ───────── 機械式の番号ロール（WhipBrakeReal の Wheel を移植） ─────────
const DIGIT = 150;
const Wheel: React.FC<{ pos: number; speed: number }> = ({ pos, speed }) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const p = ((pos % 10) + 10) % 10;
  const blur = Math.min(14, speed * DIGIT * 0.2);
  return (
    <span style={{
      display: 'inline-block', width: '0.62em', height: '1.1em', overflow: 'hidden', position: 'relative', verticalAlign: 'top',
      WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 16%, #000 84%, transparent 100%)',
      maskImage: 'linear-gradient(180deg, transparent 0%, #000 16%, #000 84%, transparent 100%)',
    }}>
      {blur > 0.3 && (
        <svg width={0} height={0} style={{ position: 'absolute' }}>
          <filter id={`wb${id}`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation={`0 ${blur.toFixed(2)}`} /></filter>
        </svg>
      )}
      <span style={{ position: 'absolute', left: 0, top: '0.05em', display: 'flex', flexDirection: 'column', lineHeight: 1, transform: `translateY(${(-p).toFixed(4)}em)`, filter: blur > 0.3 ? `url(#wb${id})` : undefined }}>
        {['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d, k) => <span key={k} style={{ height: '1em', textAlign: 'center' }}>{d}</span>)}
      </span>
    </span>
  );
};

const Counter: React.FC<{ f: number; o: number }> = ({ f, o }) => {
  const idx = indexAt(f);
  const iv = Math.abs(velocity(indexAt, f));
  return (
    <div style={{ position: 'absolute', left: 64, top: 272, opacity: o, display: 'flex', alignItems: 'flex-start', whiteSpace: 'nowrap', color: '#fff', textShadow: '0 2px 14px rgba(0,0,0,0.5)' }}>
      <span style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 46, color: 'rgba(255,255,255,0.7)', marginRight: 12, marginTop: 40 }}>Nº</span>
      <span style={{ fontFamily: SERIF, fontWeight: 900, fontSize: DIGIT, lineHeight: 1, height: '1.1em' }}>
        <Wheel pos={0} speed={0} />
        <Wheel pos={idx} speed={iv} />
      </span>
      <span style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 46, color: 'rgba(255,255,255,0.7)', marginLeft: 12, marginTop: 98 }}>/ 08</span>
    </div>
  );
};

// ───────── text-as-mask（冒頭） ─────────
const ORIGIN_X = 884; // 「型」の土の縦画（実線部の中心。マスク PNG を収縮して求めた）
const ORIGIN_Y = 975;
const ORIGIN = `${ORIGIN_X}px ${ORIGIN_Y}px`;
const MAX_S = 60;
const TEXT_TOP = 780;
const BREATH0 = 44;
const RUSH0 = 52;
const RUSH1 = 76;
const LAND1 = 80;
const DASH_S0 = 1.32;

const Hook: React.FC<{ f: number; labels: number; ruler: number }> = ({ f, labels, ruler }) => {
  const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
  const intro = ramp(f, 0, 14, EASE.snappy);
  const wipe = 0.35 + 0.65 * ramp(f, 0, 12, EASE.out); // 0フレーム目から字の下半分は見えている
  const introS = 1.04 - 0.04 * intro;
  const breath = ramp(f, BREATH0, RUSH0 - BREATH0, EASE.swift);
  const rush = Math.pow(ramp(f, RUSH0, RUSH1 - RUSH0, EASE.linear), 1.8);
  const s0 = introS * (1 - 0.035 * breath);
  const maskS = s0 * Math.pow(MAX_S / s0, rush);
  const cdx = (540 - ORIGIN_X) * rush;
  const cdy = (960 - ORIGIN_Y) * rush;
  const wrapT = `translate(${cdx.toFixed(2)}px, ${cdy.toFixed(2)}px) scale(${maskS})`;
  const innerT = `scale(${1 / maskS}) translate(${(-cdx).toFixed(2)}px, ${(-cdy).toFixed(2)}px)`;
  const drift = ramp(f, 0, BREATH0, bezier(0.3, 0, 0.7, 1));
  const land = ramp(f, RUSH0, LAND1 - RUSH0, EASE.snappy);
  const dx = (90 - 180 * drift) * (1 - land);
  const dashS = DASH_S0 + (1 - DASH_S0) * land;
  const cover = interpolate(rush, [0.86, 0.95], [0, 1], clamp);
  const rim = 1 - interpolate(rush, [0, 0.25], [0, 1], clamp);
  const line1 = 0.45 + 0.55 * ramp(f, 0, 10, EASE.out);
  const line3 = ramp(f, 6, 14, EASE.out);
  const out = 1 - ramp(f, BREATH0, 10, EASE.exit);
  const maskUrl = `url(${staticFile('mask.png')})`;
  const clipBottom = `inset(0 0 ${((1 - wipe) * (H - TEXT_TOP)).toFixed(1)}px 0)`;
  const maskCss: React.CSSProperties = { WebkitMaskImage: maskUrl, maskImage: maskUrl, WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', WebkitMaskSize: `${W}px ${H}px`, maskSize: `${W}px ${H}px` };

  const dash = (
    <div style={{ position: 'absolute', inset: 0, transform: `translate(${dx.toFixed(2)}px, ${(400 * (1 - land)).toFixed(2)}px) scale(${dashS.toFixed(4)})`, transformOrigin: '50% 50%' }}>
      <Rail f={f} firstLabels={labels} ruler={ruler} />
    </div>
  );
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#e9e6df' }}>
      {/* 磁器白の舞台：主光＋暗角＋粒子 */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 55% at 42% 30%, #fbfaf6 0%, #ece9e2 55%, #d6d2c8 100%)' }} />
      <Vignette strength={0.2} color="#2a2c36" inner={0.5} />
      <Grain opacity={0.05} blend="overlay" />
      {/* 字の影（窓が舞台に彫り込まれたように） */}
      <div style={{ position: 'absolute', left: 0, top: 12, width: W, height: H, background: '#0c1a3a', ...maskCss, opacity: 0.12 * rim * intro, filter: 'blur(20px)', transform: wrapT, transformOrigin: ORIGIN, clipPath: clipBottom }} />
      {/* マスク層：wrapper が拡大、inner が 1/S で逆補正 */}
      <div style={{ position: 'absolute', inset: 0, transform: wrapT, transformOrigin: ORIGIN, clipPath: clipBottom, ...maskCss }}>
        <div style={{ position: 'absolute', inset: 0, transform: innerT, transformOrigin: ORIGIN }}>{dash}</div>
      </div>
      {cover > 0 && <div style={{ position: 'absolute', inset: 0, opacity: cover }}>{dash}</div>}
      {/* 上下の行 */}
      <div style={{ position: 'absolute', top: 610, width: W, textAlign: 'center', fontFamily: SERIF, fontWeight: 900, fontSize: 84, color: '#15161a', opacity: line1 * out, letterSpacing: `${((1 - line1) * 0.2).toFixed(3)}em`, whiteSpace: 'nowrap' }}>AIドラマの画作り、</div>
      <div style={{ position: 'absolute', top: 1066, width: W, textAlign: 'center', fontFamily: SERIF, fontWeight: 900, fontSize: 84, color: '#15161a', opacity: line3 * out, transform: `translateY(${((1 - line3) * 18).toFixed(2)}px)`, whiteSpace: 'nowrap' }}>だけ覚えて</div>
    </AbsoluteFill>
  );
};

// ───────── mosaic-reframe（終盤の一覧） ─────────
const GAP = 24;
const TW = (W - 3 * GAP) / 2;
const TH = (H - 5 * GAP) / 4;
const slot = (i: number) => ({ x: GAP + (i % 2) * (TW + GAP), y: GAP + Math.floor(i / 2) * (TH + GAP), w: TW, h: TH });
const MOVE = bezier(0.75, 0, 0.15, 1);
const delayOf = (i: number) => (i === 7 ? 0 : 2 + (6 - i) * 1.0); // すぐ左にいる⑦から順に入る // 画面上の⑧が先に縮み、左外の7枚が発牌のように続く

const Mosaic: React.FC<{ f: number }> = ({ f }) => {
  const cx0 = camX(END0);
  const dim = ramp(f, CTA0, 14, EASE.out);
  return (
    <AbsoluteFill style={{ background: '#050506' }}>
      {TYPES.map((t, i) => {
        const p = MOVE(Math.min(1, Math.max(0, (f - END0 - delayOf(i)) / 26)));
        const pw = MOVE(Math.min(1, Math.max(0, (f - END0 - delayOf(i) - 2) / 26))); // 幅高さは 2f 遅れて収束
        const s = slot(i);
        const x0 = i === 7 ? 0 : -W - 40 - (6 - i) * 110; // レールを画面のすぐ左に詰めた位置から
        const x = mix(x0, s.x, p);
        const y = mix(0, s.y, p);
        const w = mix(W, s.w, pw);
        const h = mix(H, s.h, pw);
        const lift = 1 + 0.035 * Math.sin(Math.PI * p);
        const lab = ramp(f, END0 + delayOf(i) + 22, 10, EASE.out);
        const big = 1 - ramp(f, END0, 8, EASE.out);
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', borderRadius: 18 * pw, transform: `scale(${lift.toFixed(4)})`, boxShadow: `0 ${(30 * Math.sin(Math.PI * p)).toFixed(1)}px ${(60 * Math.sin(Math.PI * p) + 10).toFixed(1)}px rgba(0,0,0,0.55)`, zIndex: i === 7 ? 1 : 2 }}>
            <div style={{ position: 'absolute', left: (w - W * Math.max(w / W, h / H)) / 2, top: (h - H * Math.max(w / W, h / H)) / 2, width: W, height: H, transform: `scale(${Math.max(w / W, h / H).toFixed(5)})`, transformOrigin: '0 0' }}>
              {t.still ? (
                <CardBody i={i} f={f} labels={big} from={0} rate={1} push={Math.min(1, (f - cardTiming(7).t0) / 70)} />
              ) : (
                <Sequence from={END0 - 4} layout="none">
                  <OffthreadVideo src={staticFile(t.slow)} muted style={{ width: W, height: H, objectFit: 'cover' }} />
                </Sequence>
              )}
            </div>
            <div style={{ position: 'absolute', left: 18, bottom: 16, opacity: lab, display: 'flex', alignItems: 'baseline', gap: 10, fontFamily: SANS, fontWeight: 700, fontSize: 34, color: '#fff', textShadow: '0 0 6px rgba(0,0,0,0.9), 0 2px 10px rgba(0,0,0,0.7)', whiteSpace: 'nowrap' }}>
              <span style={{ fontFamily: MONO, fontWeight: 700, color: ACCENT, fontSize: 30 }}>{String(i + 1).padStart(2, '0')}</span>{t.nm}
            </div>
          </div>
        );
      })}
      {/* CTA */}
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(6,6,8,0.66)', opacity: dim, zIndex: 10 }} />
      <Cta f={f} />
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ f: number }> = ({ f }) => {
  const k = ramp(f, CTA0 + 2, 14, EASE.snappy);
  const l1 = ramp(f, CTA0 + 10, 14, EASE.out);
  const l2 = ramp(f, CTA0 + 16, 14, EASE.out);
  if (f < CTA0) return null;
  const shadow = '0 0 8px rgba(0,0,0,0.8), 0 6px 24px rgba(0,0,0,0.6)';
  return (
    <div style={{ position: 'absolute', left: 0, width: W, top: 640, textAlign: 'center', color: '#fff', whiteSpace: 'nowrap', zIndex: 11 }}>
      <div style={{ display: 'inline-block', fontFamily: SERIF, fontWeight: 900, fontSize: 250, lineHeight: 1.05, color: ACCENT, opacity: k, transform: `scale(${mix(1.35, 1, k).toFixed(4)})`, textShadow: shadow }}>「型」</div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 70, marginTop: 18, opacity: l1, transform: `translateY(${((1 - l1) * 22).toFixed(2)}px)`, textShadow: shadow }}>とコメントで</div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 62, marginTop: 26, lineHeight: 1.35, opacity: l2, transform: `translateY(${((1 - l2) * 22).toFixed(2)}px)`, textShadow: shadow }}>8つの型の一覧表を<br />送ります</div>
    </div>
  );
};

// ───────── 音 ─────────
const Sfx: React.FC = () => (
  <>
    <Sequence from={0}><Audio src={staticFile('sfx/chime.mp3')} volume={0.35} /></Sequence>
    <Sequence from={RUSH1 - 35}><Audio src={staticFile('sfx/riser.wav')} volume={0.5} /></Sequence>
    <Sequence from={RUSH1 - 2}><Audio src={staticFile('sfx/boom.wav')} volume={0.9} /></Sequence>
    {Array.from({ length: 7 }, (_, k) => (
      <React.Fragment key={k}>
        <Sequence from={whipStart(k + 1) - 1}><Audio src={staticFile(k % 2 ? 'sfx/whoosh2.wav' : 'sfx/whoosh.wav')} volume={k % 2 ? 0.62 : 0.75} /></Sequence>
        <Sequence from={whipStart(k + 1) + 8}><Audio src={staticFile('sfx/click.mp3')} volume={k % 2 ? 0.45 : 0.55} /></Sequence>
      </React.Fragment>
    ))}
    <Sequence from={END0}><Audio src={staticFile('sfx/whoosh.wav')} volume={0.5} /></Sequence>
    <Sequence from={END0 + 30}><Audio src={staticFile('sfx/pop.mp3')} volume={0.6} /></Sequence>
    <Sequence from={CTA0 + 2}><Audio src={staticFile('sfx/chime.mp3')} volume={0.6} /></Sequence>
  </>
);

export const Main: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const hud = f < END0 ? ramp(f, 82, 12, EASE.out) * (1 - ramp(f, END0 - 2, 8, EASE.out)) : 0;
  const firstLabels = ramp(f, 80, 12, EASE.out);
  return (
    <AbsoluteFill style={{ background: '#050506' }}>
      {f < HOOK_END ? <Hook f={f} labels={firstLabels} ruler={hud} /> : f < END0 ? <Rail f={f} firstLabels={firstLabels} ruler={hud} /> : <Mosaic f={f} />}
      {f >= HOOK_END - 6 && f < END0 && <Counter f={f} o={hud} />}
      {f >= HOOK_END - 6 && f < END0 && (
        <div style={{ position: 'absolute', right: 200, top: 336, opacity: hud, fontFamily: SANS, fontWeight: 700, fontSize: 32, letterSpacing: '0.12em', color: 'rgba(255,255,255,0.85)', textShadow: '0 2px 12px rgba(0,0,0,0.6)' }}>AIドラマの画作り</div>
      )}
      {f >= HOOK_END && <Vignette strength={0.3} color="#000000" inner={0.55} />}
      {f >= HOOK_END && <Grain opacity={0.06} blend="soft-light" />}
      <Sfx />
    </AbsoluteFill>
  );
};
