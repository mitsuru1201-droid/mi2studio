'use client'
import { useEffect, useRef } from 'react'
import { useReducedMotion, type MotionValue } from 'framer-motion'
import { LETTERS, LOGO_H, LOGO_W } from './Logo'

/**
 * ロゴの後ろで立ちのぼる熱。左端のKから順に灯り、右へ行くほど高くなる。
 * 白い文字そのものは手前の SVG が担うので、WebGL が使えない端末でもロゴは必ず読める。
 * 動きを減らす設定では灯りきった1枚だけを描き、重い端末では解像度を落とし、それでも重ければその場で止める。
 */
const START = 1.1 // 文字が出そろい始めてから灯るまで（秒）
const SPREAD = 1.5 // KからSへ移るのにかかる秒数
const DPR = 1.5

// 文字の素材。上下左右に余白を持たせ、R=鋭い G=少しぼけ B=大きくぼけ
const PAD = 170
const TW = 1024
const TH = 256

const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'
const FRAG = `
precision highp float;
uniform vec4 uBox;       // ロゴの左上 px、幅、高さ（canvas px、左上原点）
uniform float uH, uT;
uniform sampler2D uTex;
const vec2 LOGO=vec2(${LOGO_W}.,${LOGO_H}.);
const float PAD=${PAD}.;

vec3 tex(vec2 p){ // p はロゴ座標（文字の高さ=300）
  vec2 uv=(p+PAD)/(LOGO+2.*PAD);
  vec2 m=step(vec2(0.),uv)*step(uv,vec2(1.));
  return texture2D(uTex,uv).rgb*m.x*m.y;
}
vec3 ramp(float v){
  vec3 c=mix(vec3(.3,.09,.72),vec3(.44,.15,.89),clamp(v/.27,0.,1.));
  c=mix(c,vec3(.66,.36,1.),clamp((v-.25)/.2,0.,1.));
  c=mix(c,vec3(.47,.84,1.),clamp((v-.43)/.19,0.,1.));
  c=mix(c,vec3(.89,.98,1.),clamp((v-.61)/.19,0.,1.));
  return mix(c,vec3(1.),clamp((v-.8)/.2,0.,1.));
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uH-gl_FragCoord.y);
  vec2 p=(px-uBox.xy)/uBox.zw*LOGO;
  float u=clamp(p.x/LOGO.x,0.,1.);
  float lit=smoothstep(0.,1.,(uT-u*${SPREAD.toFixed(1)})/1.1);
  if(lit<=0.){gl_FragColor=vec4(0.);return;}
  // 灯る瞬間に少し強く燃え、そのあと落ち着く
  float flare=1.+.45*exp(-pow((uT-u*${SPREAD.toFixed(1)}-1.)*1.7,2.));
  float breath=.86+.1*sin(uT*1.1-u*5.)+.08*sin(uT*1.9+u*11.);
  float rise=(24.+365.*pow(clamp((u-.16)/.68,0.,1.),1.35))*lit*breath*flare;
  float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float f=0.;
  for(int i=0;i<32;i++){
    float t=(float(i)+grain)/32.;
    float sway=(sin(p.x*.0042+t*2.6-uT*1.25)*30.+sin(p.x*.011-t*4.+uT*.9)*11.)*t*min(rise/200.,1.);
    vec3 s=tex(p+vec2(sway,rise*t));
    float w=mix(mix(s.r,s.g,smoothstep(0.,.16,t)),s.b,smoothstep(.12,.85,t));
    f=max(f,w*pow(1.-t,.8)*1.12);
  }
  vec3 s=tex(p);
  // 文字の高さの中は、すき間を暗く残して読みやすくする
  float inside=smoothstep(-6.,26.,p.y)*(1.-smoothstep(274.,306.,p.y));
  f*=1.-.6*inside;
  float glow=(s.g*.44+s.b*.3)*(1.-.45*inside);
  float v=(1.-(1.-min(f*.88,1.))*(1.-min(glow,1.)))*lit;
  float a=pow(smoothstep(0.,.3,v),1.4);
  vec3 c=ramp(v)+(grain-.5)*.02;
  gl_FragColor=vec4(clamp(c,0.,1.)*a,a);
}`

/** Safari は canvas の filter:blur を持たないため、自前でぼかす（箱ぼかし3回で滑らかになる） */
function blur(src: Float32Array, r: number) {
  let a = src.slice()
  const pass = (from: Float32Array, n: number, lines: number, step: number, jump: number) => {
    const out = new Float32Array(from.length)
    for (let l = 0; l < lines; l++) {
      const o = l * jump
      let sum = 0
      for (let i = 0; i <= r && i < n; i++) sum += from[o + i * step]
      for (let i = 0; i < n; i++) {
        out[o + i * step] = sum / (2 * r + 1)
        if (i + r + 1 < n) sum += from[o + (i + r + 1) * step]
        if (i - r >= 0) sum -= from[o + (i - r) * step]
      }
    }
    return out
  }
  for (let k = 0; k < 3; k++) a = pass(pass(a, TW, TH, 1, TW), TH, TW, TW, 1)
  return a
}

function letters() {
  const art = document.createElement('canvas')
  art.width = TW
  art.height = TH
  const c = art.getContext('2d', { willReadFrequently: true })
  if (!c) return null
  c.scale(TW / (LOGO_W + 2 * PAD), TH / (LOGO_H + 2 * PAD))
  c.translate(PAD, PAD)
  c.fillStyle = '#fff'
  for (const d of LETTERS) c.fill(new Path2D(d), 'evenodd')
  const raw = c.getImageData(0, 0, TW, TH).data
  const on = new Float32Array(TW * TH)
  for (let i = 0; i < on.length; i++) on[i] = raw[i * 4 + 3]
  const mid = blur(on, 4), far = blur(on, 20)
  const out = new Uint8Array(TW * TH * 4)
  for (let i = 0; i < on.length; i++) out.set([on[i], mid[i], far[i], 255], i * 4)
  return out
}

function compile(gl: WebGLRenderingContext) {
  const prog = gl.createProgram()
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(type)
    if (!s) return null
    gl.shaderSource(s, src)
    gl.compileShader(s)
    gl.attachShader(prog, s)
  }
  gl.linkProgram(prog)
  return gl.getProgramParameter(prog, gl.LINK_STATUS) ? prog : null
}

export function LogoHeat({ shown }: { shown: MotionValue<number> }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const still = useReducedMotion()

  useEffect(() => {
    const canvas = ref.current
    const logo = canvas?.parentElement?.querySelector('svg')
    if (!canvas || !logo) return
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' })
    const prog = gl && compile(gl)
    const art = prog && letters()
    if (!gl || !prog || !art) return

    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const a = gl.getAttribLocation(prog, 'a')
    gl.enableVertexAttribArray(a)
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, TW, TH, 0, gl.RGBA, gl.UNSIGNED_BYTE, art)
    const [uBox, uH, uT] = ['uBox', 'uH', 'uT'].map((n) => gl.getUniformLocation(prog, n))

    let raf = 0, last = 0, scale = 1, slow = 0, frames = 0, visible = true, frozen = !!still
    let clock = still ? 8 : -START

    const paint = () => {
      const px = Math.min(devicePixelRatio, DPR) * scale
      const W = Math.round(canvas.clientWidth * px), H = Math.round(canvas.clientHeight * px)
      if (!W || !H) return
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W
        canvas.height = H
        gl.viewport(0, 0, W, H)
      }
      const x = (canvas.clientWidth - logo.clientWidth) / 2, y = (canvas.clientHeight - logo.clientHeight) / 2
      gl.uniform4f(uBox, x * px, y * px, logo.clientWidth * px, logo.clientHeight * px)
      gl.uniform1f(uH, H)
      gl.uniform1f(uT, clock)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const gap = last ? now - last : 16
      last = now
      if (shown.get() < 0.02) return
      clock += Math.min(gap, 50) / 1000
      frames++
      if (gap > 30) slow++
      if (frames === 40) {
        if (slow > 20) {
          if (scale > 0.5) scale -= 0.25
          else if (clock > 6) {
            frozen = true
            cancelAnimationFrame(raf)
          }
        }
        frames = slow = 0
      }
      paint()
    }
    const toggle = () => {
      cancelAnimationFrame(raf)
      last = 0
      if (visible && !frozen) raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; toggle() })
    io.observe(canvas)
    const ro = new ResizeObserver(() => { if (frozen) paint() })
    ro.observe(canvas)
    const lost = () => { frozen = true; cancelAnimationFrame(raf); canvas.hidden = true }
    canvas.addEventListener('webglcontextlost', lost)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      canvas.removeEventListener('webglcontextlost', lost)
    }
  }, [still, shown])

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[480%] w-screen -translate-x-1/2 -translate-y-1/2" />
}
