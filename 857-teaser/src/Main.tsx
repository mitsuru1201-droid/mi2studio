// 857「墨児武蔵之助」ティザー：浮世絵版 × 実写版 の掛け合わせ（縦 1080×1920 / 30fps / 36s）
// 構成（edl.json）：trailer-bumper 速剪フック → presents → 浮世絵で導入 → ink-bleed で実写へ
// → 浮世絵/実写の対句カット → 黒場カード → 主人公のマッチカット → 太鼓の拍に乗せたモンタージュ
// → 白閃 → 黒場静寂 → 題字 → 浮世絵エンドカードから ink-bleed で実写エンドカード → 近日公開。
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Freeze, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/shippori-mincho-b1/600.css';
import '@fontsource/shippori-mincho-b1/800.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/700.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import edl from './edl.json';
import {InkBleed} from './Ink';
import {Caption, Card, Coming, Flash, Presents, Title} from './Type';
import {EASE, Grain, Vignette, mix, ramp} from './lib/Polish';

type Seg = {
  id: string; at: number; dur: number; src: 'live' | 'ukiyo'; from: number; rate?: number; vol: number;
  push?: number[]; crash?: {start: number; len: number; to: number; cx: number; cy: number};
  bleed?: {start: number; len: number; cx: number; cy: number}; freezeAfter?: number;
};
const SEGS = edl.segments as Seg[];

const Clip: React.FC<{s: Seg; bgm: boolean}> = ({s}) => {
  const f = useCurrentFrame();
  const [p0, p1] = s.push ?? [1, 1];
  let scale = mix(p0, p1, Math.min(1, f / s.dur));
  let ox = 0.5, oy = 0.5;
  if (s.crash) {
    const k = ramp(f, s.crash.start, s.crash.len, EASE.snappy);
    scale *= mix(1, s.crash.to, k);
    ox = s.crash.cx; oy = s.crash.cy;
  }
  const video = (
    <OffthreadVideo
      src={staticFile(`clips/${s.src}.mp4`)}
      trimBefore={Math.round(s.from * 30)}
      playbackRate={s.rate ?? 1}
      volume={s.vol}
      style={{width: '100%', height: '100%', objectFit: 'cover'}}
    />
  );
  const body = (
    <AbsoluteFill style={{transform: `scale(${scale})`, transformOrigin: `${ox * 100}% ${oy * 100}%`}}>
      {s.freezeAfter ? <Freeze frame={s.freezeAfter} active={(fr) => fr >= s.freezeAfter!}>{video}</Freeze> : video}
    </AbsoluteFill>
  );
  if (s.bleed) {
    return (
      <InkBleed local={f - s.bleed.start} len={s.bleed.len} cx={s.bleed.cx} cy={s.bleed.cy}>
        {body}
      </InkBleed>
    );
  }
  return body;
};

const TEXT: Record<string, React.FC<any>> = {presents: Presents, caption: Caption, card: Card, flash: Flash, title: Title, coming: Coming};

const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([
      document.fonts.load('600 60px "Shippori Mincho B1"', '墨児武蔵之助浮世忍それは一枚の絵から始まった現実になひとりが立上るる近日公開'),
      document.fonts.load('800 60px "Shippori Mincho B1"', '墨児武蔵之助近日公開浮世忍ひとりの忍が立ち上がる'),
      document.fonts.load('600 40px "Cormorant Garamond"', 'MUSASHINOSUKE 857'),
      document.fonts.load('italic 500 40px "Cormorant Garamond"', 'presents'),
    ]).then(() => document.fonts.ready).then(() => continueRender(h));
  }, [h]);
};

export const Teaser: React.FC<{bgm: boolean}> = ({bgm}) => {
  useFonts();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {SEGS.map((s) => (
        <Sequence key={s.id} from={s.at} durationInFrames={s.dur} name={s.id}>
          <Clip s={s} bgm={bgm} />
        </Sequence>
      ))}
      {/* 全編共通の質感：同じカメラで撮ったように暗角 + 粒子を揃える */}
      <Vignette strength={0.32} color="#07080c" inner={0.5} />
      <Grain opacity={0.07} blend="soft-light" />
      {edl.texts.map((t, i) => {
        const C = TEXT[t.kind];
        return (
          <Sequence key={i} from={t.at} durationInFrames={t.dur} name={`${t.kind}-${i}`}>
            <C {...t} />
          </Sequence>
        );
      })}
      {bgm && <Audio src={staticFile('audio/score.wav')} volume={0.9} />}
    </AbsoluteFill>
  );
};
