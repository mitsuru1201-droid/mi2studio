// ink-bleed-reveal（video-shotcraft: transition/print-texture-transitions）を縦 1080×1920 の動画素材向けに移植。
// demo は <foreignObject> に新景を入れていたが、<OffthreadVideo> は foreignObject 内で描画が不安定なので、
// 遮罩を「feTurbulence + feDisplacementMap 付き SVG の data URL」にして CSS mask-image で掛ける（同じ須状渗边）。
// 3 層：湿晕 → 墨边（外沿 0.42 / 芯 0.86）→ 新景（scale 1.035→1 显影）。洇满後は mask を外して真静止。
import React from 'react';
import {interpolate, Easing} from 'remotion';
import {EASE, ramp, mix} from './lib/Polish';

const W = 1080;
const H = 1920;
const INK = '#14161f';

const maskUrl = (cx: number, cy: number, r: number, disp: number, blur: number, freq = 0.012, extra = '') => {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    `<filter id="f" x="-50%" y="-50%" width="200%" height="200%">` +
    `<feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" seed="7" result="n"/>` +
    `<feDisplacementMap in="SourceGraphic" in2="n" scale="${disp.toFixed(1)}" xChannelSelector="R" yChannelSelector="G" result="d"/>` +
    `<feGaussianBlur in="d" stdDeviation="${blur}"/></filter>` +
    `<rect width="${W}" height="${H}" fill="black"/>` +
    (r > 0.5 ? `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="white" filter="url(#f)"/>` : '') +
    extra +
    `</svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
};

const masked = (url: string): React.CSSProperties => ({
  position: 'absolute',
  inset: 0,
  WebkitMaskImage: url,
  maskImage: url,
  WebkitMaskSize: '100% 100%',
  maskSize: '100% 100%',
  maskMode: 'luminance',
  WebkitMaskSourceType: 'luminance',
} as React.CSSProperties);

export const InkBleed: React.FC<{
  local: number; // フレーム（bleed 開始=0）
  len: number; // 洇開の長さ
  cx: number;
  cy: number;
  children: React.ReactNode;
}> = ({local, len, cx, cy, children}) => {
  const settled = local >= len + 8;
  if (settled) return <div style={{position: 'absolute', inset: 0}}>{children}</div>;
  if (local < 0) return null;
  const t0 = 5; // 墨滴が落ちてから広がり始める
  const maxR = 1750;
  const baseR = interpolate(local, [t0, t0 + len], [0, maxR], {
    easing: Easing.out(Easing.quad),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const wob = interpolate(local, [t0 + len - 14, t0 + len], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const r = Math.max(0, baseR * (1 + 0.08 * Math.sin(local * 0.55) * wob));
  const lead = 22 + 26 * Math.sin(Math.PI * ramp(local, t0, len, EASE.linear));
  const disp = interpolate(local, [t0, t0 + len], [70, 190], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const drop = ramp(local, 0, 7, EASE.overshoot);
  const dropCircle = drop > 0.02 ? `<circle cx="${cx}" cy="${cy}" r="${(22 * drop).toFixed(1)}" fill="white"/>` : '';
  const develop = mix(1.035, 1, ramp(local, t0, len + 2, EASE.out));
  const on = r > 0.5;
  return (
    <>
      {on && <div style={{...masked(maskUrl(cx, cy, r + lead + 130, disp * 1.3, 34, 0.008)), background: '#3a2e22', opacity: 0.16}} />}
      <div style={{...masked(maskUrl(cx, cy, on ? r + lead : 0, disp * 1.08, 3.2, 0.012, dropCircle)), background: INK, opacity: 0.45}} />
      <div style={{...masked(maskUrl(cx, cy, on ? r + lead * 0.45 : 0, disp * 1.03, 1, 0.012, dropCircle)), background: INK, opacity: 0.88}} />
      {on && (
        <div style={masked(maskUrl(cx, cy, r, disp, 0.6))}>
          <div style={{position: 'absolute', inset: 0, transform: `scale(${develop})`, transformOrigin: `${cx}px ${cy}px`}}>{children}</div>
        </div>
      )}
    </>
  );
};
