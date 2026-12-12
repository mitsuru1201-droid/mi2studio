// 文字まわり：presents / 字幕（blur-slide）/ 黒場カード（paper-title-card の逐語押印）/ 題字 / 近日公開。
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {EASE, Grain, Vignette, mix, ramp} from './lib/Polish';

export const JP = '"Shippori Mincho B1", serif';
export const EN = '"Cormorant Garamond", serif';
const SHADOW = '0 2px 18px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.6)';
const VERMILION = '#b8342a';

// blur-slide 三通道（y 0.38em→0 / blur 18→0 / opacity）同一カーブ
const blurSlide = (f: number, start: number, dur = 14) => {
  const p = ramp(f, start, dur, EASE.out);
  return {opacity: p, transform: `translateY(${mix(0.38, 0, p)}em)`, filter: `blur(${mix(18, 0, p).toFixed(2)}px)`};
};
const fadeOut = (f: number, end: number, dur = 8) => 1 - ramp(f, end - dur, dur, EASE.swift);

export const Presents: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const out = fadeOut(f, dur, 10);
  const track = mix(0.62, 0.46, ramp(f, 0, dur - 10, EASE.out));
  return (
    <AbsoluteFill style={{background: '#000', alignItems: 'center', justifyContent: 'center', opacity: out}}>
      <div style={{textAlign: 'center', color: '#efe6d2'}}>
        <div style={{fontFamily: EN, fontWeight: 700, fontSize: 72, letterSpacing: `${track}em`, paddingLeft: `${track}em`, ...blurSlide(f, 2, 18)}}>857 STUDIO</div>
        <div style={{fontFamily: EN, fontStyle: 'italic', fontSize: 50, marginTop: 18, color: 'rgba(239,230,210,0.8)', ...blurSlide(f, 10, 18)}}>presents</div>
      </div>
    </AbsoluteFill>
  );
};

// 字幕：読点で改行、和文 80px / 英文 42px、下にだけ薄い暗幕（スマホで読める大きさ）
const Scrim: React.FC<{top: number}> = ({top}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top, height: 520,
    background: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.5) 38%, rgba(0,0,0,0.5) 62%, rgba(0,0,0,0) 100%)'}} />
);
const lines = (jp: string) => jp.split(/(?<=、)/);

export const Caption: React.FC<{dur: number; jp: string; en: string}> = ({dur, jp, en}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: fadeOut(f, dur)}}>
      <Scrim top={1060} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: 1170}}>
        {lines(jp).map((l, i) => (
          <div key={i} style={{fontFamily: JP, fontWeight: 600, fontSize: 80, lineHeight: 1.3, color: '#fff', letterSpacing: '0.05em', whiteSpace: 'nowrap', textShadow: SHADOW, ...blurSlide(f, i * 6)}}>{l}</div>
        ))}
        <div style={{fontFamily: EN, fontWeight: 600, fontSize: 42, letterSpacing: '0.03em', color: 'rgba(255,255,255,0.9)', marginTop: 18, textShadow: SHADOW, ...blurSlide(f, 8)}}>{en}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 画上カード：燃える町の上に暗幕を敷き、句を文節ごとに押印（paper-title-card 系）
export const Card: React.FC<{dur: number; jp: string; en: string}> = ({dur, jp, en}) => {
  const f = useCurrentFrame();
  const scrim = ramp(f, 0, 10, EASE.out);
  return (
    <AbsoluteFill style={{opacity: fadeOut(f, dur, 10)}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 45% at 50% 50%, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.45) 70%, rgba(0,0,0,0.25) 100%)', opacity: scrim}} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        {lines(jp).map((p, i) => {
          const k = ramp(f, 4 + i * 12, 12, EASE.snappy);
          return (
            <div key={i} style={{fontFamily: JP, fontWeight: 800, fontSize: 100, lineHeight: 1.3, color: '#f3ead6', letterSpacing: '0.08em', textShadow: SHADOW,
              opacity: k, transform: `scale(${mix(1.15, 1, k)})`, filter: `blur(${mix(10, 0, k).toFixed(2)}px)`}}>{p}</div>
          );
        })}
        <div style={{fontFamily: EN, fontWeight: 600, fontSize: 46, letterSpacing: '0.04em', color: 'rgba(243,234,214,0.85)', marginTop: 26, textShadow: SHADOW, ...blurSlide(f, 26, 16)}}>{en}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Flash: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background: '#fff4e2', opacity: 1 - ramp(f, 0, dur, EASE.out)}} />;
};

const TITLE = ['墨', '児', '武', '蔵', '之', '助'];
// 題字：和紙＋薄く刷った三つ首の浮世絵、朱の日輪が墨のように広がり、その上に縦書きの題字を一字ずつ押印
export const Title: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const sun = ramp(f, 0, 14, EASE.snappy);
  const settle = mix(1.06, 1, ramp(f, 4, 40, EASE.out));
  const seal = ramp(f, 26, 8, EASE.overshoot);
  const out = fadeOut(f, dur, 10);
  const CH = 186;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 60% at 50% 45%, #f3ead6 0%, #e6dabd 60%, #cdbb94 100%)', opacity: out}}>
      <Img src={staticFile('stills/hydra.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.2, mixBlendMode: 'multiply', filter: 'grayscale(0.6) contrast(1.1)'}} />
      <Grain opacity={0.14} step={100000} freq={0.9} blend="multiply" />
      {/* 朱の日輪 */}
      <div style={{position: 'absolute', left: 540 - 380, top: 780 - 380, width: 760, height: 760, borderRadius: '50%', background: 'radial-gradient(circle, #c23a2c 0%, #b8342a 62%, rgba(184,52,42,0.9) 70%, rgba(184,52,42,0) 72%)',
        transform: `scale(${mix(0.2, 1, sun)})`, opacity: sun}} />
      {/* 縦書き題字 */}
      <div style={{position: 'absolute', left: 540 - CH / 2, top: 210, width: CH, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${settle})`, transformOrigin: '50% 40%'}}>
        {TITLE.map((c, i) => {
          const k = ramp(f, 6 + i * 3, 8, EASE.snappy);
          return (
            <span key={i} style={{fontFamily: JP, fontWeight: 800, fontSize: CH, lineHeight: 1.0, color: '#100d0a', opacity: k,
              transform: `scale(${mix(1.5, 1, k)})`, filter: `blur(${mix(14, 0, k).toFixed(2)}px)`, textShadow: '0 0 1px rgba(16,13,10,0.6)'}}>{c}</span>
          );
        })}
      </div>
      {/* 肩書き：浮世忍（縦） */}
      <div style={{position: 'absolute', left: 540 + CH / 2 + 34, top: 240, writingMode: 'vertical-rl', fontFamily: JP, fontWeight: 800, fontSize: 58, letterSpacing: '0.3em', color: '#16130f', ...blurSlide(f, 20, 14)}}>浮世忍</div>
      {/* 落款 */}
      <div style={{position: 'absolute', left: 540 - CH / 2 - 150, top: 1180, width: 112, height: 112, background: VERMILION, borderRadius: 8, opacity: seal * 0.95,
        transform: `scale(${mix(1.6, 1, seal)}) rotate(-4deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: EN, fontWeight: 700, fontSize: 48, color: '#f3ead6'}}>857</div>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: 1430}}>
        <div style={{fontFamily: EN, fontWeight: 700, fontSize: 60, letterSpacing: '0.3em', paddingLeft: '0.3em', color: '#16130f', ...blurSlide(f, 24, 16)}}>MUSASHINOSUKE</div>
        <div style={{fontFamily: EN, fontWeight: 600, fontSize: 40, letterSpacing: '0.24em', paddingLeft: '0.24em', color: VERMILION, marginTop: 10, ...blurSlide(f, 32, 16)}}>UKIYO NINJA vs. KAIJU</div>
      </AbsoluteFill>
      <Vignette strength={0.38} color="#3a2a14" inner={0.4} />
    </AbsoluteFill>
  );
};

export const Coming: React.FC<{dur: number}> = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: 1330}}>
      <div style={{fontFamily: JP, fontWeight: 800, fontSize: 96, color: '#fff', letterSpacing: '0.3em', paddingLeft: '0.3em', textShadow: SHADOW, ...blurSlide(f, 0, 16)}}>近日公開</div>
      <div style={{fontFamily: EN, fontWeight: 700, fontSize: 44, color: 'rgba(255,255,255,0.92)', letterSpacing: '0.45em', paddingLeft: '0.5em', marginTop: 16, textShadow: SHADOW, ...blurSlide(f, 6, 16)}}>COMING SOON</div>
    </AbsoluteFill>
  );
};
