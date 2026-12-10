// 857 提案動画の部品。video-shotcraft のレシピカードを日本語の講座向けに組み直したもの。
//  - MaskWord      … opening/text-as-mask（文字の形の窓から映像が見え、膨らんで全画面になる）
//  - SnapIn        … effects/slam-entrance-moves A kanada-perspective-snap（透視で甩り込んでパチッと止まる）
//  - Impact        … effects/slam-entrance-moves B score-slam（镜头前から砸落＋衝撃環＋火花＋震屏＋白閃）
//  - CrashZoom     … camera/crash-zoom-punch 回弾款（6f の急推＋3–6% の戻り、震屏なし）
//  - Tear          … transition/tear-streak-transitions A glitch-displace（横帯のずれの中で切り替え）
//  - Bumper        … rhythm/trailer-grammar-moves A（9f の速い切り替え）
// すべて frame の純関数（乱数は固定シードのハッシュ）。
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FPS, GRADE, JP} from './config';
import {EASE, bezier, mix, ramp, Grain, Vignette, SpeedBlur} from './lib/Polish';

export const h = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const EASE_IN_QUAD = bezier(0.55, 0.085, 0.68, 0.53);

export const useLayout = () => {
  const {width, height} = useVideoConfig();
  const V = height > width;
  return {W: width, H: height, V};
};

// ───────── 映像 ─────────
// 4 秒の生成映像。start はクリップ内の開始フレーム（30fps 換算）。push はゆっくり寄る量。
export const Clip: React.FC<{
  n: number;
  start?: number;
  push?: [number, number];
  dim?: number;
  blur?: number;
  x?: number; // 縦版のとき横のどこを切り出すか（0=左, 0.5=中央, 1=右）
  rate?: number;
  len?: number; // push をかける長さ（このカットの尺）
}> = ({n, start = 0, push = [1.04, 1.12], dim = 0, blur = 0, x = 0.5, rate = 1, len = 60}) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, Math.max(1, len)], push, {easing: EASE.swift, extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: C.ink, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${s})`, filter: `${GRADE}${blur > 0 ? ` blur(${blur}px)` : ''}`}}>
        <OffthreadVideo
          src={staticFile(`clips/c${n}.mp4`)}
          startFrom={start}
          playbackRate={rate}
          muted
          style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${x * 100}% 50%`}}
        />
      </AbsoluteFill>
      {/* ティールの影＋アンバーの光（857 の色） */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,60,70,0.18), rgba(0,0,0,0) 45%, rgba(60,30,0,0.12))', mixBlendMode: 'soft-light'}} />
      {dim > 0 && <AbsoluteFill style={{background: C.ink, opacity: dim}} />}
    </AbsoluteFill>
  );
};

// 1 カット（Sequence の短縮形）
export const Cut: React.FC<{from: number; len: number; children: React.ReactNode; name?: string}> = ({from, len, children, name}) => (
  <Sequence from={from} durationInFrames={len} name={name} layout="none">
    <AbsoluteFill>{children}</AbsoluteFill>
  </Sequence>
);

// 仕上げ（暗角＋粒子）。各セクションの一番上に置く。
export const Finish: React.FC = () => (
  <>
    <Vignette strength={0.42} inner={0.5} color="#020306" />
    <Grain opacity={0.07} blend="soft-light" />
  </>
);

// ───────── 文字 ─────────
type TxtProps = {size: number; weight?: number; color?: string; font?: string; tracking?: string; style?: React.CSSProperties; children: React.ReactNode};
export const Txt: React.FC<TxtProps> = ({size, weight = 900, color = C.paper, font = JP, tracking = '0.02em', style, children}) => (
  <div
    style={{
      fontFamily: font,
      fontWeight: weight,
      fontSize: size,
      color,
      letterSpacing: tracking,
      lineHeight: 1.12,
      whiteSpace: 'nowrap',
      textShadow: '0 4px 28px rgba(0,0,0,0.55)',
      ...style,
    }}
  >
    {children}
  </div>
);

// 小さなラベル（アンバーの線＋文字）
export const Kicker: React.FC<{children: React.ReactNode; delay?: number; size?: number; color?: string}> = ({children, delay = 0, size = 30, color = C.amber}) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, delay, 12, EASE.snappy);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: size * 0.5, opacity: p, transform: `translateX(${mix(-40, 0, p)}px)`}}>
      <div style={{width: mix(0, size * 1.6, p), height: Math.max(3, size * 0.12), background: color}} />
      <Txt size={size} weight={700} color={color} tracking="0.14em" style={{textShadow: 'none'}}>
        {children}
      </Txt>
    </div>
  );
};

// 下から押し上がる行（マスクの中で動く）。速い入りと抜け。
export const Rise: React.FC<{delay?: number; out?: number; children: React.ReactNode; dist?: number}> = ({delay = 0, out, children, dist = 110}) => {
  const frame = useCurrentFrame();
  const pIn = ramp(frame, delay, 10, EASE.snappy);
  const pOut = out === undefined ? 0 : ramp(frame, out, 6, EASE.exit);
  return (
    <div style={{overflow: 'hidden', paddingBottom: 6}}>
      <div style={{transform: `translateY(${(1 - pIn) * dist - pOut * dist}%)`}}>{children}</div>
    </div>
  );
};

// ───────── SnapIn：kanada-perspective-snap（カード A）─────────
// 18f で透視を付けたまま横から甩り込み、姿態は位移より遅れて収まる。末尾 +6° の過冲を spring で戻す。
export const SnapIn: React.FC<{delay?: number; dir?: 1 | -1; out?: number; children: React.ReactNode}> = ({delay = 0, dir = 1, out, children}) => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const f = frame - delay;
  if (f < 0) return null;
  const pos = (fr: number) => mix(-width * 0.72 * dir, 0, ramp(fr, 0, 18, EASE.snappy));
  const pose = ramp(f, 0, 16, bezier(0.62, 0, 0.3, 1));
  const persp = mix(260, 1800, pose);
  const rot = f < 15 ? mix(62 * dir, 0, pose) : 6 * dir * (1 - spring({frame: f - 15, fps, config: {damping: 16, stiffness: 220}}));
  const sc = mix(1.8, 1, pose);
  const vx = pos(f + 0.5) - pos(f - 0.5);
  const pOut = out === undefined ? 0 : ramp(frame, out, 7, EASE.exit);
  return (
    <div style={{position: 'relative', perspective: persp, opacity: 1 - pOut, transform: `translateX(${pOut * width * 0.4 * dir}px)`}}>
      <div style={{position: 'relative', transform: `translateX(${pos(f)}px) rotateY(${rot}deg) scale(${sc})`, transformOrigin: dir > 0 ? '100% 50%' : '0% 50%'}}>
        {Math.abs(vx) > 2 ? (
          <div style={{position: 'relative'}}>
            <div style={{visibility: 'hidden'}}>{children}</div>
            <SpeedBlur vx={vx} amount={0.2} max={26}>
              {children}
            </SpeedBlur>
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
};

// ───────── Impact：score-slam（カード B）─────────
// 0–9f 镜头前で浮く（2.75→2.6・ぼかし・半透明）→ 9–15f ease-in で砸落 → 15f 落点：環＋火花＋震屏＋白閃 → spring で 1 へ。
export const IMPACT_AT = 15;
export const Impact: React.FC<{delay?: number; cx?: number; cy?: number; children: React.ReactNode; ringColor?: string}> = ({
  delay = 0,
  cx,
  cy,
  children,
  ringColor = C.amber,
}) => {
  const frame = useCurrentFrame() - delay;
  const {fps, width, height} = useVideoConfig();
  if (frame < 0) return null;
  const X = cx ?? width / 2;
  const Y = cy ?? height / 2;
  const hover = ramp(frame, 0, 9, EASE.smooth);
  const drop = ramp(frame, 9, 6, EASE_IN_QUAD);
  const settle = spring({frame: frame - IMPACT_AT, fps, config: {damping: 14, stiffness: 260}});
  const scale = frame < IMPACT_AT ? mix(mix(2.75, 2.6, hover), 0.965, drop) : mix(0.965, 1, settle);
  const rot = mix(5, 0, drop);
  const op = ramp(frame, 0, 6, EASE.out) * mix(0.6, 1, drop);
  const dof = Math.min(1, Math.max(0, (scale - 1) / 1.75)) * 10;
  let sx = 0;
  let sy = 0;
  if (frame >= IMPACT_AT && frame < IMPACT_AT + 5) {
    const t = frame - IMPACT_AT;
    const amp = 18 * Math.exp(-t * 0.85);
    sx = amp * 0.4 * (h(frame * 7 + 1) * 2 - 1);
    sy = amp * (t === 0 ? 1 : h(frame * 13 + 2) * 2 - 1);
  }
  const flash = frame >= IMPACT_AT && frame < IMPACT_AT + 3 ? [0.22, 0.12, 0.04][frame - IMPACT_AT] : 0;
  const ringT = ramp(frame, IMPACT_AT, 16, EASE.snappy);
  const ringLin = ramp(frame, IMPACT_AT, 16, EASE.linear);
  const ringOn = frame >= IMPACT_AT && frame < IMPACT_AT + 16;
  const ringD = mix(120, Math.max(width, height) * 0.8, ringT);
  const ringOp = ringLin < 0.6 ? mix(1, 0.65, ringLin / 0.6) : mix(0.65, 0, (ringLin - 0.6) / 0.4);
  const spOn = frame >= IMPACT_AT && frame < IMPACT_AT + 10;
  const spT = ramp(frame, IMPACT_AT, 10, bezier(0.1, 0.9, 0.2, 1));
  const spLin = ramp(frame, IMPACT_AT, 10, EASE.linear);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{transform: `translate(${sx.toFixed(2)}px, ${sy.toFixed(2)}px)`}}>
        {ringOn && (
          <>
            <div style={{position: 'absolute', left: X - ringD / 2, top: Y - ringD / 2, width: ringD, height: ringD, borderRadius: '50%', opacity: ringOp, boxShadow: `0 0 ${30 + ringT * 40}px ${6 + ringT * 8}px ${ringColor}55, inset 0 0 ${30 + ringT * 40}px ${ringColor}38`}} />
            <div style={{position: 'absolute', left: X - ringD / 2, top: Y - ringD / 2, width: ringD, height: ringD, borderRadius: '50%', opacity: ringOp, border: `${mix(9, 1.5, ringT)}px solid rgba(255,250,240,0.95)`, boxSizing: 'border-box'}} />
          </>
        )}
        {spOn &&
          Array.from({length: 16}, (_, i) => {
            const ang = (i / 16) * Math.PI * 2 + (h(i + 61) - 0.5) * 0.4;
            const r = 160 + (360 + h(i + 71) * 320) * spT;
            const len = (40 + h(i + 81) * 50) * (1 - spLin) + 6;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: X + Math.cos(ang) * r - len / 2,
                  top: Y + Math.sin(ang) * r * 0.8 - 2,
                  width: len,
                  height: 4,
                  borderRadius: 2,
                  background: 'linear-gradient(90deg, rgba(255,243,214,0), #fffaf0)',
                  transform: `rotate(${(ang * 180) / Math.PI}deg)`,
                  opacity: 1 - spLin,
                  boxShadow: `0 0 10px ${ringColor}cc`,
                }}
              />
            );
          })}
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{position: 'absolute', left: X, top: Y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${scale})`, opacity: op, filter: dof > 0.4 ? `blur(${dof.toFixed(2)}px)` : undefined}}>
            {children}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{background: '#fffaf0', opacity: flash, mixBlendMode: 'screen'}} />}
    </AbsoluteFill>
  );
};

// ───────── CrashZoom：crash-zoom-punch 回弾款 ─────────
// at から 6f 前に 3% 引いて（預備）、6f ease-in で z 倍へ急推、5f で 4% 戻る。震屏はしない（震屏は Impact だけ）。
export const CrashZoom: React.FC<{at: number; z?: number; ox?: number; oy?: number; children: React.ReactNode}> = ({at, z = 2.4, ox = 50, oy = 50, children}) => {
  const frame = useCurrentFrame();
  const zf = (fr: number) => {
    const pre = ramp(fr, at - 7, 7, EASE.smooth);
    const push = ramp(fr, at, 6, EASE.exit);
    const back = ramp(fr, at + 6, 6, EASE.out);
    return mix(1 - 0.03 * pre, z, push) - z * 0.04 * back;
  };
  const s = zf(frame);
  const v = (zf(frame + 0.5) - zf(frame - 0.5)) * 500;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${s})`, transformOrigin: `${ox}% ${oy}%`, filter: Math.abs(v) > 20 ? `blur(${Math.min(14, Math.abs(v) / 40)}px)` : undefined}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// ───────── Tear：glitch-displace（カード A）─────────
// 区間 [a, b) の間だけ、子要素を 12 本の横帯に分けて左右にずらす。消散は線形。
// 帯は内容を完全に保ったまま動く（碎块にしない）。前兆として 2 本だけ ±12px 動く。
export const Tear: React.FC<{a: number; b: number; children: React.ReactNode}> = ({a, b, children}) => {
  const frame = useCurrentFrame();
  const {height} = useVideoConfig();
  if (frame < a - 6 || frame >= b) return <AbsoluteFill>{children}</AbsoluteFill>;
  const N = 12;
  const mid = (a + b) / 2;
  const env = frame < a ? 0.17 : frame < mid ? ramp(frame, a, Math.max(1, mid - a), EASE.snappy) : 1 - ramp(frame, mid, Math.max(1, b - mid), EASE.linear);
  const edges = Array.from({length: N + 1}, (_, i) => (i === 0 ? 0 : i === N ? 1 : i / N + (h(i * 5 + 3) - 0.5) * 0.05));
  const exposure = frame === Math.round(mid) ? 1.28 : frame === Math.round(mid) + 1 ? 1.12 : 1;
  return (
    <AbsoluteFill style={{filter: exposure !== 1 ? `brightness(${exposure})` : undefined}}>
      <AbsoluteFill>{children}</AbsoluteFill>
      {Array.from({length: N}, (_, i) => {
        const e = h(i * 17 + 5);
        const energy = e < 0.2 ? 0 : e < 0.5 ? 1 : 0.35;
        if (frame < a && i !== 3 && i !== 8) return null;
        const amp = frame < a ? 12 : 70 * energy;
        const dir = h(i * 31 + frame * 7) * 2 - 1;
        const dx = Math.sign(dir) * Math.pow(Math.abs(dir), 0.6) * amp * env;
        if (Math.abs(dx) < 0.5) return null;
        const top = edges[i] * height;
        const bot = edges[i + 1] * height;
        return (
          <AbsoluteFill key={i} style={{clipPath: `inset(${top}px 0 ${height - bot}px 0)`, transform: `translateX(${dx}px)`}}>
            {children}
            {Math.abs(dx) > 25 && <div style={{position: 'absolute', left: 0, right: 0, top, height: 1.5, background: 'rgba(255,255,255,0.8)'}} />}
            {Math.abs(dx) > 25 && <AbsoluteFill style={{background: C.amber, mixBlendMode: 'screen', opacity: 0.18, transform: `translateX(${Math.sign(dx) * 12}px)`}} />}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

// ───────── 字幕 ─────────
// 下の帯に白文字。ナレーションと完全に一致した区切り。
export const Subtitles: React.FC<{cues: {from: number; to: number; text: string}[]}> = ({cues}) => {
  const frame = useCurrentFrame();
  const {V} = useLayout();
  const cue = cues.find((c) => frame >= c.from && frame < c.to);
  if (!cue) return null;
  const size = V ? 44 : 40;
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: V ? 300 : 52, pointerEvents: 'none'}}>
      <div
        style={{
          maxWidth: V ? 960 : 1600,
          padding: V ? '14px 26px' : '10px 28px',
          background: 'rgba(5,7,10,0.72)',
          borderRadius: 10,
          fontFamily: JP,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1.4,
          color: '#ffffff',
          textAlign: 'center',
          letterSpacing: '0.03em',
          WebkitTextStroke: '0px',
          textShadow: '0 2px 4px rgba(0,0,0,0.9)',
          wordBreak: 'keep-all',
          overflowWrap: 'anywhere',
        }}
      >
        {cue.text}
      </div>
    </AbsoluteFill>
  );
};

// 画面の隅の 857 STUDIO（全編）
export const Bug: React.FC = () => {
  const {V} = useLayout();
  return (
    <div style={{position: 'absolute', left: V ? 56 : 64, top: V ? 110 : 52, display: 'flex', alignItems: 'baseline', gap: 10, opacity: 0.9}}>
      <Txt size={V ? 34 : 30} font={'"Anton", sans-serif'} weight={400} tracking="0.06em" style={{textShadow: 'none'}}>
        857
      </Txt>
      <Txt size={V ? 22 : 20} weight={700} tracking="0.3em" color={C.amber} style={{textShadow: 'none'}}>
        STUDIO
      </Txt>
    </div>
  );
};

// 白い閃き（カットの継ぎ目）
export const Flash: React.FC<{at: number; len?: number; strength?: number}> = ({at, len = 8, strength = 0.75}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at, at + len * 0.3, at + len], [0, strength, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (o <= 0) return null;
  return <AbsoluteFill style={{pointerEvents: 'none', opacity: o, background: 'radial-gradient(ellipse at 50% 45%, rgba(255,248,235,0.98), rgba(255,244,224,0.5) 55%, transparent 80%)'}} />;
};

export const sec = (s: number) => Math.round(s * FPS);
