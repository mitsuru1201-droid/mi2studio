// Waviboy 版（v4）。waviboy/waviboy.md のルールだけで組んだ 15 秒。
// - 全編 2.39:1 の横長の窓（縦の画面の中、上下は黒）
// - 低い露出、冷たい青。暖色はアンバーの車幅灯と赤いテールランプだけ
// - 揺れ・フラッシュ・文字アニメなし。ゆっくりしたカメラと、拍に合わせた素の切り替え
// - 光のにじみ（ハレーション）、うっすらした霞、粒子、わずかなフィルムの揺れ
// - 大きく出す文字は最後の価格だけ。ほかは明朝の小さな字幕
import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/noto-serif-jp/400.css';
import '@fontsource/noto-serif-jp/600.css';
import '@fontsource/oswald/300.css';
import {EASE, Grain, ramp} from './lib/Polish';

export const DURATION_WB = 450;
const W = 1080;
const H = 1920;
const BAND_H = Math.round(W / 2.39); // 452
const BAND_Y = Math.round((H - BAND_H) / 2); // 734
const INK = '#030509';
const SERIF = '"Noto Serif JP", serif';
const THIN = '"Oswald", sans-serif';
const LOOK = 'contrast(1.18) saturate(0.62) brightness(0.62) hue-rotate(-6deg)';

const useFonts = () => {
  const [h] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    Promise.all([
      document.fonts.load('400 40px "Noto Serif JP"', '遠回りして、帰ろう。支払総額万円本体諸費用店舗名お問い合わせはDMへ［］＋'),
      document.fonts.load('600 40px "Noto Serif JP"', '支払総額420.0万円'),
      document.fonts.load('300 40px Oswald', 'JEEP WRANGLER UNLIMITED SAHARA Take the long way home.'),
    ])
      .then(() => continueRender(h))
      .catch(() => continueRender(h));
  }, [h]);
};

// フィルムのわずかな揺れ（決定的）
const weave = (f: number) => ({x: Math.sin(f * 0.71) * 0.8 + Math.sin(f * 1.93) * 0.4, y: Math.cos(f * 0.53) * 0.9});

// 素材を窓の中に置く。素材の (fx,fy) を窓の中心へ。ハレーション用に、ぼかした明るい複製を重ねる
const Media: React.FC<{
  kind: 'video' | 'photo';
  src: string;
  natW: number;
  natH: number;
  fx: number;
  fy: number;
  scale: number;
  from?: number;
  rate?: number;
  look?: string;
}> = ({kind, src, natW, natH, fx, fy, scale, from = 0, rate = 1, look = LOOK}) => {
  const frame = useCurrentFrame();
  const w = W * scale;
  const h = (w * natH) / natW;
  const wv = weave(frame);
  const style = (filter: string): React.CSSProperties => ({
    position: 'absolute',
    width: w,
    height: h,
    left: 540 - fx * w + wv.x,
    top: 960 - fy * h + wv.y,
    filter,
  });
  const el = (filter: string) =>
    kind === 'video' ? (
      <OffthreadVideo src={staticFile(src)} trimBefore={Math.round(from * 30)} playbackRate={rate} muted style={style(filter)} />
    ) : (
      <Img src={staticFile(src)} style={style(filter)} />
    );
  return (
    <AbsoluteFill>
      {el(look)}
      {/* ハレーション：明るい所だけが赤っぽく、柔らかくにじむ */}
      <AbsoluteFill style={{mixBlendMode: 'screen', opacity: 0.32}}>{el('brightness(0.55) contrast(3.2) saturate(0.4) sepia(0.6) hue-rotate(-25deg) blur(18px)')}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// 冷たい色と霞（光源が画面の中にあるように、上からうっすら）
const Atmos: React.FC<{haze?: number}> = ({haze = 1}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill style={{background: '#10284f', mixBlendMode: 'soft-light', opacity: 0.75}} />
    <AbsoluteFill style={{background: '#0d1a33', mixBlendMode: 'multiply', opacity: 0.25}} />
    <AbsoluteFill
      style={{
        top: BAND_Y,
        height: BAND_H,
        background: 'radial-gradient(ellipse at 50% 0%, rgba(150,180,230,0.22), transparent 65%)',
        mixBlendMode: 'screen',
        opacity: haze,
      }}
    />
  </AbsoluteFill>
);

// 窓：上下を黒で切る
const Band: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: BAND_Y, background: INK}} />
    <div style={{position: 'absolute', left: 0, top: BAND_Y + BAND_H, width: W, height: H - BAND_Y - BAND_H, background: INK}} />
  </AbsoluteFill>
);

// 字幕：窓の下に小さく2段（上が明朝、下が細いラテン）
const Subtitle: React.FC<{jp: string; en: string; len: number}> = ({jp, en, len}) => {
  const frame = useCurrentFrame();
  const o = ramp(frame, 8, 14, EASE.out) * (1 - ramp(frame, len - 12, 12, EASE.out));
  return (
    <div style={{position: 'absolute', top: BAND_Y + BAND_H + 54, width: W, textAlign: 'center', opacity: o}}>
      <div style={{fontFamily: SERIF, fontWeight: 400, fontSize: 36, letterSpacing: '0.18em', color: 'rgba(232,238,246,0.92)'}}>{jp}</div>
      <div style={{fontFamily: THIN, fontWeight: 300, fontSize: 24, letterSpacing: '0.12em', color: 'rgba(232,238,246,0.5)', marginTop: 10, fontStyle: 'italic'}}>{en}</div>
    </div>
  );
};

// 黒へ沈んで次へ（最後の切り替えだけ）
const Dip: React.FC<{at: number; dur?: number}> = ({at, dur = 8}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at - dur, at, at + dur], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: INK, opacity: o, pointerEvents: 'none'}} />;
};

const slow = (frame: number, len: number, a: number, b: number) => interpolate(frame, [0, len], [a, b]);

const Shot1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: INK}}>
      <Media kind="video" src="clips/walk2.mp4" natW={1080} natH={1920} fx={0.52} fy={0.4} scale={slow(f, 90, 1.45, 1.55)} from={0.1} rate={0.5} />
      <Atmos />
    </AbsoluteFill>
  );
};
const Shot2: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: INK}}>
      <Media kind="photo" src="photos/badge.jpg" natW={1600} natH={2134} fx={slow(f, 75, 0.66, 0.58)} fy={0.585} scale={1.75} />
      <Atmos />
    </AbsoluteFill>
  );
};
const Shot3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: INK}}>
      <Media kind="video" src="clips/walk2.mp4" natW={1080} natH={1920} fx={0.5} fy={0.5} scale={slow(f, 102, 1.0, 1.04)} from={2.3} rate={0.7} />
      <Atmos />
    </AbsoluteFill>
  );
};
// 拍が入る所：赤いテールランプ。暖色はここで初めて大きく灯る
const Shot4: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: INK}}>
      <Media kind="video" src="clips/walk1.mp4" natW={1080} natH={1920} fx={0.6} fy={0.43} scale={slow(f, 78, 1.25, 1.32)} from={13.2} rate={0.6} look="contrast(1.2) saturate(0.85) brightness(0.6) hue-rotate(-4deg)" />
      <Atmos haze={0.6} />
      <AbsoluteFill
        style={{
          mixBlendMode: 'screen',
          opacity: interpolate(f, [0, 10, 78], [0.3, 0.75, 0.6], {extrapolateRight: 'clamp'}),
          background: 'radial-gradient(ellipse 34% 22% at 41% 34%, rgba(255,60,40,0.42), rgba(255,40,30,0.12) 50%, transparent 75%)',
        }}
      />
    </AbsoluteFill>
  );
};
const EndShot: React.FC = () => {
  const f = useCurrentFrame();
  const a = (s: number) => ramp(f, s, 18, EASE.out);
  return (
    <AbsoluteFill style={{background: INK}}>
      <Media kind="photo" src="photos/rear.jpg" natW={1600} natH={2134} fx={0.5} fy={0.55} scale={slow(f, 105, 1.2, 1.26)} look="contrast(1.2) saturate(0.55) brightness(0.42)" />
      <Atmos haze={0.5} />
    </AbsoluteFill>
  );
};

// 窓の下の価格と店名（黒帯より上の層に描く）
const EndText: React.FC = () => {
  const f = useCurrentFrame();
  const a = (s: number) => ramp(f, s, 18, EASE.out);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: BAND_Y + BAND_H + 70, width: W, textAlign: 'center', color: '#eef2f8'}}>
        <div style={{fontFamily: SERIF, fontWeight: 400, fontSize: 30, letterSpacing: '0.4em', opacity: a(6)}}>支払総額</div>
        <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 96, letterSpacing: '0.06em', marginTop: 8, opacity: a(12)}}>
          420.0<span style={{fontSize: 44, marginLeft: 10}}>万円</span>
        </div>
        <div style={{fontFamily: SERIF, fontWeight: 400, fontSize: 24, letterSpacing: '0.1em', color: 'rgba(238,242,248,0.55)', marginTop: 14, opacity: a(20)}}>
          車両本体価格 398.0万円 ＋ 諸費用 22.0万円
        </div>
        <div style={{fontFamily: SERIF, fontWeight: 400, fontSize: 28, letterSpacing: '0.24em', color: 'rgba(238,242,248,0.85)', marginTop: 120, opacity: a(34)}}>
          ［店舗名］
        </div>
        <div style={{fontFamily: SERIF, fontWeight: 400, fontSize: 22, letterSpacing: '0.2em', color: 'rgba(238,242,248,0.5)', marginTop: 10, opacity: a(40)}}>
          お問い合わせはDMへ
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const JeepWaviboy: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const cuts = [0, 90, 165, 268, 345, 450];
  const topIn = ramp(frame, 14, 20, EASE.out) * (1 - ramp(frame, 330, 14, EASE.out));
  return (
    <AbsoluteFill style={{background: INK}}>
      <Sequence from={cuts[0]} durationInFrames={cuts[1] - cuts[0]}>
        <Shot1 />
      </Sequence>
      <Sequence from={cuts[1]} durationInFrames={cuts[2] - cuts[1]}>
        <Shot2 />
      </Sequence>
      <Sequence from={cuts[2]} durationInFrames={cuts[3] - cuts[2]}>
        <Shot3 />
      </Sequence>
      <Sequence from={cuts[3]} durationInFrames={cuts[4] - cuts[3]}>
        <Shot4 />
      </Sequence>
      <Sequence from={cuts[4]}>
        <EndShot />
      </Sequence>
      <Dip at={cuts[4]} />
      <Grain opacity={0.13} step={2} />
      <Band />
      {/* 窓の上に、車名を小さく */}
      <div style={{position: 'absolute', top: BAND_Y - 70, width: W, textAlign: 'center', fontFamily: THIN, fontWeight: 300, fontSize: 24, letterSpacing: '0.5em', color: 'rgba(232,238,246,0.6)', opacity: topIn}}>
        JEEP WRANGLER UNLIMITED SAHARA
      </div>
      <Sequence from={cuts[4]}>
        <EndText />
      </Sequence>
      <Sequence from={cuts[2]} durationInFrames={cuts[3] - cuts[2]}>
        <Subtitle jp="遠回りして、帰ろう。" en="Take the long way home." len={cuts[3] - cuts[2]} />
      </Sequence>
      <Audio src={staticFile('audio/bgm-wb.wav')} volume={0.85} />
    </AbsoluteFill>
  );
};
