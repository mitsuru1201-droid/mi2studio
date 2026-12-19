// 型1「分割画面で比べる」リール（顔固定／色合わせ）— video-shotcraft 版 v2
// 使用カード（デモ実装を読んで移植）:
//   rhythm/quad-split-parallel-scenes … 冒頭と締め。各マスの小さな事件を 3f 以上ずらす（同時に動かさない）
//   interaction/glass-pill-dictation-typing … 指示文。定幅のガラス帯が 1.25→1 で落ち、打字に合わせて中の光が引く（暗場版）
//   data/before-after-slider-scrub … 比較。8%→76% に甩り（12f）、70% に戻し、止め、ゆっくり 40% まで掃く（速度比 ≥5:1）、最後は ≥40f 静止
// 確定的レンダリング。1080×1920 / 30fps。
import React from 'react';
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame,
} from 'remotion';
import { EASE, Grain, SpeedBlur, Vignette, mix, ramp, velocity } from './Polish';

const W = 1080;
const H = 1920;
const SERIF = '"KSerif", serif';
const SANS = '"KSans", sans-serif';
const MONO = '"KMono", monospace';

// ───────── フォント ─────────
let fontsPromise: Promise<void> | null = null;
const loadFonts = () => {
  if (!fontsPromise) {
    const faces = [
      new FontFace('KSerif', `url(${staticFile('fonts/serif900.woff2')})`, { weight: '900' }),
      new FontFace('KSans', `url(${staticFile('fonts/sans700.woff2')})`, { weight: '700' }),
      new FontFace('KMono', `url(${staticFile('fonts/mono.woff2')})`, { weight: '100 900' }),
    ];
    fontsPromise = Promise.all(faces.map((f) => f.load())).then((l) => { l.forEach((f) => document.fonts.add(f)); });
  }
  return fontsPromise;
};
const useFonts = () => {
  const [h] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => { loadFonts().then(() => continueRender(h)).catch(() => continueRender(h)); }, [h]);
};

// ───────── 設定 ─────────
export type Media = { src: string; video?: boolean };
export type Cut = { before: Media; after: Media; afterLabel: string; check: string; len: number; move: 'full' | 'quick' | 'hold' };
export type Swatch = { label: string; before: string[]; after: string[] };
export type Config = {
  accent: string;
  title: string[];
  layout: 'quad' | 'six'; // six = 2×3（5本＋平均色のマス）
  hook: Media[]; // 冒頭の分割
  end: Media[]; // 締めの分割
  tags: string[];
  swatch?: Swatch;
  pillLead: string;
  pillText: string;
  pillTail: string;
  beforeLabel: string;
  cuts: Cut[];
  endLabel: string;
  keyword: string;
  ctaLine: string;
};

// タイムライン
const HOOK = 84;
const PILL0 = HOOK;
const TYPE0 = 8;
const CPF = 2;
const cmp0 = (c: Config) => PILL0 + TYPE0 + c.pillText.length * CPF + 2 + 10 + 36; // 一言は 36f（1.2秒）残す
const END_HOLD = 52; // 締めの一言を 1.2 秒以上見せてから CTA
const CTA_HOLD = 72;
export const durationOf = (c: Config) => cmp0(c) + c.cuts.reduce((a, b) => a + b.len, 0) + END_HOLD + CTA_HOLD;

// ───────── 素材1枚（静止画はゆっくり寄る／動画は再生） ─────────
const MediaView: React.FC<{ m: Media; f: number; from: number; push?: number; seed?: number; drift?: boolean; rate?: number }> = ({ m, f, from, push = 0, seed = 0, drift = true, rate = 1 }) => {
  const local = f - from;
  const p = Math.min(1, Math.max(0, local) / 120);
  const s = 1.05 + (drift ? 0.07 * p : 0) + push;
  const dx = drift ? (seed % 2 ? 1 : -1) * 14 * p : 0;
  const dy = drift ? -10 * p : 0;
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#0b0b0d' }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${s.toFixed(4)})` }}>
        {m.video ? (
          <Sequence from={from} layout="none">
            <OffthreadVideo src={staticFile(m.src)} muted playbackRate={rate} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </Sequence>
        ) : (
          <Img src={staticFile(m.src)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        )}
      </div>
    </div>
  );
};

// ───────── 分割（quad-split-parallel-scenes） ─────────
const GAP = 8;
type Rect = { x: number; y: number; w: number; h: number };
const cells = (layout: Config['layout']): Rect[] => {
  const rows = layout === 'quad' ? 2 : 3;
  const cw = (W - 3 * GAP) / 2, ch = (H - (rows + 1) * GAP) / rows;
  return Array.from({ length: rows * 2 }, (_, i) => ({ x: GAP + (i % 2) * (cw + GAP), y: GAP + Math.floor(i / 2) * (ch + GAP), w: cw, h: ch }));
};
// 錯拍表：小札 6/13/20/27/34、急推 2 回（40 と 62、別のマス）。隣り合う重い事件は 3f 以上離す
const TAG_AT = [6, 13, 20, 27, 34];

const Swatches: React.FC<{ c: Config; lf: number; which: 'before' | 'after'; r: Rect }> = ({ c, lf, which, r }) => {
  const s = c.swatch!;
  const cols = s[which];
  const head = ramp(lf, which === 'after' ? 6 : 2, 10, EASE.out);
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#0d0e11', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 44px', boxSizing: 'border-box', gap: 18 }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, color: 'rgba(255,255,255,0.75)', opacity: head, marginBottom: 6 }}>{s.label}</div>
      {cols.map((col, k) => {
        const o = ramp(lf, (which === 'after' ? 10 : 4) + k * 3, 10, EASE.snappy);
        return (
          <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 18, opacity: o, transform: `translateX(${((1 - o) * -30).toFixed(2)}px)` }}>
            <div style={{ fontFamily: MONO, fontSize: 26, color: 'rgba(255,255,255,0.55)', width: 34 }}>{k + 1}</div>
            <div style={{ flex: 1, height: 64, borderRadius: 14, background: col, boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.14)' }} />
          </div>
        );
      })}
      {/* 高さ合わせ */}
      <div style={{ height: r.h * 0 }} />
    </div>
  );
};

const SplitGrid: React.FC<{ c: Config; f: number; items: Media[]; t0: number; tags?: string[]; punches: { at: number; cell: number }[]; which: 'before' | 'after'; rate?: number }> = ({ c, f, items, t0, tags, punches, which, rate = 1 }) => {
  const lf = f - t0;
  const cs = cells(c.layout);
  return (
    <AbsoluteFill style={{ background: '#050506' }}>
      {cs.map((r, i) => {
        let punch = 0, blurE = 0;
        for (const p of punches) {
          if (p.cell !== i) continue;
          punch += 0.22 * ramp(lf, p.at, 10, EASE.snappy) - 0.1 * ramp(lf, p.at + 14, 18, EASE.smooth);
          blurE += Math.sin(Math.PI * ramp(lf, p.at, 10, EASE.linear)) * 5;
        }
        const tg = tags && tags[i] ? ramp(lf, TAG_AT[i] ?? 0, 9, EASE.overshoot) : 0;
        const fromV = t0 - 2 - i * 3; // 再生開始もずらす
        const right = i % 2 === 1;
        const isSwatch = !items[i] && !!c.swatch;
        return (
          <div key={i} style={{ position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, overflow: 'hidden', borderRadius: 18 }}>
            {isSwatch ? (
              <Swatches c={c} lf={lf} which={which} r={r} />
            ) : items[i] ? (
              <div style={{ position: 'absolute', inset: 0, filter: blurE > 0.2 ? `blur(${blurE.toFixed(2)}px)` : undefined }}>
                <MediaView m={items[i]} f={f} from={fromV} push={punch} seed={i} rate={rate} />
              </div>
            ) : null}
            {tg > 0 && (
              <div style={{ position: 'absolute', [right ? 'right' : 'left']: right ? 170 : 24, top: r.y < 100 ? 250 : 20, transform: `scale(${tg.toFixed(4)})`, transformOrigin: right ? '100% 0' : '0 0', padding: '8px 18px', borderRadius: 999, background: 'rgba(8,8,10,0.74)', boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.22)', fontFamily: SANS, fontWeight: 700, fontSize: 32, color: '#fff', whiteSpace: 'nowrap' }}>
                {tags![i]}
              </div>
            )}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ───────── ガラスの帯（glass-pill-dictation-typing、暗場版） ─────────
const PW = 860; // 1.25 倍で落ちてきても画面幅（1080）を超えない
const PH = 116;
const Pill: React.FC<{ c: Config; lf: number; dock: number }> = ({ c, lf, dock }) => {
  const appear = ramp(lf, 0, 2, EASE.linear);
  const land = ramp(lf, 0, 20, EASE.snappy);
  const s0 = mix(1.25, 1, land);
  const defocus = 6 * (1 - ramp(lf, 0, 14, EASE.out));
  const n = Math.floor(Math.min(1, Math.max(0, (lf - TYPE0) / (c.pillText.length * CPF))) * c.pillText.length + 1e-6);
  const typeEnd = TYPE0 + c.pillText.length * CPF;
  const caret = ramp(lf, 2, 2, EASE.linear) * (1 - ramp(lf, typeEnd + 4, 8, EASE.out));
  const g = 1 - ramp(lf, 10, typeEnd - 6, EASE.smooth);
  const blinkOn = Math.floor(lf / 8) % 2 === 0 || lf < typeEnd ? 1 : 0;
  // 比較中は下へ縮んで寄せる（指示が画面に残る）
  const y = mix(H / 2 - PH / 2, 1300, dock); // 比較中は顎・口元にかからない高さへ
  const s = s0 * mix(1, 0.86, dock);
  const warm = c.accent;
  return (
    <div style={{
      position: 'absolute', left: (W - PW) / 2, top: y, width: PW, height: PH, borderRadius: PH / 2, overflow: 'hidden', boxSizing: 'border-box',
      display: 'flex', alignItems: 'center', padding: '0 16px 0 40px', opacity: appear,
      transform: `scale(${s.toFixed(4)})`, filter: defocus > 0.05 ? `blur(${defocus.toFixed(2)}px)` : undefined,
      background: 'linear-gradient(180deg, rgba(255,255,255,0.20) 0%, rgba(255,255,255,0.10) 55%, rgba(255,255,255,0.14) 100%)',
      backdropFilter: 'blur(26px) saturate(1.3)', WebkitBackdropFilter: 'blur(26px) saturate(1.3)',
      border: '1.5px solid rgba(255,255,255,0.45)',
      boxShadow: `inset 0 2px 0 rgba(255,255,255,0.5), inset 0 -10px 24px rgba(0,0,0,0.25), 0 30px 70px -28px rgba(0,0,0,0.7), 0 0 ${(60 * g).toFixed(1)}px ${warm}${Math.round(0.45 * g * 255).toString(16).padStart(2, '0')}`,
    }}>
      <div style={{ position: 'absolute', inset: 0, opacity: g * 0.85, background: `linear-gradient(90deg, ${warm}00 0%, ${warm}2e 38%, ${warm}9e 78%, ${warm}f2 100%)` }} />
      <div style={{ position: 'absolute', left: PH * 0.45, right: PH * 0.45, top: 3, height: 1.5, background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.8) 20%, rgba(255,255,255,0.55) 75%, rgba(255,255,255,0))' }} />
      <div style={{ position: 'relative', fontFamily: SANS, fontWeight: 700, fontSize: 40, color: '#fff', whiteSpace: 'pre', flex: 'none' }}>{c.pillText.slice(0, n)}</div>
      <div style={{ position: 'relative', width: 4, height: 50, marginLeft: 4, borderRadius: 2, opacity: caret * blinkOn, background: '#fff' }} />
      <div style={{ position: 'relative', marginLeft: 'auto', width: 80, height: 80, borderRadius: 40, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', background: g > 0.02 ? `${warm}${Math.round(0.92 * g * 255).toString(16).padStart(2, '0')}` : 'transparent', border: '1.5px solid rgba(255,255,255,0.4)' }}>
        <svg width={32} height={32} viewBox="0 0 34 34"><path d="M17 27 V8 M9 15 L17 7 L25 15" fill="none" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
    </div>
  );
};

// ───────── 比較（before-after-slider-scrub） ─────────
// full : 静置→予備 6.5%→快甩 12f で 66%→回弹 12f で 60%→止め 10f→慢扫 36f で 40%→静止（快:慢 ≈ 8:1）
//        ※カード既定は 76/70%。右側の BEFORE 札を Reels の右操作列（x>900）の外に置くため、戻り位置を 60% に下げた
// quick: 予備なしで 12f 甩って 60% に戻し、その場で画を寄せる（掃かない）
// hold : full と同じ動き＋最後に 40f 以上の真の静止（カード規定の定格）
const FLING0 = { full: 10, quick: 4, hold: 10 };
const posAt = (lf: number, move: Cut['move']) => {
  const a = FLING0[move];
  if (lf < a) return move === 'quick' ? 8 : mix(8, 6.5, ramp(lf, 6, 4, EASE.smooth));
  if (lf < a + 12) return mix(move === 'quick' ? 8 : 6.5, 66, ramp(lf, a, 12, EASE.out));
  if (lf < a + 24) return mix(66, 60, ramp(lf, a + 12, 12, EASE.smooth));
  if (move === 'quick' || lf < a + 34) return 60;
  return mix(60, 40, ramp(lf, a + 34, 36, EASE.smooth));
};

const Tag: React.FC<{ label: string; side: 'l' | 'r'; accent?: string; opacity?: number }> = ({ label, side, accent, opacity = 1 }) => (
  <div style={{ position: 'absolute', top: 290, [side === 'l' ? 'left' : 'right']: side === 'l' ? 40 : 180, opacity, display: 'flex', alignItems: 'center', gap: 12, padding: '12px 24px 12px 20px', borderRadius: 999, background: accent ? 'rgba(10,10,12,0.82)' : 'rgba(255,255,255,0.9)', boxShadow: accent ? 'inset 0 0 0 1.5px rgba(255,255,255,0.18)' : 'none', fontFamily: SANS, fontWeight: 700, fontSize: 34, color: accent ? '#fff' : '#17181c', whiteSpace: 'nowrap' }}>
    <span style={{ width: 14, height: 14, borderRadius: 7, background: accent ?? '#8a8c94' }} />{label}
  </div>
);

const Compare: React.FC<{ c: Config; f: number; cut: Cut; t0: number; seed: number }> = ({ c, f, cut, t0, seed }) => {
  const lf = f - t0;
  const p = posAt(lf, cut.move);
  const x = (p / 100) * W;
  const vx = velocity((q) => (posAt(q - t0, cut.move) / 100) * W, f);
  const speed = Math.abs(vx);
  const squish = 1 + Math.min(speed / 110, 1) * 0.18;
  const press = 1 - 0.06 * Math.sin(Math.PI * ramp(lf, FLING0[cut.move] - 4, 14, EASE.linear));
  const push = cut.move === 'quick' ? 0.1 * ramp(lf, 26, 26, EASE.smooth) : 0;
  const afterTag = ramp(x, 300, 140, EASE.linear); // 杆が寄っている間は AFTER 札を出さない（細切れ防止）
  return (
    <AbsoluteFill>
      <MediaView m={cut.before} f={f} from={t0} seed={seed} push={push} drift={!cut.before.video && cut.move !== 'hold'} />
      <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${(W - x).toFixed(2)}px 0 0)` }}>
        <MediaView m={cut.after} f={f} from={t0} seed={seed} push={push} drift={!cut.after.video && cut.move !== 'hold'} />
        <Tag label={cut.afterLabel} side="l" accent={c.accent} opacity={afterTag} />
      </div>
      {/* BEFORE 札は AFTER 層の上に置き、杆が札を通る間だけ薄くする（札が途中で切れて見えないように） */}
      <Tag label={c.beforeLabel} side="r" opacity={Math.min(1, Math.max(0, (W - 180 - (c.beforeLabel.length * 34 + 74) - 12 - x) / 24))} />
      <div style={{ position: 'absolute', left: x - 24, top: 0, width: 24, height: H, background: 'linear-gradient(90deg, rgba(0,0,0,0), rgba(0,0,0,0.18))' }} />
      <SpeedBlur vx={vx} amount={0.12} max={14}>
        <div style={{ position: 'absolute', left: x - 1.5, top: 0, width: 3, height: H, background: '#fff', boxShadow: '0 0 0 1px rgba(0,0,0,0.12), 0 0 22px rgba(0,0,0,0.35)' }} />
        <div style={{ position: 'absolute', left: x - 40, top: 760 - 40, width: 80, height: 80, borderRadius: 40, background: 'linear-gradient(180deg, #ffffff, #f1f1ef)', boxShadow: `inset 0 1px 0 #fff, 0 ${(10 + speed / 10).toFixed(1)}px ${(24 + speed / 5).toFixed(1)}px rgba(0,0,0,0.4)`, transform: `scale(${(press * squish).toFixed(4)}, ${press.toFixed(4)})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width={38} height={22} viewBox="0 0 36 20"><path d="M11 3 L4 10 L11 17" fill="none" stroke="#3a3c44" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /><path d="M25 3 L32 10 L25 17" fill="none" stroke="#3a3c44" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </SpeedBlur>
    </AbsoluteFill>
  );
};

// チェック（各カットの回弹のあとに1つずつ増える）
const Checks: React.FC<{ c: Config; f: number; starts: number[] }> = ({ c, f, starts }) => (
  <div style={{ position: 'absolute', left: 0, width: W, top: 1430, display: 'flex', justifyContent: 'center', gap: 16 }}>
    {c.cuts.map((cut, k) => {
      const at = starts[k] + FLING0[cut.move] + 24;
      const o = ramp(f, at, 10, EASE.overshoot);
      if (o <= 0) return null;
      return (
        <div key={cut.check} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 22px 10px 14px', borderRadius: 999, background: 'rgba(10,10,12,0.78)', boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.2)', transform: `scale(${o.toFixed(4)})`, fontFamily: SANS, fontWeight: 700, fontSize: 32, color: '#fff', whiteSpace: 'nowrap' }}>
          <span style={{ width: 34, height: 34, borderRadius: 17, background: c.accent, color: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>✓</span>{cut.check}
        </div>
      );
    })}
  </div>
);

const shadow = '0 0 8px rgba(0,0,0,0.85), 0 0 24px rgba(0,0,0,0.7), 0 4px 12px rgba(0,0,0,0.6)';

export const Split: React.FC<{ c: Config }> = ({ c }) => {
  useFonts();
  const f = useCurrentFrame();
  const CMP0 = cmp0(c);
  const starts = c.cuts.reduce<number[]>((a, _d, k) => [...a, k === 0 ? CMP0 : a[k - 1] + c.cuts[k - 1].len], []);
  const END0 = starts[starts.length - 1] + c.cuts[c.cuts.length - 1].len;
  const CTA0 = END0 + END_HOLD;
  const typeEnd = TYPE0 + c.pillText.length * CPF;

  const tIn = ramp(f, 0, 16, EASE.snappy);
  const tOut = 1 - ramp(f, HOOK - 6, 6, EASE.exit);
  const pillOn = f >= PILL0 && f < END0;
  const dock = ramp(f, CMP0 - 2, 14, EASE.swift);
  const lead = ramp(f, PILL0 + 4, 12, EASE.out) * (1 - ramp(f, CMP0 - 6, 6, EASE.out));
  const tail = ramp(f, PILL0 + typeEnd + 2, 10, EASE.out) * (1 - ramp(f, CMP0 - 6, 6, EASE.out));
  const bgBlur = f < CMP0 ? 18 * ramp(f, PILL0, 12, EASE.out) : 0;
  const bgDim = f < CMP0 ? 0.5 * ramp(f, PILL0, 12, EASE.out) : 0;

  let scene: React.ReactNode;
  if (f < CMP0) {
    scene = (
      <AbsoluteFill style={{ filter: bgBlur > 0.2 ? `blur(${bgBlur.toFixed(2)}px)` : undefined, transform: `scale(${(1 + 0.06 * ramp(f, PILL0, CMP0 - PILL0, EASE.linear)).toFixed(4)})` }}>
        <SplitGrid c={c} f={f} items={c.hook} t0={0} tags={c.tags} punches={[{ at: 40, cell: 1 }, { at: 62, cell: 2 }]} which="before" rate={0.85} />
        <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: bgDim }} />
      </AbsoluteFill>
    );
  } else if (f < END0) {
    const k = starts.findIndex((s, j) => f >= s && f < s + c.cuts[j].len);
    scene = <Compare c={c} f={f} cut={c.cuts[k]} t0={starts[k]} seed={k} />;
  } else {
    scene = <SplitGrid c={c} f={f} items={c.end} t0={END0} punches={[{ at: 8, cell: 0 }, { at: 24, cell: 3 }]} which="after" />;
  }
  const endLab = ramp(f, END0 + 6, 12, EASE.snappy) * (1 - ramp(f, CTA0, 8, EASE.out));
  const dim = ramp(f, CTA0, 14, EASE.out);
  const k1 = ramp(f, CTA0 + 2, 14, EASE.snappy);
  const l1 = ramp(f, CTA0 + 10, 14, EASE.out);
  const l2 = ramp(f, CTA0 + 16, 14, EASE.out);

  return (
    <AbsoluteFill style={{ background: '#050506' }}>
      {scene}
      {f < HOOK && (
        <>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 95% 30% at 50% 50%, rgba(0,0,0,0.82), rgba(0,0,0,0) 100%)', opacity: tOut }} />
          <div style={{ position: 'absolute', left: 0, width: W, top: 960 - c.title.length * 62, textAlign: 'center', fontFamily: SERIF, fontWeight: 900, fontSize: 100, lineHeight: 1.24, color: '#fff', textShadow: shadow, whiteSpace: 'nowrap', opacity: tOut, transform: `scale(${mix(1.06, 1, tIn).toFixed(4)})` }}>
            {c.title.map((l, i) => <div key={i}>{l}</div>)}
          </div>
        </>
      )}
      {f >= PILL0 && f < CMP0 && (
        <>
          <div style={{ position: 'absolute', left: 0, width: W, top: 760, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 56, color: '#fff', textShadow: shadow, opacity: lead, whiteSpace: 'nowrap' }}>{c.pillLead}</div>
          <div style={{ position: 'absolute', left: 0, width: W, top: 1080, textAlign: 'center', fontFamily: SERIF, fontWeight: 900, fontSize: 76, color: c.accent, textShadow: shadow, opacity: tail, transform: `translateY(${((1 - tail) * 18).toFixed(2)}px)`, whiteSpace: 'nowrap' }}>{c.pillTail}</div>
        </>
      )}
      {pillOn && <Pill c={c} lf={f - PILL0} dock={dock} />}
      {f >= CMP0 && f < END0 && <Checks c={c} f={f} starts={starts} />}
      {f >= END0 && (
        <>
          <div style={{ position: 'absolute', left: 0, width: W, top: 900, textAlign: 'center', opacity: endLab, transform: `scale(${mix(1.2, 1, endLab).toFixed(4)})` }}>
            <span style={{ display: 'inline-block', padding: '18px 44px', borderRadius: 999, background: 'rgba(8,8,10,0.84)', boxShadow: `inset 0 0 0 2px ${c.accent}`, fontFamily: SERIF, fontWeight: 900, fontSize: 76, color: '#fff', whiteSpace: 'nowrap' }}>{c.endLabel}</span>
          </div>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(6,6,8,0.7)', opacity: dim }} />
          {f >= CTA0 && (
            <div style={{ position: 'absolute', left: 0, width: W, top: 660, textAlign: 'center', color: '#fff', whiteSpace: 'nowrap' }}>
              <div style={{ display: 'inline-block', fontFamily: SERIF, fontWeight: 900, fontSize: 220, lineHeight: 1.05, color: c.accent, opacity: k1, transform: `scale(${mix(1.35, 1, k1).toFixed(4)})`, textShadow: shadow }}>「{c.keyword}」</div>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 70, marginTop: 18, opacity: l1, transform: `translateY(${((1 - l1) * 22).toFixed(2)}px)`, textShadow: shadow }}>とコメントで</div>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 62, marginTop: 26, opacity: l2, transform: `translateY(${((1 - l2) * 22).toFixed(2)}px)`, textShadow: shadow }}>{c.ctaLine}</div>
            </div>
          )}
        </>
      )}
      <Vignette strength={0.28} color="#000000" inner={0.55} />
      <Grain opacity={0.05} blend="soft-light" />
      {/* 音 */}
      <Sequence from={0}><Audio src={staticFile('sfx/chime.mp3')} volume={0.35} /></Sequence>
      {c.tags.map((t, k) => t && <Sequence key={`t${k}`} from={TAG_AT[k]}><Audio src={staticFile('sfx/pop.mp3')} volume={0.32 - k * 0.03} /></Sequence>)}
      <Sequence from={39}><Audio src={staticFile('sfx/whoosh2.wav')} volume={0.45} /></Sequence>
      <Sequence from={61}><Audio src={staticFile('sfx/whoosh.wav')} volume={0.4} /></Sequence>
      <Sequence from={PILL0}><Audio src={staticFile('sfx/chime.mp3')} volume={0.3} /></Sequence>
      {Array.from({ length: c.pillText.length }, (_, k) => k % 2 === 0 && <Sequence key={`k${k}`} from={PILL0 + TYPE0 + k * CPF}><Audio src={staticFile('sfx/click.mp3')} volume={0.16} /></Sequence>)}
      {starts.map((s, k) => {
        const a = FLING0[c.cuts[k].move];
        return (
          <React.Fragment key={`c${k}`}>
            <Sequence from={s + a - 1}><Audio src={staticFile(k % 2 ? 'sfx/whoosh2.wav' : 'sfx/whoosh.wav')} volume={k % 2 ? 0.55 : 0.68} /></Sequence>
            <Sequence from={s + a + 12}><Audio src={staticFile('sfx/click.mp3')} volume={0.42} /></Sequence>
            <Sequence from={s + a + 24}><Audio src={staticFile('sfx/pop.mp3')} volume={0.38} /></Sequence>
          </React.Fragment>
        );
      })}
      <Sequence from={END0 - 1}><Audio src={staticFile('sfx/boom.wav')} volume={0.55} /></Sequence>
      <Sequence from={END0 + 7}><Audio src={staticFile('sfx/whoosh2.wav')} volume={0.35} /></Sequence>
      <Sequence from={CTA0 - 30}><Audio src={staticFile('sfx/riser.wav')} volume={0.3} /></Sequence>
      <Sequence from={CTA0 + 2}><Audio src={staticFile('sfx/chime.mp3')} volume={0.6} /></Sequence>
    </AbsoluteFill>
  );
};
