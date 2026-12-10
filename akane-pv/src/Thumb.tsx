// サムネイル（16:9）。4 つの世界を斜めの帯で並べ、文字は編集で入れる。
import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';
import {C, COMPANY, GRADE, JP} from './config';

const PANELS = [
  {c: 1, s: 3.4},
  {c: 4, s: 3.0},
  {c: 7, s: 3.2},
  {c: 13, s: 2.0},
];

export const Thumb: React.FC = () => {
  const W = 1920;
  const step = W / 4;
  const skew = 160;
  return (
    <AbsoluteFill style={{background: C.ink}}>
      {PANELS.map((p, i) => {
        const x0 = i * step;
        const x1 = (i + 1) * step;
        const clip = `polygon(${x0 + skew / 2}px 0, ${x1 + skew / 2 + 4}px 0, ${x1 - skew / 2 + 4}px 1080px, ${x0 - skew / 2}px 1080px)`;
        return (
          <AbsoluteFill key={i} style={{clipPath: clip}}>
            <OffthreadVideo src={staticFile(`clips/c${p.c}.mp4`)} startFrom={Math.round(p.s * 30)} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: GRADE, transform: `translateX(${(i - 1.5) * step * 0.95}px) scale(1.05)`}} />
          </AbsoluteFill>
        );
      })}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.05) 30%, rgba(0,0,0,0.78) 100%)'}} />
      <AbsoluteFill style={{justifyContent: 'flex-end', padding: '0 90px 84px'}}>
        <div style={{fontFamily: JP, fontWeight: 900, fontSize: 148, color: C.paper, letterSpacing: '-0.01em', lineHeight: 1.05, textShadow: '0 6px 30px rgba(0,0,0,0.6)', whiteSpace: 'nowrap'}}>
          空も。海も。宇宙も。車も。
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 28, marginTop: 26}}>
          <div style={{background: C.akane, color: C.paper, fontFamily: JP, fontWeight: 900, fontSize: 58, padding: '8px 26px', letterSpacing: '0.06em'}}>AI動画制作</div>
          <div style={{fontFamily: JP, fontWeight: 700, fontSize: 50, color: C.paper, letterSpacing: '0.06em', textShadow: '0 3px 14px rgba(0,0,0,0.7)'}}>{COMPANY}</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
