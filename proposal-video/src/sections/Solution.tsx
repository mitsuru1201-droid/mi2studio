// カット3（解決策・18–37秒）。ドラマ制作のイメージ＋導線の図（ドラマ → LINE診断 → 申込）。
//   0–96    857 STUDIO（opening/letterspace-materialize の字間収束）＋「AIショートドラマ」
//   96–168  縦長のスマホ枠の中でドラマが流れる＋「人集めを設計」
//   168–244 ドラマ場面を全画面＋「現場 × 人の気持ち」
//   244–338 見る人の表情＋「私もやってみたい」
//   338–480 導線の図：3 段の階段が音声に合わせて 1 段ずつ上がる
//   439     「撮影不要」を score-slam（全編 3 回の大きな衝撃の 2 回目）
//   558–570 tear-streak で次へ
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, NUM} from '../config';
import {Clip, Cut, Finish, Impact, Kicker, Rise, SnapIn, Tear, Txt, useLayout} from '../Kit';
import {EASE, mix, ramp} from '../lib/Polish';

const BrandOpen: React.FC = () => {
  const frame = useCurrentFrame();
  const {V} = useLayout();
  const p = ramp(frame, 4, 26, EASE.snappy);
  const blur = mix(18, 0, p);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
        <div
          style={{
            fontFamily: NUM,
            fontSize: V ? 230 : 280,
            color: C.paper,
            letterSpacing: `${mix(0.6, 0.04, p)}em`,
            paddingLeft: `${mix(0.6, 0.04, p)}em`,
            lineHeight: 1,
            opacity: p,
            filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
            textShadow: '0 10px 60px rgba(0,0,0,0.6)',
          }}
        >
          857
        </div>
        <Txt size={V ? 46 : 52} weight={700} color={C.amber} tracking={`${mix(1.2, 0.5, p)}em`} style={{opacity: p, textShadow: 'none', paddingLeft: '0.5em'}}>
          STUDIO
        </Txt>
        <div style={{height: 30}} />
        <Rise delay={46}>
          <Txt size={V ? 72 : 84}>AIショートドラマ</Txt>
        </Rise>
      </div>
    </AbsoluteFill>
  );
};

// 縦長のスマホの枠（中身は生成映像。画面の UI や文字は描かない）
const Phone: React.FC<{n: number; start: number; len: number}> = ({n, start, len}) => {
  const frame = useCurrentFrame();
  const {V} = useLayout();
  const p = ramp(frame, 0, 16, EASE.snappy);
  const w = V ? 520 : 470;
  const hgt = w * (16 / 9);
  return (
    <div
      style={{
        width: w,
        height: hgt,
        borderRadius: 44,
        overflow: 'hidden',
        border: '10px solid #15181e',
        boxShadow: `0 40px 120px -20px rgba(0,0,0,0.9), 0 0 0 2px rgba(255,255,255,0.08), 0 0 80px ${C.amber}33`,
        transform: `translateY(${mix(700, 0, p)}px) rotate(${mix(-8, -3, p)}deg)`,
        position: 'relative',
        background: '#000',
      }}
    >
      <AbsoluteFill>
        <Clip n={n} start={start} len={len} push={[1.0, 1.08]} x={0.45} />
      </AbsoluteFill>
    </div>
  );
};

// 導線の階段
const Stairs: React.FC = () => {
  const frame = useCurrentFrame(); // セクション内 338f が 0
  const {V, W} = useLayout();
  const steps = [
    {label: 'ドラマ', at: -8},
    {label: 'LINE診断', at: 2},
    {label: '申込', at: 29},
  ];
  const stepW = V ? 300 : 420;
  const stepH = V ? 170 : 175;
  const x0 = V ? (W - stepW * 3) / 2 : (W - stepW * 3) / 2;
  const base = V ? 1240 : 860;
  // 光の点が階段を上がる（音声の「階段」53f あたりで頂上へ）
  const climb = ramp(frame, 30, 40, EASE.swift);
  const dotX = x0 + stepW * 0.5 + climb * stepW * 2;
  const dotY = base - stepH * (1 + climb * 2) - 40;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: V ? 56 : 120, top: V ? 520 : 170}}>
        <Kicker size={V ? 36 : 34}>集客の階段</Kicker>
      </div>
      {steps.map((s, i) => {
        const pIn = ramp(frame, s.at, 14, EASE.overshoot);
        const lit = ramp(frame, s.at + 6, 10, EASE.out);
        const top = base - stepH * (i + 1);
        const height = stepH * (i + 1);
        return (
          <div key={i} style={{position: 'absolute', left: x0 + i * stepW, top, width: stepW - 14, height, transformOrigin: '50% 100%', transform: `scaleY(${Math.max(0, pIn)})`}}>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: i === 2 ? `linear-gradient(180deg, ${C.amber}, ${C.amberDeep})` : `linear-gradient(180deg, rgba(244,241,234,${0.16 + 0.1 * lit}), rgba(244,241,234,0.04))`,
                borderTop: `6px solid ${i === 2 ? '#ffd9a0' : C.paper}`,
              }}
            />
            <div style={{position: 'absolute', left: 0, right: 0, top: 18, display: 'flex', justifyContent: 'center', opacity: lit}}>
              <Txt size={V ? 52 : 62} color={i === 2 ? C.ink : C.paper} style={{textShadow: 'none'}}>
                {s.label}
              </Txt>
            </div>
            <div style={{position: 'absolute', left: 22, bottom: 12, opacity: lit}}>
              <Txt size={V ? 40 : 44} font={NUM} weight={400} color={i === 2 ? C.ink : C.amber} style={{textShadow: 'none'}}>
                {`STEP ${i + 1}`}
              </Txt>
            </div>
          </div>
        );
      })}
      {frame > 28 && (
        <div
          style={{
            position: 'absolute',
            left: dotX - 18,
            top: dotY - 18,
            width: 36,
            height: 36,
            borderRadius: 18,
            background: '#fff6e6',
            boxShadow: `0 0 30px 10px ${C.amber}aa`,
            opacity: 1 - ramp(frame, 96, 10, EASE.exit),
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const Solution: React.FC = () => {
  const frame = useCurrentFrame();
  const {V} = useLayout();
  const stageDim = ramp(frame, 338, 10, EASE.out);
  return (
    <Tear a={558} b={570}>
      <AbsoluteFill style={{background: C.ink}}>
        <Cut from={0} len={168}>
          <Clip n={9} start={0} len={168} rate={0.75} push={[1.0, 1.35]} dim={frame < 96 ? 0.25 : 0.55} blur={frame < 96 ? 0 : 8} />
        </Cut>
        <Cut from={0} len={96}>
          <BrandOpen />
        </Cut>
        <Cut from={96} len={72}>
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: V ? 'column' : 'row', gap: V ? 50 : 110}}>
            <Phone n={4} start={0} len={72} />
            <div>
              <Rise delay={2}>
                <Txt size={V ? 54 : 60} weight={700} color={C.dim}>
                  AIショートドラマで
                </Txt>
              </Rise>
              <Rise delay={6}>
                <Txt size={V ? 110 : 128}>人集めを</Txt>
              </Rise>
              <Rise delay={12}>
                <Txt size={V ? 110 : 128} color={C.amber}>
                  設計する
                </Txt>
              </Rise>
            </div>
          </AbsoluteFill>
        </Cut>
        <Cut from={168} len={76}>
          <Clip n={4} start={40} len={76} push={[1.08, 1.22]} />
          <AbsoluteFill style={{justifyContent: V ? 'flex-start' : 'center', alignItems: 'flex-start', padding: V ? '520px 56px' : '0 120px'}}>
            <SnapIn delay={0} dir={-1}>
              <div style={{background: 'rgba(7,9,13,0.78)', padding: '22px 36px'}}>
                <Txt size={V ? 96 : 110}>現場</Txt>
                <Rise delay={28}>
                  <Txt size={V ? 72 : 80} color={C.amber}>
                    × 人の気持ち
                  </Txt>
                </Rise>
              </div>
            </SnapIn>
          </AbsoluteFill>
        </Cut>
        <Cut from={244} len={94}>
          <Clip n={5} start={20} len={94} push={[1.05, 1.25]} x={0.5} />
          <AbsoluteFill style={{justifyContent: V ? 'flex-start' : 'center', alignItems: V ? 'center' : 'flex-end', padding: V ? '560px 0' : '0 110px'}}>
            <div style={{background: 'rgba(7,9,13,0.78)', padding: '22px 36px'}}>
              <Rise delay={4}>
                <Txt size={V ? 46 : 50} weight={700} color={C.dim}>
                  見る人の
                </Txt>
              </Rise>
              <Rise delay={13}>
                <Txt size={V ? 86 : 100} color={C.amber}>
                  「私もやってみたい」
                </Txt>
              </Rise>
            </div>
          </AbsoluteFill>
        </Cut>
        <Cut from={338} len={232}>
          <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 70% at 50% 60%, #141a22, ${C.ink} 75%)`, opacity: stageDim}} />
          <Stairs />
          {/* 「撮影不要」：Impact 15f 目＝音声「撮」439f */}
          <Impact delay={439 - 338 - 15} cx={V ? 540 : 1500} cy={V ? 1420 : 230}>
            <div style={{border: `8px solid ${C.amber}`, padding: V ? '14px 30px' : '12px 34px', transform: 'rotate(-6deg)', background: 'rgba(7,9,13,0.85)'}}>
              <Txt size={V ? 96 : 104} color={C.amber} style={{textShadow: 'none'}}>
                撮影不要
              </Txt>
            </div>
          </Impact>
        </Cut>
        <Finish />
      </AbsoluteFill>
    </Tear>
  );
};

export const SOLUTION_SFX = [
  {at: 4, s: 'whoosh', v: 0.45},
  {at: 96, s: 'whoosh', v: 0.5},
  {at: 168, s: 'whoosh', v: 0.45},
  {at: 257, s: 'tick', v: 0.45},
  {at: 330, s: 'tick', v: 0.5},
  {at: 340, s: 'tick', v: 0.5},
  {at: 367, s: 'tick', v: 0.55},
  {at: 410, s: 'riser', v: 0.35},
  {at: 439, s: 'impact', v: 0.8},
  {at: 558, s: 'glitch', v: 0.45},
];
