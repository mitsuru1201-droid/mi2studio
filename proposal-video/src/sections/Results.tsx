// カット4（実績・37–56.7秒）。差し替え可能な独立セクション。
// 数字は 3 つだけ（2026年12月6日実測）：90日で再生10,624,646回 / Accounts reached 3,125,004 / フォロワー3,761人。
// 画面では丸めた表記（再生1,000万回超・312万アカウント）も使う。根拠の数字は変えない。
// 自社IPのアカウント名は出さない。スクリーンショットは使わない（数字はすべて文字のデザイン）。
//   0–55    「実績」
//   55–211  10,624,646 が回って止まる（DigitRoll）→「再生1,000万回超」を score-slam（大きな衝撃の 3 回目）
//   211–427 産後セラピスト養成講座での運用：導線のチップが横から並ぶ
//   427–    3 つの数字のカードが加速しながら並ぶ（本編のみ。縦版は len=440 で切れる）
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, NUM} from '../config';
import {Clip, Cut, Finish, Impact, Kicker, Rise, SnapIn, Tear, Txt, useLayout} from '../Kit';
import {DigitRoll} from '../lib/DigitRoll';
import {EASE, mix, ramp} from '../lib/Polish';

export const FACTS = {
  plays: '10,624,646',
  playsShort: '1,000万回超',
  reach: '312万',
  followers: '3,761',
  note: '※自社IPアカウントの実測値（2026年12月6日時点）。再生数は90日間の合計',
};

const Chip: React.FC<{children: React.ReactNode; at: number; hot?: boolean}> = ({children, at, hot}) => {
  const frame = useCurrentFrame();
  const {V} = useLayout();
  const p = ramp(frame, at, 12, EASE.overshoot);
  if (frame < at) return null;
  return (
    <div
      style={{
        padding: V ? '14px 24px' : '16px 30px',
        background: hot ? C.amber : 'rgba(7,9,13,0.82)',
        border: `3px solid ${hot ? C.amber : C.paper}`,
        transform: `translateX(${mix(160, 0, p)}px) scale(${mix(0.8, 1, p)})`,
        opacity: Math.min(1, p * 2),
      }}
    >
      <Txt size={V ? 46 : 54} color={hot ? C.ink : C.paper} style={{textShadow: 'none'}}>
        {children}
      </Txt>
    </div>
  );
};

const Arrow: React.FC<{at: number}> = ({at}) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, at, 8, EASE.snappy);
  return (
    <div style={{width: 60, height: 6, background: C.amber, transformOrigin: '0 50%', transform: `scaleX(${p})`, position: 'relative'}}>
      <div style={{position: 'absolute', right: -6, top: -9, width: 0, height: 0, borderTop: '12px solid transparent', borderBottom: '12px solid transparent', borderLeft: `18px solid ${C.amber}`, opacity: p}} />
    </div>
  );
};

const FactCard: React.FC<{at: number; big: string; unit: string; label: string; i: number}> = ({at, big, unit, label, i}) => {
  const frame = useCurrentFrame();
  const {V} = useLayout();
  const p = ramp(frame, at, 9, EASE.snappy);
  if (frame < at) return null;
  return (
    <div
      style={{
        width: V ? 860 : 540,
        padding: V ? '26px 34px' : '34px 30px',
        background: i === 0 ? `linear-gradient(160deg, ${C.amber}, ${C.amberDeep})` : 'rgba(244,241,234,0.07)',
        border: `2px solid ${i === 0 ? C.amber : 'rgba(244,241,234,0.25)'}`,
        transform: `translateY(${mix(-420, 0, p)}px) rotate(${mix(-7 + i * 5, 0, p)}deg)`,
        opacity: Math.min(1, p * 3),
      }}
    >
      <Txt size={V ? 34 : 32} weight={700} color={i === 0 ? C.ink : C.dim} style={{textShadow: 'none'}}>
        {label}
      </Txt>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 6}}>
        <Txt size={V ? 120 : 112} font={NUM} weight={400} color={i === 0 ? C.ink : C.paper} tracking="0.01em" style={{textShadow: 'none', lineHeight: 1}}>
          {big}
        </Txt>
        <Txt size={V ? 44 : 36} color={i === 0 ? C.ink : C.paper} style={{textShadow: 'none'}}>
          {unit}
        </Txt>
      </div>
    </div>
  );
};

export const Results: React.FC<{len?: number}> = ({len = 590}) => {
  const frame = useCurrentFrame();
  const {V} = useLayout();
  const tearAt = len - 12;
  // 縦版（len ≤ 500）は 3 枚の数字カードを出さず、運用事例を最後まで見せる
  const caseEnd = len > 500 ? 427 : len;
  const statsP = ramp(frame, 427, Math.max(1, len - 427), EASE.linear);
  return (
    <Tear a={tearAt} b={len}>
      <AbsoluteFill style={{background: C.ink}}>
        {/* 0–55「実績」 */}
        <Cut from={0} len={55}>
          <Clip n={8} start={0} len={55} push={[1.15, 1.0]} dim={0.45} />
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
            <SnapIn delay={2} dir={1}>
              <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                <Txt size={V ? 44 : 44} font={NUM} weight={400} color={C.amber} tracking="0.5em" style={{paddingLeft: '0.5em'}}>
                  RESULTS
                </Txt>
                <Txt size={V ? 220 : 260}>実績</Txt>
              </div>
            </SnapIn>
          </AbsoluteFill>
        </Cut>

        {/* 55–211 再生数 */}
        <Cut from={55} len={156}>
          <Clip n={6} start={0} len={156} push={[1.1, 1.3]} dim={0.62} blur={10} />
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
            <div style={{position: 'absolute', top: V ? 520 : 200, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
              <Rise delay={0}>
                <Txt size={V ? 50 : 52} weight={700}>
                  自社IPのドラマ
                </Txt>
              </Rise>
              <Rise delay={50}>
                <Txt size={V ? 60 : 64} color={C.amber}>
                  90日で 再生
                </Txt>
              </Rise>
            </div>
            <div style={{position: 'absolute', top: V ? 760 : 390, display: 'flex', alignItems: 'baseline', gap: 12}}>
              {/* 回転前の 0 を見せない／回転中の途中の数字は読めないようにぼかす */}
              <span style={{fontFamily: NUM, color: C.paper, opacity: ramp(frame - 55, 57, 3, EASE.out) * mix(0.55, 1, ramp(frame - 55, 100, 14, EASE.out)), filter: `blur(${24 * (1 - ramp(frame - 55, 98, 18, EASE.out))}px)`}}>
                <DigitRoll value={FACTS.plays} delay={58} fontSize={V ? 150 : 230} color={C.paper} />
              </span>
              <Txt size={V ? 70 : 96} style={{opacity: ramp(frame - 55, 100, 8, EASE.out)}}>
                回
              </Txt>
            </div>
          </AbsoluteFill>
          {/* 「一千万回」4.24 秒 → セクション 139f が衝撃の瞬間 */}
          <Impact delay={139 - 55 - 15} cy={V ? 1180 : 780}>
            <div style={{background: C.amber, padding: V ? '14px 36px' : '14px 44px'}}>
              <Txt size={V ? 96 : 110} color={C.ink} style={{textShadow: 'none'}}>
                {`再生${FACTS.playsShort}`}
              </Txt>
            </div>
          </Impact>
        </Cut>

        {/* 211–427 運用事例 */}
        <Cut from={211} len={92}>
          <Clip n={7} start={0} len={92} push={[1.05, 1.2]} />
        </Cut>
        <Cut from={303} len={62}>
          <Clip n={6} start={40} len={62} push={[1.25, 1.1]} x={0.4} />
        </Cut>
        <Cut from={365} len={Math.max(1, caseEnd - 365)}>
          <Clip n={8} start={50} len={Math.max(1, caseEnd - 365)} push={[1.05, 1.18]} />
        </Cut>
        <Cut from={211} len={caseEnd - 211}>
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(7,9,13,0.75), rgba(7,9,13,0.1) 40%, rgba(7,9,13,0.1) 60%, rgba(7,9,13,0.75))'}} />
          <div style={{position: 'absolute', left: V ? 56 : 120, top: V ? 470 : 170}}>
            <Kicker size={V ? 34 : 32}>運用事例</Kicker>
            <div style={{height: 14}} />
            <Rise delay={2}>
              <Txt size={V ? 76 : 92}>産後セラピスト養成講座</Txt>
            </Rise>
          </div>
          <div
            style={{
              position: 'absolute',
              left: V ? 56 : 120,
              top: V ? 990 : 640,
              display: 'flex',
              flexDirection: V ? 'column' : 'row',
              alignItems: V ? 'flex-start' : 'center',
              gap: V ? 18 : 22,
            }}
          >
            <Chip at={66}>ドラマ</Chip>
            {!V && <Arrow at={78} />}
            <Chip at={82}>LINE診断</Chip>
            {!V && <Arrow at={112} />}
            <Chip at={117} hot>
              受講申込
            </Chip>
          </div>
          <div style={{position: 'absolute', left: V ? 56 : 120, top: V ? 1300 : 780}}>
            <Rise delay={165}>
              <Txt size={V ? 56 : 60} color={C.amber}>
                導線を実際に運用中
              </Txt>
            </Rise>
          </div>
        </Cut>

        {/* 427– 3 つの数字 */}
        {len > 500 && (
          <Cut from={427} len={len - 427}>
            <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 70% at 50% 45%, #151a22, ${C.ink} 75%)`}} />
            <div style={{position: 'absolute', left: V ? 56 : 120, top: V ? 380 : 150}}>
              <Kicker size={V ? 34 : 32}>自社IP 実測値</Kicker>
            </div>
            <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: V ? 'column' : 'row', gap: V ? 30 : 30, transform: `scale(${mix(1, 1.07, statsP)})`}}>
              <FactCard i={0} at={4} label="90日の再生数" big="1,000万" unit="回超" />
              <FactCard i={1} at={14} label="アカウントに到達" big={FACTS.reach} unit="アカウント" />
              <FactCard i={2} at={20} label="フォロワー" big={FACTS.followers} unit="人" />
            </AbsoluteFill>
            <div style={{position: 'absolute', left: 0, right: 0, bottom: V ? 230 : 150, textAlign: 'center'}}>
              <Txt size={V ? 32 : 30} weight={700} color="rgba(244,241,234,0.85)" style={{whiteSpace: 'normal', textShadow: 'none'}}>
                {FACTS.note}
              </Txt>
            </div>
          </Cut>
        )}
        <Finish />
      </AbsoluteFill>
    </Tear>
  );
};

export const resultsSfx = (len: number) =>
  [
    {at: 2, s: 'whoosh', v: 0.5},
    {at: 55, s: 'whoosh', v: 0.35},
    {at: 113, s: 'riser', v: 0.4},
    {at: 139, s: 'impact', v: 0.85},
    {at: 211, s: 'whoosh', v: 0.4},
    {at: 277, s: 'tick', v: 0.5},
    {at: 293, s: 'tick', v: 0.5},
    {at: 328, s: 'tick', v: 0.55},
    {at: 431, s: 'tick', v: 0.5},
    {at: 441, s: 'tick', v: 0.5},
    {at: 447, s: 'tick', v: 0.5},
    {at: len - 12, s: 'glitch', v: 0.4},
  ].filter((x) => x.at < len);
