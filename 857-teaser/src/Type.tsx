// 文字まわり：presents / 字幕（blur-slide）/ 黒場カード（paper-title-card の逐語押印）/ 題字 / 近日公開。
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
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
        <div style={{fontFamily: EN, fontWeight: 600, fontSize: 44, letterSpacing: `${track}em`, paddingLeft: `${track}em`, ...blurSlide(f, 2, 18)}}>857 STUDIO</div>
        <div style={{fontFamily: EN, fontStyle: 'italic', fontSize: 34, marginTop: 18, color: 'rgba(239,230,210,0.7)', ...blurSlide(f, 10, 18)}}>presents</div>
      </div>
    </AbsoluteFill>
  );
};

export const Caption: React.FC<{dur: number; jp: string; en: string}> = ({dur, jp, en}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: 1290, opacity: fadeOut(f, dur)}}>
      <div style={{fontFamily: JP, fontWeight: 600, fontSize: 56, color: '#fff', letterSpacing: '0.05em', whiteSpace: 'nowrap', textShadow: SHADOW, ...blurSlide(f, 0)}}>{jp}</div>
      <div style={{fontFamily: EN, fontStyle: 'italic', fontWeight: 500, fontSize: 34, color: 'rgba(255,255,255,0.82)', marginTop: 14, textShadow: SHADOW, ...blurSlide(f, 5)}}>{en}</div>
    </AbsoluteFill>
  );
};

// 黒場カード：句を文節ごとに押印（paper-title-card 系）、英語は後追い
export const Card: React.FC<{dur: number; jp: string; en: string}> = ({dur, jp, en}) => {
  const f = useCurrentFrame();
  const parts = jp.split(/(?<=、)/);
  return (
    <AbsoluteFill style={{background: '#000', alignItems: 'center', justifyContent: 'center', opacity: fadeOut(f, dur, 10)}}>
      <div style={{display: 'flex', fontFamily: JP, fontWeight: 600, fontSize: 70, color: '#efe6d2', letterSpacing: '0.08em'}}>
        {parts.map((p, i) => {
          const s = 4 + i * 12;
          const k = ramp(f, s, 12, EASE.snappy);
          return (
            <span key={i} style={{opacity: k, display: 'inline-block', transform: `scale(${mix(1.12, 1, k)})`, filter: `blur(${mix(10, 0, k).toFixed(2)}px)`}}>
              {p}
            </span>
          );
        })}
      </div>
      <div style={{fontFamily: EN, fontStyle: 'italic', fontSize: 36, color: 'rgba(239,230,210,0.62)', marginTop: 26, ...blurSlide(f, 26, 16)}}>{en}</div>
    </AbsoluteFill>
  );
};

export const Flash: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background: '#fff', opacity: 1 - ramp(f, 0, dur, EASE.out)}} />;
};

const TITLE = ['墨', '児', '武', '蔵', '之', '助'];
export const Title: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const track = mix(0.2, 0.04, ramp(f, 0, 50, EASE.out));
  const seal = ramp(f, 30, 8, EASE.overshoot);
  const out = fadeOut(f, dur, 10);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 60% at 50% 45%, #f3ead6 0%, #e6dabd 60%, #cdbb94 100%)', opacity: out}}>
      <Grain opacity={0.12} step={100000} freq={0.9} blend="multiply" />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{fontFamily: JP, fontWeight: 600, fontSize: 34, color: VERMILION, letterSpacing: '0.5em', paddingLeft: '0.5em', ...blurSlide(f, 2, 14)}}>浮世忍</div>
        <div style={{display: 'flex', marginTop: 30, fontFamily: JP, fontWeight: 800, fontSize: 150, color: '#16130f', letterSpacing: `${track}em`, paddingLeft: `${track}em`}}>
          {TITLE.map((c, i) => {
            const k = ramp(f, 4 + i * 3, 9, EASE.snappy);
            return (
              <span key={i} style={{display: 'inline-block', opacity: k, transform: `scale(${mix(1.25, 1, k)})`, filter: `blur(${mix(12, 0, k).toFixed(2)}px)`}}>
                {c}
              </span>
            );
          })}
        </div>
        <div style={{display: 'flex', alignItems: 'center', marginTop: 34, gap: 26, ...blurSlide(f, 24, 16)}}>
          <div style={{width: 90, height: 2, background: '#16130f', opacity: 0.5}} />
          <div style={{fontFamily: EN, fontWeight: 600, fontSize: 40, letterSpacing: '0.34em', paddingLeft: '0.34em', color: '#16130f'}}>MUSASHINOSUKE</div>
          <div style={{width: 90, height: 2, background: '#16130f', opacity: 0.5}} />
        </div>
        <div style={{fontFamily: EN, fontStyle: 'italic', fontSize: 34, color: 'rgba(22,19,15,0.65)', marginTop: 18, ...blurSlide(f, 32, 16)}}>Ukiyo Ninja vs. Kaiju</div>
      </AbsoluteFill>
      {/* 落款：朱の角印 */}
      <div style={{position: 'absolute', left: 820, top: 1190, width: 92, height: 92, background: VERMILION, borderRadius: 6, opacity: seal * 0.92,
        transform: `scale(${mix(1.6, 1, seal)}) rotate(-4deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: EN, fontWeight: 700, fontSize: 40, color: '#f3ead6'}}>857</div>
      <Vignette strength={0.35} color="#3a2a14" inner={0.4} />
    </AbsoluteFill>
  );
};

export const Coming: React.FC<{dur: number}> = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: 1330}}>
      <div style={{fontFamily: JP, fontWeight: 800, fontSize: 76, color: '#fff', letterSpacing: '0.3em', paddingLeft: '0.3em', textShadow: SHADOW, ...blurSlide(f, 0, 16)}}>近日公開</div>
      <div style={{fontFamily: EN, fontWeight: 600, fontSize: 34, color: 'rgba(255,255,255,0.85)', letterSpacing: '0.5em', paddingLeft: '0.5em', marginTop: 16, textShadow: SHADOW, ...blurSlide(f, 6, 16)}}>COMING SOON</div>
    </AbsoluteFill>
  );
};
