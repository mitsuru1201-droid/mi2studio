// カット1（フック・0–5秒）。差し替え可能な独立セクション。
// 最初の 3 秒で「講座ビジネスの集客の提案」だと分かることが最優先：
//   0f    「講座ビジネスの集客に、AIショートドラマ。」の帯が 10f で入る（何の動画かを即示す）
//   0–34  opening/text-as-mask：「受講生」の文字の窓から空席のセミナー室が見え、34f で文字が膨らんで全画面に
//   38    「集まっていますか？」が kanada-perspective-snap で甩り込む
//   84    camera/crash-zoom-punch（回弾款）で空席へ急推
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, JP} from '../config';
import {Clip, CrashZoom, Finish, Kicker, SnapIn, Txt, useLayout} from '../Kit';
import {EASE, mix, ramp} from '../lib/Polish';

// 文字の窓：黒地に白文字、その上に映像を multiply で重ねると、映像は文字の中だけに見える
const MaskWord: React.FC<{word: string}> = ({word}) => {
  const frame = useCurrentFrame();
  const {V} = useLayout();
  const wipe = ramp(frame, 0, 10, EASE.snappy);
  const inhale = mix(1, 0.965, ramp(frame, 22, 6, EASE.swift));
  const t = Math.min(1, Math.max(0, (frame - 26) / 9));
  const S = frame < 26 ? mix(1.06, 1, wipe) * inhale : 0.965 * Math.pow(40 / 0.965, Math.pow(t, 1.8));
  const takeover = ramp(frame, 31, 4, EASE.linear);
  return (
    <AbsoluteFill style={{background: C.ink}}>
      <AbsoluteFill style={{isolation: 'isolate', background: '#000'}}>
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div
            style={{
              fontFamily: JP,
              fontWeight: 900,
              fontSize: V ? 330 : 470,
              lineHeight: 1,
              color: '#fff',
              letterSpacing: '-0.02em',
              transform: `scale(${S})`,
              transformOrigin: '38% 52%',
              clipPath: `inset(${(1 - wipe) * 100}% 0 0 0)`,
              whiteSpace: 'nowrap',
            }}
          >
            {word}
          </div>
        </AbsoluteFill>
        <AbsoluteFill style={{mixBlendMode: 'multiply'}}>
          <Clip n={1} start={0} push={[1.25, 1.1]} len={40} x={0.6} />
        </AbsoluteFill>
        {/* 映像の暗い部分（スーツ）でも字形が読めるよう、薄い明るい地を重ねる */}
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div
            style={{
              fontFamily: JP,
              fontWeight: 900,
              fontSize: V ? 330 : 470,
              lineHeight: 1,
              color: 'rgba(244,241,234,0.34)',
              letterSpacing: '-0.02em',
              transform: `scale(${S})`,
              transformOrigin: '38% 52%',
              clipPath: `inset(${(1 - wipe) * 100}% 0 0 0)`,
              whiteSpace: 'nowrap',
            }}
          >
            {word}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: takeover}}>
        <Clip n={1} start={30} push={[1.1, 1.08]} len={10} x={0.6} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const {V} = useLayout();
  return (
    <AbsoluteFill style={{background: C.ink}}>
      {frame < 36 ? (
        <MaskWord word="受講生" />
      ) : (
        <CrashZoom at={84} z={1.9} ox={V ? 30 : 18} oy={80}>
          <Clip n={1} start={36} push={[1.08, 1.0]} len={114} x={0.6} />
        </CrashZoom>
      )}
      {/* 問いかけ */}
      <AbsoluteFill style={{justifyContent: 'center', alignItems: V ? 'center' : 'flex-end', paddingRight: V ? 0 : 120, paddingTop: V ? 0 : 40}}>
        <SnapIn delay={38} dir={1}>
          <div style={{background: 'rgba(7,9,13,0.78)', padding: V ? '26px 34px' : '28px 44px', borderLeft: `10px solid ${C.amber}`}}>
            <Txt size={V ? 66 : 64} weight={700} color={C.dim} style={{textShadow: 'none'}}>
              受講生、
            </Txt>
            <Txt size={V ? 104 : 118} style={{textShadow: 'none'}}>
              集まって
            </Txt>
            <Txt size={V ? 104 : 118} color={C.amber} style={{textShadow: 'none'}}>
              いますか？
            </Txt>
          </div>
        </SnapIn>
      </AbsoluteFill>
      {/* 何の動画か（最初の 1 秒以内に出す） */}
      <div style={{position: 'absolute', left: V ? 56 : 64, top: V ? 190 : 118}}>
        <div style={{background: 'rgba(7,9,13,0.82)', padding: V ? '14px 22px' : '14px 24px'}}>
          <Kicker delay={6} size={V ? 34 : 40}>
            講座ビジネスの集客に、AIショートドラマ。
          </Kicker>
        </div>
      </div>
      <Finish />
    </AbsoluteFill>
  );
};
