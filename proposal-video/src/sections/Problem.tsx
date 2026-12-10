// カット2（課題・5–18秒）。課題を 3 つのテロップで順に出す。
//   0–108   01 申込が増えない（悩む講座の主宰者 → 空席）
//   108–221 02 続かない／伸びない（スマホを流す手元 → 悩む顔）
//   221–390 03 一番重い課題は「集客」：score-slam（全編 3 回の大きな衝撃の 1 回目）
//   378–390 tear-streak で次のセクションへ
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C} from '../config';
import {Clip, CrashZoom, Cut, Finish, Impact, Kicker, Rise, SnapIn, Tear, Txt, useLayout} from '../Kit';
import {EASE, ramp} from '../lib/Polish';

const Num: React.FC<{n: string}> = ({n}) => {
  const {V} = useLayout();
  return (
    <Txt size={V ? 120 : 140} font={'"Anton", sans-serif'} weight={400} color={C.amber} tracking="0" style={{lineHeight: 0.9, textShadow: 'none'}}>
      {n}
    </Txt>
  );
};

const Card: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {V} = useLayout();
  return <div style={{background: 'rgba(7,9,13,0.8)', padding: V ? '24px 32px' : '26px 40px', display: 'flex', gap: 28, alignItems: 'center'}}>{children}</div>;
};

export const Problem: React.FC = () => {
  const frame = useCurrentFrame();
  const {V} = useLayout();
  const big = V ? 92 : 104;
  const small = V ? 40 : 42;
  const left: React.CSSProperties = V
    ? {position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center'}
    : {position: 'absolute', left: 120, top: 300};

  // 03 の背景が暗くなる量
  const dark = ramp(frame, 221, 12, EASE.out);
  return (
    <Tear a={378} b={390}>
      <AbsoluteFill style={{background: C.ink}}>
        {/* ── 映像（1.5〜2 秒ごとに切る）── */}
        <Cut from={0} len={56}>
          <CrashZoom at={26} z={1.5} ox={50} oy={40}>
            <Clip n={2} start={0} len={56} push={[1.05, 1.0]} />
          </CrashZoom>
        </Cut>
        <Cut from={56} len={52}>
          <Clip n={1} start={60} len={52} push={[1.2, 1.32]} x={0.3} />
        </Cut>
        <Cut from={108} len={58}>
          <Clip n={3} start={20} len={58} push={[1.0, 1.15]} x={0.55} />
        </Cut>
        <Cut from={166} len={55}>
          <Clip n={2} start={60} len={55} push={[1.18, 1.05]} x={0.6} />
        </Cut>
        <Cut from={221} len={169}>
          <Clip n={1} start={80} len={169} push={[1.3, 1.45]} dim={0.35 + 0.3 * dark} blur={6 * dark} />
        </Cut>

        {/* ── 01 ── */}
        <Cut from={8} len={100}>
          <div style={left}>
            <SnapIn delay={0} dir={-1} out={92}>
              <Card>
                <Num n="01" />
                <div>
                  <Rise delay={8}>
                    <Txt size={small} weight={700} color={C.dim}>
                      広告費をかけても
                    </Txt>
                  </Rise>
                  <Rise delay={46}>
                    <Txt size={big}>申込が増えない</Txt>
                  </Rise>
                </div>
              </Card>
            </SnapIn>
          </div>
        </Cut>

        {/* ── 02 ── */}
        <Cut from={108} len={113}>
          <div style={left}>
            <SnapIn delay={0} dir={1} out={106}>
              <Card>
                <Num n="02" />
                <div>
                  <Rise delay={6}>
                    <Txt size={small} weight={700} color={C.dim}>
                      SNSを始めても
                    </Txt>
                  </Rise>
                  <div style={{display: 'flex', gap: 24}}>
                    <Rise delay={52}>
                      <Txt size={big}>続かない</Txt>
                    </Rise>
                    <Rise delay={74}>
                      <Txt size={big} color={C.amber}>
                        伸びない
                      </Txt>
                    </Rise>
                  </div>
                </div>
              </Card>
            </SnapIn>
          </div>
        </Cut>

        {/* ── 03 一番重い課題は「集客」 ── */}
        <Cut from={221} len={169}>
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
            <div style={{position: 'absolute', top: V ? 560 : 250, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
                <Num n="03" />
              </div>
              <Rise delay={2}>
                <Txt size={V ? 50 : 56} weight={700}>
                  講座ビジネスで一番重い課題は
                </Txt>
              </Rise>
            </div>
          </AbsoluteFill>
          {/* 「集客」：Impact の 15f 目が音声の「集」（9.44 秒 → セクション内 293f）に合う */}
          <Impact delay={293 - 221 - 15} cy={V ? 1060 : 640}>
            <div style={{display: 'flex', alignItems: 'center'}}>
              <Txt size={V ? 120 : 150} weight={700} color={C.dim} style={{textShadow: 'none'}}>
                「
              </Txt>
              <Txt size={V ? 250 : 300} color={C.amber} tracking="0.04em" style={{textShadow: '0 10px 60px rgba(242,165,65,0.35)'}}>
                集客
              </Txt>
              <Txt size={V ? 120 : 150} weight={700} color={C.dim} style={{textShadow: 'none'}}>
                」
              </Txt>
            </div>
          </Impact>
        </Cut>
        <Finish />
      </AbsoluteFill>
    </Tear>
  );
};

export const PROBLEM_SFX = [
  {at: 8, s: 'whoosh', v: 0.5},
  {at: 108, s: 'whoosh', v: 0.5},
  {at: 160, s: 'tick', v: 0.5},
  {at: 182, s: 'tick', v: 0.5},
  {at: 221, s: 'whoosh', v: 0.35},
  {at: 268, s: 'riser', v: 0.45},
  {at: 293, s: 'impact', v: 0.85},
  {at: 378, s: 'glitch', v: 0.45},
];
