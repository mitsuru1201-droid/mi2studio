// カット5（料金と CTA・56.7–70秒）。
//   0–163   全12話パッケージ 36万円（税別）
//   163–240 まずは 無料アカウント診断
//   240–    資料請求はメールで ＋ 連絡先（プレースホルダ）＋ 857 STUDIO の字標を 1 秒以上止める
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, CONTACT, NUM} from '../config';
import {Clip, Cut, Finish, Kicker, Rise, SnapIn, Txt, useLayout} from '../Kit';
import {DigitRoll} from '../lib/DigitRoll';
import {EASE, mix, ramp} from '../lib/Polish';

export const Cta: React.FC<{len?: number}> = ({len = 400}) => {
  const frame = useCurrentFrame();
  const {V} = useLayout();
  const fadeOut = ramp(frame, len - 12, 12, EASE.linear);
  const endStage = ramp(frame, 240, 10, EASE.out);
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <Cut from={0} len={240}>
        <Clip n={10} start={0} len={240} rate={0.5} push={[1.05, 1.25]} dim={0.55} blur={4} />
      </Cut>

      {/* 料金 */}
      <Cut from={0} len={163}>
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
            <Kicker size={V ? 36 : 34}>料金</Kicker>
            <Rise delay={41}>
              <Txt size={V ? 76 : 84}>全12話パッケージ</Txt>
            </Rise>
            <SnapIn delay={84} dir={1}>
              <div style={{display: 'flex', alignItems: 'baseline', gap: 6}}>
                <span style={{fontFamily: NUM}}>
                  <DigitRoll value="36" delay={88} fontSize={V ? 260 : 300} color={C.amber} />
                </span>
                <Txt size={V ? 120 : 140} color={C.amber}>
                  万円
                </Txt>
              </div>
            </SnapIn>
            <Rise delay={100}>
              <Txt size={V ? 58 : 62} weight={700} color={C.paper}>
                （税別）
              </Txt>
            </Rise>
          </div>
        </AbsoluteFill>
      </Cut>

      {/* 無料アカウント診断 */}
      <Cut from={163} len={77}>
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
            <Rise delay={0}>
              <Txt size={V ? 60 : 64} weight={700}>
                まずは
              </Txt>
            </Rise>
            <SnapIn delay={6} dir={-1}>
              <div style={{background: C.amber, borderRadius: 999, padding: V ? '24px 50px' : '26px 70px', boxShadow: `0 20px 80px -10px ${C.amber}88`}}>
                <Txt size={V ? 78 : 104} color={C.ink} style={{textShadow: 'none'}}>
                  無料アカウント診断
                </Txt>
              </div>
            </SnapIn>
          </div>
        </AbsoluteFill>
      </Cut>

      {/* 資料請求＋連絡先＋字標 */}
      <Cut from={240} len={Math.max(1, len - 240)}>
        <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 70% at 50% 40%, #151a22, ${C.ink} 75%)`, opacity: endStage}} />
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: V ? 26 : 22, marginTop: V ? -160 : -60, transform: `scale(${mix(1, 1.05, ramp(frame, 240, Math.max(1, len - 240), EASE.linear))})`}}>
            <div style={{display: 'flex', alignItems: 'baseline', gap: 14}}>
              <Txt size={V ? 190 : 200} font={NUM} weight={400} tracking="0.04em" style={{opacity: ramp(frame - 240, 0, 10, EASE.out), transform: `scale(${mix(1.25, 1, ramp(frame - 240, 0, 14, EASE.snappy))})`}}>
                857
              </Txt>
              <Txt size={V ? 50 : 54} weight={700} color={C.amber} tracking="0.4em" style={{opacity: ramp(frame - 240, 6, 10, EASE.out)}}>
                STUDIO
              </Txt>
            </div>
            <Rise delay={14}>
              <Txt size={V ? 58 : 62} weight={700}>
                資料請求はメールで
              </Txt>
            </Rise>
            <Rise delay={22}>
              <div style={{border: `3px dashed ${C.amber}`, padding: V ? '16px 30px' : '16px 40px', marginTop: 8}}>
                <Txt size={V ? 46 : 50} weight={700} color={C.amber} style={{textShadow: 'none'}}>
                  {CONTACT}
                </Txt>
              </div>
            </Rise>
          </div>
        </AbsoluteFill>
      </Cut>
      <Finish />
      <AbsoluteFill style={{background: '#000', opacity: fadeOut}} />
    </AbsoluteFill>
  );
};

export const ctaSfx = () => [
  {at: 84, s: 'whoosh', v: 0.45},
  {at: 88, s: 'tick', v: 0.5},
  {at: 169, s: 'whoosh', v: 0.5},
  {at: 240, s: 'whoosh', v: 0.35},
  {at: 244, s: 'tick', v: 0.45},
];
