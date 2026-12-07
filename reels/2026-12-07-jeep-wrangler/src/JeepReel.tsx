import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import '@fontsource/oswald/500.css';
import '@fontsource/oswald/700.css';
import '@fontsource/noto-sans-jp/500.css';
import '@fontsource/noto-sans-jp/700.css';
import {EASE, Grain, Vignette, ramp} from './lib/Polish';
import {FlashCut} from './lib/FlashCut';
import {DigitRoll} from './lib/DigitRoll';
import {KText, SpeedLines, SpreadWord} from './Fx';
import {ScanBracket, TearStrips, TextMaskIntro} from './Shotcraft';

// ── 基本 ─────────────────────────────────────────────
export const W = 1080;
export const H = 1920;
export const FPS = 30;
export const DURATION = 450; // 15秒

// BGM（cat-walk 27.85秒から）の拍：ドロップが 45f、以降 13.93f ごと
const beat = (k: number) => Math.round(45 + k * 13.93);

// 店頭の情報（ここを書き換える）
const STORE = '［店舗名］';
const PRICE_TOTAL = '420.0';
const PRICE_BODY = '398.0';
const PRICE_FEES = '22.0';

const LATIN = '"Oswald", "Noto Sans JP", sans-serif';
const JP = '"Noto Sans JP", sans-serif';

// 色：画面は冷たい青と黒。暖色はアンバーの1本線とテールランプだけ
const INK = '#05070c';
const AMBER = '#e8a24a';
const GRADE = 'contrast(1.16) saturate(0.92) brightness(0.86)';

// ── フォント読み込み待ち ─────────────────────────────
const useFonts = () => {
  const [handle] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    Promise.all([
      document.fonts.load('700 100px Oswald', 'WRANGLER 0123456789.'),
      document.fonts.load('500 100px Oswald', 'UNLIMITED SAHARA'),
      document.fonts.load('700 40px "Noto Sans JP"', '支払総額万円本体価格諸費用店舗名'),
      document.fonts.load('500 40px "Noto Sans JP"', 'スカイワンタッチパワートップ入荷お問い合わせはDMへ＋［］'),
    ])
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);
};

// ── 衝撃の揺れ（crash-zoom-punch のカード通り） ────────
const shake = (frame: number, at: number, amp = 14) => {
  const t = frame - at;
  if (t < 0) return {x: 0, y: 0, r: 0};
  const env = amp * Math.exp(-t / 1.8);
  return {
    x: env * 0.55 * Math.sin(t * 2.4 + 0.6),
    y: env * Math.cos(t * 2.9),
    r: env * 0.025 * Math.sin(t * 3.7 + 1.9),
  };
};

// ── 写真：焦点(fx,fy)を画面の中心に置いて拡大 ─────────
// 写真は 3:4。幅1080で窓（1080x1440）にちょうど収まる。
const Photo: React.FC<{
  src: string;
  fx?: number;
  fy?: number;
  scale: number;
  cx?: number;
  cy?: number;
  filter?: string;
  shakeAt?: number;
}> = ({src, fx = 0.5, fy = 0.5, scale, cx = 540, cy = 960, filter = GRADE, shakeAt}) => {
  const frame = useCurrentFrame();
  const w = W * scale;
  const h = 1440 * scale;
  const s = shakeAt === undefined ? {x: 0, y: 0, r: 0} : shake(frame, shakeAt);
  return (
    <AbsoluteFill style={{transform: `translate(${s.x}px, ${s.y}px) rotate(${s.r}deg)`}}>
      <Img
        src={staticFile(`photos/${src}`)}
        style={{
          position: 'absolute',
          width: w,
          height: h,
          left: cx - fx * w,
          top: cy - fy * h,
          filter,
        }}
      />
    </AbsoluteFill>
  );
};

// ── 動画：縦 1080x1920 の素材。焦点を中心に置いて拡大 ──
const Clip: React.FC<{
  src: string;
  from: number; // 素材の何秒目から
  rate?: number;
  scale?: number;
  fx?: number;
  fy?: number;
  drift?: number; // 1カットの間に足すズーム量
  len: number;
}> = ({src, from, rate = 1, scale = 1, fx = 0.5, fy = 0.5, drift = 0.04, len}) => {
  const frame = useCurrentFrame();
  const sc = scale * (1 + drift * (frame / len));
  const w = W * sc;
  const h = H * sc;
  return (
    <AbsoluteFill>
      <OffthreadVideo
        src={staticFile(`clips/${src}`)}
        trimBefore={Math.round(from * FPS)}
        playbackRate={rate}
        muted
        style={{
          position: 'absolute',
          width: w,
          height: h,
          left: 540 - fx * w,
          top: 960 - fy * h,
          filter: GRADE,
        }}
      />
    </AbsoluteFill>
  );
};

// ── 冷たい色の重ね：空と家並みを沈める ─────────────
const CoolGrade: React.FC<{strength?: number}> = ({strength = 1}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill style={{background: '#16305e', mixBlendMode: 'soft-light', opacity: 0.55 * strength}} />
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, rgba(4,8,18,0.82) 0%, rgba(4,8,18,0.35) 30%, rgba(4,8,18,0) 48%, rgba(4,8,18,0) 75%, rgba(4,8,18,0.45) 100%)',
        opacity: strength,
      }}
    />
  </AbsoluteFill>
);

// ── 光の帯（light-play-moves B: sheen。1回だけ通す） ──
const Sheen: React.FC<{start: number; dur: number}> = ({start, dur}) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, start, dur, EASE.smooth);
  const x = interpolate(p, [0, 1], [-60, 160]);
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        mixBlendMode: 'screen',
        opacity: frame < start || p >= 1 ? 0 : 0.9,
        background: `linear-gradient(115deg, transparent ${x - 14}%, rgba(190,215,255,0.10) ${x - 6}%, rgba(235,244,255,0.55) ${x}%, rgba(190,215,255,0.10) ${x + 6}%, transparent ${x + 14}%)`,
      }}
    />
  );
};

// ── 上下の黒帯 ──────────────────────────────────────
// 0〜44f は 2.39:1（映画の横長）。ドロップで 3:4 の窓に一気に開く。
const barHeight = (frame: number) => {
  const intro = (H - W / 2.39) / 2; // 734
  const open = 240;
  return interpolate(ramp(frame, 43, 6, EASE.snappy), [0, 1], [intro, open]);
};

const Bars: React.FC = () => {
  const frame = useCurrentFrame();
  const b = barHeight(frame);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: W, height: b, background: INK}} />
      <div style={{position: 'absolute', left: 0, bottom: 0, width: W, height: b, background: INK}} />
    </AbsoluteFill>
  );
};

// ── 帯の中の小さな文字（カットの番号と名前） ────────
const LABELS: {from: number; no: string; en: string}[] = [
  {from: 45, no: '01', en: 'FRONT'},
  {from: beat(2), no: '02', en: 'HEADLIGHT'},
  {from: beat(4), no: '03', en: 'BADGE'},
  {from: beat(6), no: '04', en: 'WHEEL'},
  {from: beat(8), no: '05', en: 'SIDE'},
  {from: beat(16), no: '06', en: 'REAR'},
];

const BarText: React.FC = () => {
  const frame = useCurrentFrame();
  const b = barHeight(frame);
  const cur = [...LABELS].reverse().find((l) => frame >= l.from);
  const inOp = ramp(frame, 46, 10, EASE.out);
  const endFade = 1 - ramp(frame, beat(22) - 4, 6, EASE.exit);
  const labelIn = cur ? ramp(frame, cur.from, 8, EASE.snappy) : 0;
  const base: React.CSSProperties = {position: 'absolute', color: 'rgba(225,233,245,0.82)', fontFamily: LATIN, fontWeight: 500};
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: inOp * endFade}}>
      <div style={{...base, left: 64, top: b - 92, fontSize: 30, letterSpacing: '0.18em'}}>
        JEEP WRANGLER <span style={{color: 'rgba(225,233,245,0.45)'}}>UNLIMITED SAHARA</span>
      </div>
      {cur && (
        <div
          style={{
            ...base,
            right: 64,
            top: H - b + 52,
            fontSize: 30,
            letterSpacing: '0.18em',
            opacity: labelIn,
            transform: `translateY(${(1 - labelIn) * 14}px)`,
          }}
        >
          <span style={{color: AMBER}}>{cur.no}</span>
          <span style={{color: 'rgba(225,233,245,0.35)'}}> / 06 </span> {cur.en}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ── 0〜45f：つかみ。暗いグリルに光の帯、最後に急速に寄る ──
const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const slow = interpolate(frame, [0, 38], [1.55, 1.68]);
  const punch = interpolate(ramp(frame, 38, 7, EASE.exit), [0, 1], [0, 1]);
  const scale = slow + punch * 2.2;
  const brightness = interpolate(frame, [0, 14, 38, 45], [0.25, 0.62, 0.7, 1.1]);
  const textIn = ramp(frame, 6, 12, EASE.out);
  const textOut = 1 - ramp(frame, 34, 6, EASE.exit);
  return (
    <AbsoluteFill style={{background: INK}}>
      <Photo
        src="front.jpg"
        fx={0.5}
        fy={0.545}
        scale={scale}
        filter={`contrast(1.25) saturate(0.85) brightness(${brightness})`}
      />
      <CoolGrade strength={0.8} />
      <Sheen start={8} dur={26} />
    </AbsoluteFill>
  );
};

// 帯の中の文字（黒帯より上に描く）
const IntroText: React.FC = () => {
  const frame = useCurrentFrame();
  const textIn = ramp(frame, 6, 12, EASE.out);
  const textOut = 1 - ramp(frame, 34, 6, EASE.exit);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          justifyContent: 'flex-start',
          alignItems: 'center',
          paddingTop: H - 734 + 36,
          opacity: textIn * textOut,
        }}
      >
        <div style={{fontFamily: JP, fontWeight: 500, fontSize: 30, color: 'rgba(230,238,250,0.9)', letterSpacing: '0.5em'}}>
          入荷
        </div>
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          justifyContent: 'flex-end',
          alignItems: 'center',
          paddingBottom: H - 734 + 36,
          opacity: textIn * textOut,
        }}
      >
        <div style={{fontFamily: LATIN, fontWeight: 500, fontSize: 26, color: 'rgba(230,238,250,0.7)', letterSpacing: '0.6em'}}>
          NEW ARRIVAL
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── 45f〜：ドロップ。全体が見える正面＋衝撃 ────────────
const Reveal: React.FC<{len: number}> = ({len}) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 6, len], [1.18, 1.0, 1.05], {easing: EASE.snappy});
  return (
    <AbsoluteFill style={{background: INK}}>
      <Photo src="front.jpg" fx={0.5} fy={0.56} cy={990} scale={scale} shakeAt={0} />
      <CoolGrade />
    </AbsoluteFill>
  );
};

// ── 写真の寄り（ゆっくり動かす） ──────────────────────
const Detail: React.FC<{src: string; fx: number; fy: number; from: number; to: number; len: number; pan?: number}> = ({
  src,
  fx,
  fy,
  from,
  to,
  len,
  pan = 0,
}) => {
  const frame = useCurrentFrame();
  const p = ramp(frame, 0, len, EASE.smooth);
  const scale = interpolate(p, [0, 1], [from, to]);
  return (
    <AbsoluteFill style={{background: INK}}>
      <Photo src={src} fx={fx + pan * p} fy={fy} scale={scale} />
      <CoolGrade />
    </AbsoluteFill>
  );
};

// ── 後ろ姿 → テールランプへ2回目の急速な寄り ──────────
const TailPunch: React.FC<{len: number}> = ({len}) => {
  const frame = useCurrentFrame();
  const back = ramp(frame, 0, 8, EASE.smooth); // 引き
  const push = ramp(frame, 8, 6, EASE.exit); // 6f で寄る
  const scale = 1.08 - back * 0.08 + push * 1.6 + interpolate(frame, [14, len], [0, 0.08], {extrapolateLeft: 'clamp'});
  const fx = interpolate(push, [0, 1], [0.5, 0.145]);
  const fy = interpolate(push, [0, 1], [0.5, 0.515]);
  return (
    <AbsoluteFill style={{background: INK}}>
      <Photo src="rear.jpg" fx={fx} fy={fy} scale={scale} shakeAt={14} />
      <CoolGrade />
      {/* テールランプのにじみ（画面の中の光源だけ） */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          mixBlendMode: 'screen',
          opacity: interpolate(frame, [12, 16, len], [0, 0.85, 0.5], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
          background: 'radial-gradient(circle at 50% 50%, rgba(255,70,50,0.55), rgba(255,40,30,0.18) 18%, transparent 34%)',
        }}
      />
    </AbsoluteFill>
  );
};

// ── 最後：車名と支払総額 ─────────────────────────────
const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const bg = interpolate(frame, [0, 99], [1.12, 1.2]);
  const a = (start: number) => ramp(frame, start, 12, EASE.snappy);
  const up = (start: number, d = 30) => ({
    opacity: a(start),
    transform: `translateY(${(1 - a(start)) * d}px)`,
  });
  const rule = ramp(frame, 26, 14, EASE.snappy);
  return (
    <AbsoluteFill style={{background: INK}}>
      <Photo
        src="rear34.jpg"
        fx={0.42}
        fy={0.55}
        scale={bg}
        filter="contrast(1.1) saturate(0.7) brightness(0.32) blur(3px)"
      />
      <CoolGrade />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,7,12,0.2), rgba(5,7,12,0.75) 70%)'}} />

      <div style={{position: 'absolute', left: 80, top: 430, color: '#eef3fa'}}>
        <div style={{fontFamily: LATIN, fontWeight: 500, fontSize: 34, letterSpacing: '0.42em', color: 'rgba(238,243,250,0.7)', ...up(2)}}>
          JEEP
        </div>
        <div style={{fontFamily: LATIN, fontWeight: 700, fontSize: 168, lineHeight: 1.0, letterSpacing: '0.01em', marginTop: 6, ...up(5, 40)}}>
          WRANGLER
        </div>
        <div style={{fontFamily: LATIN, fontWeight: 500, fontSize: 52, letterSpacing: '0.2em', marginTop: 14, ...up(9)}}>
          UNLIMITED SAHARA
        </div>
        <div style={{fontFamily: JP, fontWeight: 500, fontSize: 32, letterSpacing: '0.12em', marginTop: 22, color: 'rgba(238,243,250,0.75)', ...up(13)}}>
          スカイワンタッチ パワートップ
        </div>
      </div>

      {/* アンバーの1本線（暖色はここだけ） */}
      <div style={{position: 'absolute', left: 80, top: 1000, width: 920 * rule, height: 3, background: AMBER}} />

      <div style={{position: 'absolute', left: 80, top: 1040, color: '#eef3fa'}}>
        <div style={{fontFamily: JP, fontWeight: 700, fontSize: 40, letterSpacing: '0.2em', ...up(24)}}>支払総額</div>
        <div style={{display: 'flex', alignItems: 'flex-end', marginTop: 4, ...up(26, 20)}}>
          <span style={{fontFamily: LATIN, fontWeight: 700}}>
            <DigitRoll value={PRICE_TOTAL} delay={30} fontSize={210} color="#ffffff" />
          </span>
          <span style={{fontFamily: JP, fontWeight: 700, fontSize: 72, marginLeft: 14, marginBottom: 34}}>万円</span>
        </div>
        <div style={{fontFamily: JP, fontWeight: 500, fontSize: 30, letterSpacing: '0.06em', color: 'rgba(238,243,250,0.7)', marginTop: 8, ...up(46)}}>
          車両本体価格 {PRICE_BODY}万円 ＋ 諸費用 {PRICE_FEES}万円
        </div>
      </div>

    </AbsoluteFill>
  );
};

const StoreLine: React.FC = () => {
  const frame = useCurrentFrame();
  const a = (start: number) => ramp(frame, start, 12, EASE.snappy);
  const up = (start: number, d = 30) => ({opacity: a(start), transform: `translateY(${(1 - a(start)) * d}px)`});
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          width: W,
          top: H - 240 + 70,
          textAlign: 'center',
          fontFamily: JP,
          fontWeight: 500,
          fontSize: 32,
          letterSpacing: '0.16em',
          color: 'rgba(238,243,250,0.9)',
          ...up(58, 16),
        }}
      >
        {STORE}　お問い合わせはDMへ
      </div>
    </AbsoluteFill>
  );
};

// ── 全体 ────────────────────────────────────────────
export const JeepReel: React.FC = () => {
  useFonts();
  const b = beat;
  // 拍に合わせた切り替え点
  const cuts = {
    reveal: 45,
    head: b(2), // 73
    badge: b(4), // 101
    wheel: b(6), // 129
    side1: b(8), // 156
    side2: b(12), // 212
    side2slow: b(14), // 240
    rear: b(16), // 268
    tail: b(19), // 310
    end: b(22), // 351
  };
  const len = (a: number, z: number) => z - a;

  return (
    <AbsoluteFill style={{background: INK}}>
      <Sequence durationInFrames={45}>
        <TextMaskIntro />
      </Sequence>
      <Sequence from={cuts.reveal} durationInFrames={len(cuts.reveal, cuts.head)}>
        <Reveal len={len(cuts.reveal, cuts.head)} />
      </Sequence>
      <Sequence from={cuts.head} durationInFrames={len(cuts.head, cuts.badge)}>
        <AbsoluteFill style={{background: INK}}>
          <Clip src="walk2.mp4" from={0.05} rate={1} scale={1.05} fx={0.42} fy={0.42} len={28} drift={0.06} />
          <CoolGrade />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={cuts.badge} durationInFrames={len(cuts.badge, cuts.wheel)}>
        <Detail src="badge.jpg" fx={0.62} fy={0.7} from={1.25} to={1.42} len={28} pan={-0.04} />
      </Sequence>
      <Sequence from={cuts.wheel} durationInFrames={len(cuts.wheel, cuts.side1)}>
        <Detail src="wheel.jpg" fx={0.5} fy={0.42} from={1.08} to={1.3} len={27} />
      </Sequence>
      <Sequence from={cuts.side1} durationInFrames={len(cuts.side1, cuts.side2)}>
        <AbsoluteFill style={{background: INK}}>
          <Clip src="walk1.mp4" from={0.2} rate={1.75} scale={1.12} fx={0.5} fy={0.5} len={56} />
          <CoolGrade />
        </AbsoluteFill>
      </Sequence>
      {/* tear-streak：ホイール → 横の映像。帯がずれて震える中で 156f に切り替える */}
      <Sequence from={cuts.side1 - 6} durationInFrames={13}>
        <TearStrips
          cutAt={6}
          dur={13}
          a={
            <Sequence from={-(cuts.side1 - 6 - cuts.wheel)}>
              <Detail src="wheel.jpg" fx={0.5} fy={0.42} from={1.08} to={1.3} len={27} />
            </Sequence>
          }
          b={
            <Sequence from={6}>
              <AbsoluteFill style={{background: INK}}>
                <Clip src="walk1.mp4" from={0.2} rate={1.75} scale={1.12} fx={0.5} fy={0.5} len={56} />
                <CoolGrade />
              </AbsoluteFill>
            </Sequence>
          }
        />
      </Sequence>
      <Sequence from={cuts.side2} durationInFrames={len(cuts.side2, cuts.side2slow)}>
        <AbsoluteFill style={{background: INK}}>
          <Clip src="walk2.mp4" from={2.0} rate={3} scale={1.08} fx={0.5} fy={0.5} len={28} drift={0.02} />
          <CoolGrade />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={cuts.side2slow} durationInFrames={len(cuts.side2slow, cuts.rear)}>
        <AbsoluteFill style={{background: INK}}>
          <Clip src="walk2.mp4" from={4.8} rate={0.9} scale={1.1} fx={0.5} fy={0.5} len={28} drift={0.05} />
          <CoolGrade />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={cuts.rear} durationInFrames={len(cuts.rear, cuts.tail)}>
        <AbsoluteFill style={{background: INK}}>
          <Clip src="walk1.mp4" from={12.8} rate={1.4} scale={1.1} fx={0.5} fy={0.52} len={42} />
          <CoolGrade />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={cuts.tail} durationInFrames={len(cuts.tail, cuts.end)}>
        <TailPunch len={len(cuts.tail, cuts.end)} />
      </Sequence>
      <Sequence from={cuts.end}>
        <EndCard />
      </Sequence>

      {/* ── v2：文字と演出（窓の中。黒帯より下の層） ── */}
      <Sequence from={cuts.head} durationInFrames={len(cuts.head, cuts.badge)}>
        <ScanBracket x={500} y={720} w={380} h={360} len={len(cuts.head, cuts.badge)} />
        <KText
          x={72}
          y={1400}
          len={len(cuts.head, cuts.badge)}
          lines={[
            {text: 'ROUND HEADLIGHTS', size: 28, weight: 500, tracking: '0.3em', color: 'rgba(240,245,252,0.65)'},
            {text: '丸目のヘッドライト', size: 60, font: 'jp'},
          ]}
        />
      </Sequence>
      <Sequence from={cuts.badge} durationInFrames={len(cuts.badge, cuts.wheel)}>
        <SpreadWord word="SAHARA" sub="GRADE" y={330} len={len(cuts.badge, cuts.wheel)} />
      </Sequence>
      <Sequence from={cuts.wheel} durationInFrames={len(cuts.wheel, cuts.side1)}>
        <ScanBracket x={345} y={1135} w={480} h={480} len={len(cuts.wheel, cuts.side1)} />
        <KText
          x={72}
          y={320}
          len={len(cuts.wheel, cuts.side1)}
          lines={[
            {text: '4WD', size: 170},
            {text: '四輪駆動', size: 40, font: 'jp', tracking: '0.3em', color: 'rgba(240,245,252,0.75)'},
          ]}
        />
      </Sequence>
      <Sequence from={cuts.side2} durationInFrames={len(cuts.side2, cuts.side2slow)}>
        <SpeedLines len={len(cuts.side2, cuts.side2slow)} />
      </Sequence>
      <Sequence from={cuts.side2slow + 2} durationInFrames={len(cuts.side2slow, cuts.rear) - 2}>
        <KText
          x={72}
          y={1330}
          len={len(cuts.side2slow, cuts.rear) - 2}
          lines={[
            {text: 'UNLIMITED', size: 96},
            {text: '4ドア・5人乗り', size: 48, font: 'jp'},
          ]}
        />
      </Sequence>
      <Sequence from={cuts.rear} durationInFrames={len(cuts.rear, cuts.tail)}>
        <KText
          x={1008}
          y={330}
          align="right"
          len={len(cuts.rear, cuts.tail)}
          lines={[
            {text: 'SKY ONE-TOUCH', size: 64},
            {text: 'POWER TOP', size: 64},
            {text: 'ボタンひとつで開く屋根', size: 36, font: 'jp', weight: 500, color: 'rgba(240,245,252,0.8)'},
          ]}
        />
      </Sequence>

      {/* 光のフラッシュ：ドロップ、2回目の衝撃、最後のカードの3回だけ */}
      <Sequence from={cuts.reveal - 2} durationInFrames={12}>
        <FlashCut duration={12} />
      </Sequence>
      <Sequence from={cuts.tail + 12} durationInFrames={10}>
        <FlashCut duration={10} />
      </Sequence>
      <Sequence from={cuts.end - 3} durationInFrames={10}>
        <FlashCut duration={10} />
      </Sequence>

      <Vignette strength={0.45} />
      <Grain opacity={0.09} />
      <Bars />
      <BarText />
      <Sequence durationInFrames={45}>
        <IntroText />
      </Sequence>
      <Sequence from={cuts.end}>
        <StoreLine />
      </Sequence>

      {/* 音 */}
      <Audio src={staticFile('audio/bgm.wav')} volume={0.9} />
      <Sequence from={30} durationInFrames={20}>
        <Audio src={staticFile('audio/whoosh.wav')} volume={0.7} />
      </Sequence>
      <Sequence from={cuts.reveal} durationInFrames={36}>
        <Audio src={staticFile('audio/impact.wav')} volume={1} />
      </Sequence>
      {[cuts.side2, cuts.rear].map((f) => (
        <Sequence key={f} from={f - 12} durationInFrames={18}>
          <Audio src={staticFile('audio/whoosh.wav')} volume={0.28} />
        </Sequence>
      ))}
      <Sequence from={cuts.side1 - 7} durationInFrames={14}>
        <Audio src={staticFile('audio/glitch.wav')} volume={0.5} />
      </Sequence>
      <Sequence from={cuts.tail + 2} durationInFrames={18}>
        <Audio src={staticFile('audio/whoosh.wav')} volume={0.55} />
      </Sequence>
      <Sequence from={cuts.tail + 14} durationInFrames={36}>
        <Audio src={staticFile('audio/impact.wav')} volume={0.85} />
      </Sequence>
      <Sequence from={cuts.end - 12} durationInFrames={18}>
        <Audio src={staticFile('audio/whoosh.wav')} volume={0.4} />
      </Sequence>
      {/* 数字が止まる音：DigitRoll は delay+i*4+22 で止まる（"420.0" の数字は i=0,1,2,4） */}
      {[0, 1, 2, 4].map((i) => (
        <Sequence key={i} from={cuts.end + 30 + i * 4 + 22} durationInFrames={4}>
          <Audio src={staticFile('audio/tick.wav')} volume={0.6} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
