// サムネイル（16:9）。文字はすべてここで入れる（生成画像に文字は描かせない）。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, NUM} from './config';
import {Clip, Finish, Txt} from './Kit';

export const Thumb: React.FC = () => (
  <AbsoluteFill style={{background: C.ink}}>
    <Clip n={1} start={45} len={1} push={[1.12, 1.12]} x={0.6} />
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(7,9,13,0.92) 0%, rgba(7,9,13,0.75) 45%, rgba(7,9,13,0.1) 80%)'}} />
    <div style={{position: 'absolute', left: 110, top: 150}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 40}}>
        <Txt size={70} font={NUM} weight={400} tracking="0.05em">857</Txt>
        <Txt size={30} weight={700} color={C.amber} tracking="0.4em">STUDIO</Txt>
      </div>
      <Txt size={64} weight={700} color={C.dim}>受講生、</Txt>
      <Txt size={150}>集まって</Txt>
      <Txt size={150} color={C.amber}>いますか？</Txt>
      <div style={{marginTop: 46, display: 'inline-block', background: C.amber, padding: '14px 30px'}}>
        <Txt size={48} color={C.ink} style={{textShadow: 'none'}}>講座ビジネスの集客を、AIショートドラマで。</Txt>
      </div>
    </div>
    <Finish />
  </AbsoluteFill>
);
