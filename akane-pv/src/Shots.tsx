// カットの並び（モンタージュ）と、カメラを止めないつなぎ。
// video-shotcraft のレシピを生成映像用に組み直したもの：
//  - whip    … transition/shot-transitions B（whip-pan 甩镜：糊帧で換景、急刹で落ちる）
//  - zoom    … camera/crash-zoom-punch の急推＋穿り抜け（前のカットへ突っ込み、次のカットが寄りから落ち着く）
//  - roll    … 回転を前後のカットでつなぐ（前が回りながら抜け、次が同じ向きの回転の続きで止まる）
//  - flash   … transition/shot-transitions A（flash-cut：白い光で硬い切り替えを隠す）
//  - cut     … rhythm/beat-cut-moves（拍に乗せた硬いカット）
// どの式も「前のカットの最後の数フレーム」と「次のカットの最初の数フレーム」が同じ方向に動く。
// 動いている間だけ、その方向に沿ったモーションブラーをかける（止まると消える）。
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, GRADE, bf} from './config';

export type Tin = 'cut' | 'whipL' | 'whipR' | 'whipU' | 'whipD' | 'zoom' | 'roll' | 'rollR' | 'flash';

export type Shot = {
  c: number; // clips/c{c}.mp4
  b: number; // 開始の拍
  e: number; // 終了の拍
  s?: number; // クリップ内の開始秒
  r?: number; // 再生速度
  t?: Tin; // このカットへの入り方
  p?: [number, number]; // 寄りの量（開始→終了）
  x?: number; // 縦版の切り出し位置（0=左 0.5=中央 1=右）
  y?: number; // 上下の位置
  flip?: boolean; // 左右反転（向きをそろえる）
};

const NO = 4; // 抜けのフレーム数
const NI = 7; // 入りのフレーム数

type Pose = {tx: number; ty: number; rot: number; sc: number; bright: number};
const ID: Pose = {tx: 0, ty: 0, rot: 0, sc: 1, bright: 1};

// 抜け（u: 0→1）と入り（v: 0→1）の姿勢。W,H は画面サイズ。
const outPose = (t: Tin, u: number, W: number, H: number): Pose => {
  const a = Math.pow(u, 2.2);
  switch (t) {
    case 'whipL': return {...ID, tx: -W * 0.5 * a};
    case 'whipR': return {...ID, tx: W * 0.5 * a};
    case 'whipU': return {...ID, ty: -H * 0.55 * a};
    case 'whipD': return {...ID, ty: H * 0.55 * a};
    case 'zoom': return {...ID, sc: 1 + 1.6 * Math.pow(u, 2.4), bright: 1 + 0.5 * a};
    case 'roll': return {...ID, rot: 30 * a, sc: 1 + 0.85 * a};
    case 'rollR': return {...ID, rot: -30 * a, sc: 1 + 0.85 * a};
    case 'flash': return {...ID, sc: 1 + 0.25 * a, bright: 1 + 2.2 * Math.pow(u, 2.5)};
    default: return ID;
  }
};
const inPose = (t: Tin, v: number, W: number, H: number): Pose => {
  const a = Math.pow(1 - v, 2.6); // 速く入って長く減速（急刹）
  switch (t) {
    case 'whipL': return {...ID, tx: W * 0.5 * a};
    case 'whipR': return {...ID, tx: -W * 0.5 * a};
    case 'whipU': return {...ID, ty: H * 0.55 * a};
    case 'whipD': return {...ID, ty: -H * 0.55 * a};
    case 'zoom': return {...ID, sc: 1 + 0.9 * a, bright: 1 + 0.4 * a};
    case 'roll': return {...ID, rot: -30 * a, sc: 1 + 0.85 * a};
    case 'rollR': return {...ID, rot: 30 * a, sc: 1 + 0.85 * a};
    case 'flash': return {...ID, sc: 1 + 0.18 * a};
    default: return ID;
  }
};

const poseAt = (f: number, len: number, tin: Tin, tout: Tin, W: number, H: number): Pose => {
  let p = ID;
  if (tin !== 'cut' && f < NI) p = inPose(tin, Math.max(0, f) / NI, W, H);
  const ostart = len - NO;
  if (tout !== 'cut' && f >= ostart) {
    const q = outPose(tout, (f - ostart + 1) / NO, W, H);
    p = {tx: p.tx + q.tx, ty: p.ty + q.ty, rot: p.rot + q.rot, sc: p.sc * q.sc, bright: p.bright * q.bright};
  }
  return p;
};

export const ShotView: React.FC<{shot: Shot; len: number; tout: Tin; id: string}> = ({shot, len, tout, id}) => {
  const f = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const tin = shot.t ?? 'cut';
  const p0pose = poseAt(f, len, tin, tout, W, H);
  // 平行移動しても画面の端が空かないよう、そのぶん拡大して覆う
  const cover = 1 + 2 * Math.max(Math.abs(p0pose.tx) / W, Math.abs(p0pose.ty) / H);
  const p = {...p0pose, sc: Math.max(p0pose.sc, cover)};
  const q0 = poseAt(f - 0.5, len, tin, tout, W, H);
  const q1 = poseAt(f + 0.5, len, tin, tout, W, H);
  // 速度 → 方向つきのブラー
  const vx = q1.tx - q0.tx;
  const vy = q1.ty - q0.ty;
  const vr = Math.abs(q1.rot - q0.rot) * W * 0.004;
  const vs = Math.abs(q1.sc - q0.sc) * W * 0.06;
  const bx = Math.min(70, Math.abs(vx) * 0.16 + vr + vs);
  const by = Math.min(70, Math.abs(vy) * 0.16 + vr * 0.6 + vs);
  const blur = bx > 0.6 || by > 0.6;
  const [p0, p1] = shot.p ?? [1.04, 1.13];
  const drift = p0 + (p1 - p0) * Math.min(1, Math.max(0, f / Math.max(1, len)));
  const sc = drift * p.sc;
  const flash = tin === 'flash' && f < 8 ? Math.pow(1 - f / 8, 1.6) : 0;
  return (
    <AbsoluteFill style={{background: C.ink, overflow: 'hidden'}}>
      {blur && (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} />
          </filter>
        </svg>
      )}
      <AbsoluteFill
        style={{
          transform: `translate(${p.tx.toFixed(1)}px, ${p.ty.toFixed(1)}px) rotate(${p.rot.toFixed(2)}deg) scale(${(sc * (shot.flip ? -1 : 1)).toFixed(4)}, ${sc.toFixed(4)})`,
          filter: `${blur ? `url(#${id}) ` : ''}${GRADE}${p.bright !== 1 ? ` brightness(${p.bright.toFixed(3)})` : ''}`,
        }}
      >
        <OffthreadVideo
          src={staticFile(`clips/c${shot.c}.mp4`)}
          startFrom={Math.round((shot.s ?? 0) * 30)}
          playbackRate={shot.r ?? 1}
          muted
          style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${(shot.x ?? 0.5) * 100}% ${(shot.y ?? 0.5) * 100}%`}}
        />
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{background: '#fffaf2', opacity: flash}} />}
    </AbsoluteFill>
  );
};

// 拍で書いたカット表を Sequence に並べる。次のカットの入り方が、前のカットの抜け方になる。
export const Montage: React.FC<{shots: Shot[]; offset?: number}> = ({shots, offset = 0}) => (
  <>
    {shots.map((s, i) => {
      const from = bf(s.b) - offset;
      const len = bf(s.e) - bf(s.b);
      const next = shots[i + 1];
      const tout: Tin = next && next.b === s.e ? next.t ?? 'cut' : 'cut';
      return (
        <Sequence key={i} from={from} durationInFrames={len} name={`c${s.c} @${s.b}`} layout="none">
          <AbsoluteFill>
            <ShotView shot={s} len={len} tout={tout} id={`mb${i}`} />
          </AbsoluteFill>
        </Sequence>
      );
    })}
  </>
);
