// 本編（16:9・70秒）と縦版（9:16・約30秒）。セクションを並べ、ナレーション・BGM・効果音・字幕を重ねる。
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile} from 'remotion';
import {C, MAIN, MAIN_DURATION, VERT, VERT_DURATION, VO_LEN, VO_OFFSET} from './config';
import {CUES} from './captions';
import {Bug, Subtitles} from './Kit';
import {Hook} from './sections/Hook';
import {Problem, PROBLEM_SFX} from './sections/Problem';
import {Solution, SOLUTION_SFX} from './sections/Solution';
import {Results, resultsSfx} from './sections/Results';
import {Cta, ctaSfx} from './sections/Cta';

type Key = keyof typeof VO_OFFSET;
type Sfx = {at: number; s: string; v: number};
const VO_FILE: Record<Key, string> = {hook: 'c1', problem: 'c2', solution: 'c3', results: 'c4', cta: 'c5'};

const HOOK_SFX: Sfx[] = [
  {at: 0, s: 'impact', v: 0.4},
  {at: 26, s: 'whoosh', v: 0.5},
  {at: 38, s: 'whoosh', v: 0.55},
  {at: 77, s: 'whoosh', v: 0.5},
  {at: 140, s: 'glitch', v: 0.4},
];

type Part = {key: Key; from: number; len: number; el: React.ReactNode; sfx: Sfx[]};

const Track: React.FC<{parts: Part[]; duration: number; bgm: boolean}> = ({parts, duration, bgm}) => {
  // ナレーションのある区間（全体フレーム）
  const voRanges = parts.map((p) => [p.from + VO_OFFSET[p.key], p.from + VO_OFFSET[p.key] + VO_LEN[p.key]] as const);
  const cues = parts.flatMap((p) =>
    CUES[p.key].map((c) => ({from: p.from + VO_OFFSET[p.key] + Math.round(c.t0 * 30), to: p.from + VO_OFFSET[p.key] + Math.round(c.t1 * 30) + 6, text: c.text})),
  );
  // 字幕の切れ目：次の字幕が始まる前に必ず消す
  for (let i = 0; i < cues.length - 1; i++) cues[i].to = Math.min(cues[i].to, cues[i + 1].from);

  const bgmVolume = (f: number) => {
    // ナレーション中は下げる（ナレーション＞BGM）。前後 8f でなだらかに。
    let duck = 0;
    for (const [a, b] of voRanges) duck = Math.max(duck, interpolate(f, [a - 8, a, b, b + 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
    const base = interpolate(duck, [0, 1], [0.32, 0.1]);
    const fade = interpolate(f, [0, 6, duration - 30, duration], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return base * fade;
  };

  return (
    <AbsoluteFill style={{background: C.ink}}>
      {parts.map((p) => (
        <Sequence key={p.key} from={p.from} durationInFrames={p.len} name={p.key}>
          {p.el}
          <Sequence from={VO_OFFSET[p.key]} name={`vo-${p.key}`}>
            <Audio src={staticFile(`audio/vo/${VO_FILE[p.key]}.mp3`)} volume={1} />
          </Sequence>
          {p.sfx.map((x, i) => (
            <Sequence key={i} from={x.at} durationInFrames={40} name={`sfx-${x.s}`}>
              <Audio src={staticFile(`audio/sfx/${x.s}.wav`)} volume={x.v * 0.6} />
            </Sequence>
          ))}
        </Sequence>
      ))}
      {bgm && <Audio src={staticFile('audio/bgm.mp3')} volume={bgmVolume} />}
      <Bug />
      <Subtitles cues={cues} />
    </AbsoluteFill>
  );
};

export const MainVideo: React.FC<{bgm?: boolean}> = ({bgm = true}) => (
  <Track
    bgm={bgm}
    duration={MAIN_DURATION}
    parts={[
      {key: 'hook', ...MAIN.hook, el: <Hook />, sfx: HOOK_SFX},
      {key: 'problem', ...MAIN.problem, el: <Problem />, sfx: PROBLEM_SFX},
      {key: 'solution', ...MAIN.solution, el: <Solution />, sfx: SOLUTION_SFX},
      {key: 'results', ...MAIN.results, el: <Results len={MAIN.results.len} />, sfx: resultsSfx(MAIN.results.len)},
      {key: 'cta', ...MAIN.cta, el: <Cta len={MAIN.cta.len} />, sfx: ctaSfx()},
    ]}
  />
);

export const VerticalVideo: React.FC<{bgm?: boolean}> = ({bgm = true}) => (
  <Track
    bgm={bgm}
    duration={VERT_DURATION}
    parts={[
      {key: 'hook', ...VERT.hook, el: <Hook />, sfx: HOOK_SFX},
      {key: 'results', ...VERT.results, el: <Results len={VERT.results.len} />, sfx: resultsSfx(VERT.results.len)},
      {key: 'cta', ...VERT.cta, el: <Cta len={VERT.cta.len} />, sfx: ctaSfx()},
    ]}
  />
);
