import React from 'react';
import { Composition } from 'remotion';
import { Split, Config, durationOf } from './Split';

const AMBER = '#ffc04d';
// 顔：4枚は目の位置をそろえて重ねられるように整列済み（a*al.jpg、拡大と平行移動のみ・回転なし）
const fa = (n: number) => ({ src: `face/a${n}al.jpg` });
const face: Config = {
  accent: AMBER,
  title: ['この4枚、', '同じ人に', '見える？'],
  layout: 'quad',
  hook: [fa(2), fa(1), fa(3), fa(4)],
  end: [fa(2), fa(1), fa(3), fa(4)],
  tags: ['1回目', '2回目', '3回目', '4回目'],
  pillLead: '顔写真を1枚入れるだけ。',
  pillText: 'この顔のまま、4回出して',
  pillTail: 'あとはフローがやる',
  beforeLabel: '1回目',
  cuts: [
    { before: fa(2), after: fa(1), afterLabel: '2回目', check: '顔の形', len: 92, move: 'full' },
    { before: fa(2), after: fa(3), afterLabel: '3回目', check: '髪型', len: 56, move: 'quick' },
    { before: fa(2), after: fa(4), afterLabel: '4回目', check: '年齢感', len: 122, move: 'hold' },
  ],
  endLabel: '4枚とも同じ人',
  keyword: '顔',
  ctaLine: 'チェックリストを送ります',
};
// 色：c*s＝元のカット、c*gs＝color-grading-skill で露出と色温度をそろえたカット（どちらも同じスロー処理）
const cs = (n: number) => ({ src: `color/c${n}s.mp4`, video: true });
const cg = (n: number) => ({ src: `color/c${n}gs.mp4`, video: true });
const color: Config = {
  accent: AMBER,
  title: ['AI動画', '5本つないだら、', '色が5種類に', 'なってない？'],
  layout: 'six',
  hook: [1, 2, 3, 4, 5].map(cs),
  end: [1, 2, 3, 4, 5].map(cg),
  tags: ['1本目', '2本目', '3本目', '4本目', '5本目'],
  // 平均色：各カット 2.5 秒目のフレーム全体の平均 RGB（実測。luma 前 55/66/67/63/113 → 後 63/61/66/61/65）
  swatch: { label: '各カットの平均色', before: ['#33383c', '#523e36', '#474242', '#3e3f42', '#6e7174'], after: ['#403f3f', '#433c3a', '#474142', '#3e3c3c', '#43413f'] },
  pillLead: 'バラバラの5カットを入れるだけ。',
  pillText: 'この5カットを1本の色にそろえて',
  pillTail: '色はフローがそろえる',
  beforeLabel: '元のまま',
  cuts: [
    { before: cs(2), after: cg(2), afterLabel: '色合わせ後', check: '色かぶり', len: 92, move: 'full' },
    { before: cs(5), after: cg(5), afterLabel: '色合わせ後', check: '明るさ', len: 56, move: 'quick' },
    { before: cs(1), after: cg(1), afterLabel: '色合わせ後', check: '肌の色', len: 122, move: 'hold' }, // 差がいちばん小さいカットを長く見せる
  ],
  endLabel: '5本が1本の色に',
  keyword: '色',
  ctaLine: 'チェックリストを送ります',
};
export const Root: React.FC = () => (
  <>
    <Composition id="Face" component={Split} defaultProps={{ c: face }} durationInFrames={durationOf(face)} fps={30} width={1080} height={1920} />
    <Composition id="Color" component={Split} defaultProps={{ c: color }} durationInFrames={durationOf(color)} fps={30} width={1080} height={1920} />
  </>
);
