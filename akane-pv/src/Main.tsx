// 本編（16:9・45.5秒）と縦版（9:16・30.2秒）。タイムラインはすべて「拍」で書く（1 拍 = 0.4616 秒）。
// 構成（本編）：
//   拍 0–7    空        雲を突き抜けて上昇（音楽がドンと入る）
//   拍 7–22   空→海     「空も。」→ 雲の切れ間へ急降下 → 海面へ突入 →「海も。」
//   拍 22–39  海→宇宙   光の水面へ回転上昇 → 白い閃光で星の流れへ →「宇宙も。」
//   拍 39–62  宇宙→車   大気圏へ急降下 → 海岸線の道 →「車も。」多彩なアングル
//   拍 62–64  音楽の切れ目：文字「ぜんぶ、」の窓の中で世界が切り替わる
//   拍 64–83  2 回目のドロップ：「ぜんぶ、映像にできる。」高速モンタージュ
//   拍 83–92  全世界のコラージュ「撮影では届かない映像を。」→ 中心へ吸い込み
//   拍 92–    最後のキックで白閃 → ロゴ＋社名
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {C, bf} from './config';
import {Montage, Shot} from './Shots';
import {Collage, LogoEnd, MaskWord, Slam} from './Type';
import {Grain, Vignette} from './lib/Polish';

// ───────── 本編のカット表 ─────────
export const MAIN_SHOTS: Shot[] = [
  // 空
  {c: 1, b: 0, e: 4, s: 2.25, r: 0.95, p: [1.0, 1.16]},
  {c: 2, b: 4, e: 7, s: 0, r: 1.0, t: 'roll'},
  {c: 2, b: 7, e: 10, s: 0.7, r: 0.5, t: 'zoom', flip: true, p: [1.05, 1.3]},
  // 海
  {c: 3, b: 10, e: 13, s: 0.6, r: 1.3, t: 'zoom'},
  {c: 3, b: 13, e: 15, s: 2.6, r: 1.2, t: 'cut'},
  {c: 4, b: 15, e: 18, s: 0.4, r: 1.3, t: 'whipL'},
  {c: 4, b: 18, e: 20, s: 2.6, r: 1.2, t: 'zoom'},
  {c: 5, b: 20, e: 22, s: 1.7, r: 1.5, t: 'roll'},
  // 宇宙
  {c: 6, b: 22, e: 25, s: 0.8, r: 1.4, t: 'flash'},
  {c: 6, b: 25, e: 27, s: 2.7, r: 1.2, t: 'zoom'},
  {c: 7, b: 27, e: 30, s: 0, r: 1.25, t: 'whipR'},
  {c: 7, b: 30, e: 32, s: 2.5, r: 1.0, t: 'cut'},
  {c: 22, b: 32, e: 35, s: 0.5, r: 1.2, t: 'roll', p: [1.0, 1.18]},
  {c: 9, b: 35, e: 39, s: 0.2, r: 0.9, t: 'zoom', p: [1.0, 1.35]},
  // 車
  {c: 10, b: 39, e: 42, s: 0.5, r: 1.2, t: 'roll'},
  {c: 11, b: 42, e: 44, s: 0, r: 1.2, t: 'whipL'},
  {c: 11, b: 44, e: 46, s: 2.4, r: 1.2, t: 'cut'},
  {c: 12, b: 46, e: 49, s: 0.3, r: 1.0, t: 'zoom'},
  {c: 13, b: 49, e: 52, s: 0.6, r: 1.2, t: 'whipR'},
  {c: 10, b: 52, e: 54, s: 2.6, r: 1.2, t: 'rollR'},
  {c: 13, b: 54, e: 56, s: 2.5, r: 1.0, t: 'whipL'},
  {c: 11, b: 56, e: 58, s: 1.2, r: 1.4, t: 'whipL'},
  {c: 12, b: 58, e: 60, s: 2.4, r: 1.4, t: 'zoom'},
  {c: 13, b: 60, e: 62, s: 1.6, r: 0.55, t: 'cut'}, // スローに落として、切れ目へ
  // 拍 62–64 は MaskWord
  // 2 回目のドロップ：ぜんぶ
  {c: 14, b: 64, e: 66, s: 0.6, r: 1.3, t: 'cut'},
  {c: 15, b: 66, e: 67, s: 2.9, r: 1.0, t: 'whipL'},
  {c: 16, b: 67, e: 69, s: 0.6, r: 1.0, t: 'zoom'},
  {c: 17, b: 69, e: 71, s: 2.0, r: 1.0, t: 'whipR'},
  {c: 18, b: 71, e: 72, s: 0.5, r: 1.3, t: 'roll'},
  {c: 19, b: 72, e: 74, s: 0, r: 1.5, t: 'zoom'},
  {c: 19, b: 74, e: 75, s: 3.2, r: 1.0, t: 'flash'},
  {c: 20, b: 75, e: 77, s: 2.1, r: 1.0, t: 'whipL'},
  {c: 15, b: 77, e: 78, s: 0, r: 1.6, t: 'zoom'},
  {c: 14, b: 78, e: 79, s: 2.4, r: 1.3, t: 'rollR'},
  {c: 4, b: 79, e: 80, s: 3.0, r: 1.0, t: 'whipU'},
  {c: 7, b: 80, e: 81, s: 1.4, r: 1.0, t: 'whipR'},
  {c: 13, b: 81, e: 82, s: 1.9, r: 1.0, t: 'whipL'},
  {c: 1, b: 82, e: 83, s: 3.0, r: 1.0, t: 'zoom'},
];

const COLLAGE_CLIPS = [1, 4, 7, 13, 16, 17, 6, 11, 14, 15, 18, 20, 3, 22, 12, 19, 9, 5, 10, 2];

// テロップ（表の文言のみ）
const Word: React.FC<{b: number; e: number; children: React.ReactNode}> = ({b, e, children}) => (
  <Sequence from={bf(b)} durationInFrames={bf(e) - bf(b)} layout="none">
    {children}
  </Sequence>
);

// テロップの下に敷く薄い暗がり（文字を読ませるため、映像は消さない）
const Scrim: React.FC<{b: number; e: number}> = ({b, e}) => (
  <Sequence from={bf(b)} durationInFrames={bf(e) - bf(b)} layout="none">
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 42% at 50% 50%, rgba(0,0,0,0.42), rgba(0,0,0,0) 100%)'}} />
  </Sequence>
);

// ───────── 効果音（すべて scripts/make-sfx.py の自作音）─────────
type Sfx = {b: number; f: string; v: number; pre?: number};
const MAIN_SFX: Sfx[] = [
  {b: 0, f: 'impact', v: 0.55},
  {b: 7, f: 'whoosh', v: 0.5, pre: 6},
  {b: 10, f: 'whoosh', v: 0.6, pre: 6},
  {b: 15, f: 'whoosh', v: 0.5, pre: 6},
  {b: 22, f: 'riser', v: 0.35, pre: 22},
  {b: 27, f: 'whoosh', v: 0.5, pre: 6},
  {b: 32, f: 'whoosh', v: 0.45, pre: 6},
  {b: 35, f: 'whoosh', v: 0.55, pre: 6},
  {b: 39, f: 'impact', v: 0.4},
  {b: 42, f: 'whoosh', v: 0.45, pre: 6},
  {b: 49, f: 'whoosh', v: 0.45, pre: 6},
  {b: 54, f: 'whoosh', v: 0.4, pre: 6},
  {b: 62, f: 'riser', v: 0.45, pre: 0},
  {b: 64, f: 'impact', v: 0.6},
  {b: 83, f: 'glitch', v: 0.3},
  {b: 92, f: 'impact', v: 0.7},
];
const SfxTrack: React.FC<{list: Sfx[]}> = ({list}) => (
  <>
    {list.map((s, i) => (
      <Sequence key={i} from={Math.max(0, bf(s.b) - (s.pre ?? 0))} layout="none">
        <Audio src={staticFile(`audio/sfx/${s.f}.wav`)} volume={s.v} />
      </Sequence>
    ))}
  </>
);

const Finish: React.FC = () => (
  <>
    <Vignette strength={0.38} inner={0.55} color="#020306" />
    <Grain opacity={0.06} blend="soft-light" />
  </>
);

export const MainVideo: React.FC<{bgm: boolean}> = ({bgm}) => (
  <AbsoluteFill style={{background: C.ink}}>
    <Montage shots={MAIN_SHOTS} />
    {/* 拍 62–64：文字の窓 */}
    <Sequence from={bf(62)} durationInFrames={bf(64) - bf(62) + 2} layout="none">
      <MaskWord word="ぜんぶ、" size={520} clips={[16, 7, 13, 17, 4, 19, 14]} every={4} expandAt={bf(64) - bf(62) - 8} />
    </Sequence>
    {/* 拍 83–92：コラージュ */}
    <Sequence from={bf(83)} durationInFrames={bf(92) - bf(83)} layout="none">
      <Collage clips={COLLAGE_CLIPS} cols={5} rows={4} collapseAt={bf(90.5) - bf(83)} len={bf(92) - bf(83)} />
    </Sequence>
    <Finish />
    {/* テロップ */}
    <Scrim b={7} e={10} />
    <Word b={7} e={10}><Slam text="空も。" len={bf(10) - bf(7)} size={300} exit="zoom" /></Word>
    <Scrim b={12} e={21} />
    <Word b={12} e={21}><Slam text="海も。" len={bf(21) - bf(12)} size={300} exit="U" /></Word>
    <Scrim b={24} e={31} />
    <Word b={24} e={31}><Slam text="宇宙も。" len={bf(31) - bf(24)} size={280} exit="R" /></Word>
    <Scrim b={39} e={46} />
    <Word b={39} e={46}><Slam text="車も。" len={bf(46) - bf(39)} size={300} exit="L" /></Word>
    <Scrim b={64} e={76} />
    <Word b={64} e={76}><Slam text="ぜんぶ、" len={bf(76) - bf(64)} size={210} y={0.36} exit="L" accentLast={false} /></Word>
    <Word b={65} e={76}><Slam text="映像にできる。" len={bf(76) - bf(65)} size={190} y={0.63} exit="R" stagger={2} /></Word>
    <Sequence from={bf(84)} durationInFrames={bf(90.5) - bf(84)} layout="none">
      <AbsoluteFill style={{background: 'rgba(5,6,8,0.5)'}} />
    </Sequence>
    <Word b={84} e={90.5}><Slam text="撮影では届かない映像を。" len={bf(90.5) - bf(84)} size={130} exit="zoom" stagger={1} /></Word>
    {/* 締め */}
    <Sequence from={bf(92)} layout="none">
      <LogoEnd len={1365 - bf(92)} />
    </Sequence>
    {/* 音 */}
    {bgm && <Audio src={staticFile('audio/bgm.wav')} volume={0.9} />}
    <SfxTrack list={MAIN_SFX} />
  </AbsoluteFill>
);

// ───────── 縦版（9:16・約30秒）：本編の見せ場だけを再編集 ─────────
// 音楽：本編と同じ曲の拍 0–32 → 切れ目を含む 4 拍 → 2 回目のドロップ以降（拍 36 から）
export const VERT_SHOTS: Shot[] = [
  {c: 1, b: 0, e: 4, s: 2.25, r: 0.95, p: [1.0, 1.16], x: 0.5},
  {c: 2, b: 4, e: 6, s: 0, r: 1.4, t: 'roll', x: 0.55},
  {c: 2, b: 6, e: 8, s: 0.7, r: 0.6, t: 'zoom', x: 0.5, flip: true, p: [1.05, 1.3]},
  {c: 3, b: 8, e: 10, s: 1.4, r: 1.4, t: 'zoom', x: 0.5},
  {c: 4, b: 10, e: 12, s: 0.4, r: 1.3, t: 'whipU', x: 0.42},
  {c: 4, b: 12, e: 14, s: 2.6, r: 1.2, t: 'zoom', x: 0.45},
  {c: 5, b: 14, e: 16, s: 1.7, r: 1.5, t: 'roll', x: 0.55},
  {c: 6, b: 16, e: 18, s: 0.8, r: 1.4, t: 'flash', x: 0.5},
  {c: 7, b: 18, e: 20, s: 0.6, r: 1.25, t: 'whipU', x: 0.45},
  {c: 22, b: 20, e: 22, s: 0.5, r: 1.2, t: 'roll', x: 0.43},
  {c: 9, b: 22, e: 25, s: 0.2, r: 1.0, t: 'zoom', x: 0.55, p: [1.0, 1.35]},
  {c: 10, b: 25, e: 27, s: 0.5, r: 1.2, t: 'roll', x: 0.5},
  {c: 11, b: 27, e: 29, s: 0.2, r: 1.2, t: 'whipL', x: 0.62},
  {c: 13, b: 29, e: 31, s: 0.9, r: 1.2, t: 'whipR', x: 0.55},
  {c: 12, b: 31, e: 33, s: 0.3, r: 1.0, t: 'zoom', x: 0.5},
  {c: 13, b: 33, e: 34, s: 2.4, r: 1.0, t: 'whipL', x: 0.7},
  // 拍 34–36 は MaskWord
  {c: 14, b: 36, e: 38, s: 0.6, r: 1.3, t: 'cut', x: 0.5},
  {c: 15, b: 38, e: 39, s: 2.9, r: 1.0, t: 'whipL', x: 0.6},
  {c: 16, b: 39, e: 41, s: 0.6, r: 1.0, t: 'zoom', x: 0.4},
  {c: 17, b: 41, e: 43, s: 2.0, r: 1.0, t: 'whipR', x: 0.5},
  {c: 18, b: 43, e: 44, s: 0.5, r: 1.3, t: 'roll', x: 0.5},
  {c: 19, b: 44, e: 45, s: 3.2, r: 1.0, t: 'flash', x: 0.5},
  {c: 20, b: 45, e: 47, s: 2.1, r: 1.0, t: 'whipL', x: 0.5},
  {c: 1, b: 47, e: 48, s: 3.0, r: 1.0, t: 'zoom', x: 0.5},
];
const VERT_SFX: Sfx[] = [
  {b: 0, f: 'impact', v: 0.55},
  {b: 4, f: 'whoosh', v: 0.5, pre: 6},
  {b: 8, f: 'whoosh', v: 0.55, pre: 6},
  {b: 16, f: 'riser', v: 0.3, pre: 20},
  {b: 22, f: 'whoosh', v: 0.5, pre: 6},
  {b: 25, f: 'impact', v: 0.4},
  {b: 34, f: 'riser', v: 0.45, pre: 0},
  {b: 36, f: 'impact', v: 0.6},
  {b: 48, f: 'glitch', v: 0.3},
  {b: 60, f: 'impact', v: 0.7},
];

export const VerticalVideo: React.FC<{bgm: boolean}> = ({bgm}) => (
  <AbsoluteFill style={{background: C.ink}}>
    <Montage shots={VERT_SHOTS} />
    <Sequence from={bf(34)} durationInFrames={bf(36) - bf(34) + 2} layout="none">
      <MaskWord word="ぜんぶ、" size={250} clips={[16, 7, 13, 17, 4, 19, 14]} every={4} expandAt={bf(36) - bf(34) - 8} />
    </Sequence>
    <Sequence from={bf(48)} durationInFrames={bf(60) - bf(48)} layout="none">
      <Collage clips={COLLAGE_CLIPS} cols={3} rows={5} collapseAt={bf(58.5) - bf(48)} len={bf(60) - bf(48)} />
    </Sequence>
    <Finish />
    <Scrim b={4} e={8} />
    <Word b={4} e={8}><Slam text="空も。" len={bf(8) - bf(4)} size={250} exit="zoom" /></Word>
    <Scrim b={10} e={15} />
    <Word b={10} e={15}><Slam text="海も。" len={bf(15) - bf(10)} size={250} exit="U" /></Word>
    <Scrim b={16} e={22} />
    <Word b={16} e={22}><Slam text="宇宙も。" len={bf(22) - bf(16)} size={230} exit="R" /></Word>
    <Scrim b={25} e={31} />
    <Word b={25} e={31}><Slam text="車も。" len={bf(31) - bf(25)} size={250} exit="L" /></Word>
    <Scrim b={36} e={46} />
    <Word b={36} e={46}><Slam text="ぜんぶ、" len={bf(46) - bf(36)} size={170} y={0.42} exit="L" accentLast={false} /></Word>
    <Word b={37} e={46}><Slam text="映像にできる。" len={bf(46) - bf(37)} size={135} y={0.56} exit="R" /></Word>
    <Sequence from={bf(49)} durationInFrames={bf(58.5) - bf(49)} layout="none">
      <AbsoluteFill style={{background: 'rgba(5,6,8,0.5)'}} />
    </Sequence>
    <Word b={49} e={58.5}><Slam text="撮影では届かない" len={bf(58.5) - bf(49)} size={112} y={0.45} exit="zoom" stagger={1} accentLast={false} /></Word>
    <Word b={49.5} e={58.5}><Slam text="映像を。" len={bf(58.5) - bf(49.5)} size={150} y={0.56} exit="zoom" stagger={2} /></Word>
    <Sequence from={bf(60)} layout="none">
      <LogoEnd len={906 - bf(60)} />
    </Sequence>
    {bgm && <Audio src={staticFile('audio/bgm-vertical.wav')} volume={0.9} />}
    <SfxTrack list={VERT_SFX} />
  </AbsoluteFill>
);
