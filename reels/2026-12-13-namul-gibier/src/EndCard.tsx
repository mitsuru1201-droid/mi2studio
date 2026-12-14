// エンドカード（エレガント版）：Thank you for the lovely meals. / Hope to see you soon !
// ぼかした長テーブルの上に金の細い額縁が描かれ、セリフ体のイタリックが1小節ずつ、ぼけから浮かぶ
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {EASE, ramp} from './lib/Polish';
import {CREAM, GOLD, GRADE, H, INK, Photo, SERIF, W, hash} from './Kit';

const Line: React.FC<{text: string; at: number; size: number; y: number; color?: string; italic?: boolean; spacing?: number; weight?: number; stagger?: number}> = ({
  text,
  at,
  size,
  y,
  color = CREAM,
  italic = true,
  spacing = 0,
  weight = 500,
  stagger = 0.9,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 0, width: W, top: y, display: 'flex', justifyContent: 'center', letterSpacing: spacing}}>
      {Array.from(text).map((c, i) => {
        const p = ramp(f, at + i * stagger, 22, EASE.out);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              fontFamily: SERIF,
              fontStyle: italic ? 'italic' : 'normal',
              fontWeight: weight,
              fontSize: size,
              lineHeight: 1.1,
              color,
              opacity: p,
              filter: `blur(${(1 - p) * 12}px)`,
              transform: `translateY(${(1 - p) * 14}px)`,
              textShadow: '0 6px 34px rgba(0,0,0,0.55)',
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

export const EndCard: React.FC<{beat: number; len: number}> = ({beat: B, len}) => {
  const f = useCurrentFrame();
  const fadeIn = ramp(f, 0, 16, EASE.smooth);
  const fadeOut = ramp(f, len - 24, 24, EASE.smooth);
  // 金の額縁：四辺を一筆で描く（draw-svg-trace）
  const frame = ramp(f, 4, B * 2.5, EASE.smooth);
  const fx = 70;
  const fy = 250;
  const fw = W - 140;
  const fh = H - 500;
  const per = 2 * (fw + fh);
  const rule = ramp(f, B * 4.5, 24, EASE.smooth);
  const diamond = ramp(f, B * 4.5 + 10, 14, EASE.out);
  return (
    <AbsoluteFill style={{opacity: fadeIn}}>
      <AbsoluteFill style={{background: INK}} />
      <Photo src="table" zoom={interpolate(f, [0, len], [1.3, 1.36])} filter={`${GRADE} brightness(0.32) blur(18px)`} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 50% at 50% 48%, rgba(217,183,126,0.14), rgba(23,17,12,0.65) 80%)'}} />

      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <rect x={fx} y={fy} width={fw} height={fh} fill="none" stroke={GOLD} strokeWidth={1.5} strokeDasharray={per} strokeDashoffset={per * (1 - frame)} />
        <rect x={fx + 16} y={fy + 16} width={fw - 32} height={fh - 32} fill="none" stroke={GOLD} strokeOpacity={0.45} strokeWidth={1} strokeDasharray={per} strokeDashoffset={per * (1 - ramp(f, 12, B * 2.5, EASE.smooth))} />
      </svg>

      <Line text="TWELVE · THIRTEEN · TWENTY TWENTY-SIX" at={B * 1} size={28} y={420} color={GOLD} italic={false} weight={600} spacing={8} stagger={0.25} />

      <Line text="Thank you for" at={B * 2} size={128} y={700} />
      <Line text="the lovely meals." at={B * 3} size={128} y={850} />

      <div style={{position: 'absolute', left: 540 - 220 * rule, top: 1060, width: 440 * rule, height: 1.5, background: `linear-gradient(90deg, transparent, ${GOLD} 25%, ${GOLD} 75%, transparent)`}} />
      <div style={{position: 'absolute', left: 533, top: 1054, width: 14, height: 14, background: INK, border: `1.5px solid ${GOLD}`, transform: `rotate(45deg) scale(${diamond})`}} />

      <Line text="Hope to see you soon !" at={B * 5} size={74} y={1110} color={GOLD} stagger={0.7} />

      <Line text="KOKO & SHIGE  ·  UNPAPA" at={B * 7} size={32} y={1400} italic={false} weight={600} spacing={12} stagger={0.3} />

      {/* 金の粉がゆっくり昇る */}
      {Array.from({length: 22}, (_, i) => {
        const px = 90 + hash(i * 3.7) * 900;
        const py = H - ((f * (0.35 + hash(i) * 0.7) + hash(i * 11) * H) % H);
        const r = 1.4 + hash(i * 5) * 1.8;
        return <div key={i} style={{position: 'absolute', left: px, top: py, width: r * 2, height: r * 2, borderRadius: r, background: '#f3dcb0', boxShadow: '0 0 10px rgba(240,200,140,0.8)', opacity: (0.25 + 0.3 * Math.sin(f / 9 + i * 1.3)) * ramp(f, B, 30, EASE.linear)}} />;
      })}

      <AbsoluteFill style={{background: INK, opacity: fadeOut}} />
    </AbsoluteFill>
  );
};
