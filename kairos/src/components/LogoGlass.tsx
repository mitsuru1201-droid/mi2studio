'use client'
import { useEffect, useRef } from 'react'
import { useReducedMotion, type MotionValue } from 'framer-motion'
import { LETTERS, LOGO_H, LOGO_W } from './Logo'

/**
 * アメーバのような液体ガラスがロゴの上を這い、文字と背後の光を屈折させる。
 * 前へ足を伸ばし、体が流れて追いつき、ときどき雫がちぎれてまた戻る。
 * 塊の外側は透明なので、下にある本物のロゴ（SVG）はそのまま残る。
 * WebGL が使えない・動きを減らす設定・描画が重い端末では、何も出さずロゴだけになる。
 */
const FIRST = 1.8 // 現れるまで（ロゴの登場を待つ）
const BLOBS = 9

/** 体をつくる玉の位置と大きさ。単位はロゴの半幅、原点はロゴ中心、y は上向き。edge は画面の端までの距離 */
function body(t: number, size: number, edge: number, out: Float32Array) {
  const grow = 1 - Math.pow(1 - Math.min(t / 2.2, 1), 3)
  // 進んでは止まる、這うような歩み。両端では縮んで向きを変える
  const crawl = (lag: number) => {
    const w = 0.4 * t - 0.27 * Math.sin(1.45 * t) - lag - 1.25
    return [1.16 * Math.sin(w), 0.045 * Math.sin(w * 2.3 + 0.6) + 0.025 * Math.sin(t * 0.8 + lag * 4)]
  }
  const put = (i: number, x: number, y: number, r: number) => {
    // 画面の端では壁に触れたように止まり、体が切れて見えないようにする
    const wall = edge - r * size * 1.12 - 0.075
    const from = wall - 0.22
    const over = Math.abs(x) - from
    const inside = over > 0 ? Math.sign(x) * (from + 0.22 * (1 - Math.exp(-over / 0.22))) : x
    out.set([inside, y * size, r * size * (0.25 + 0.75 * grow)], i * 3)
  }
  const stretch = 0.16 + 0.07 * Math.sin(t * 0.72)
  const radii = [0.085, 0.122, 0.138, 0.115, 0.078]
  const at = radii.map((r, i) => {
    const [x, y] = crawl(i * stretch * size)
    const wob = 1 + 0.13 * Math.sin(t * 1.15 + i * 1.9)
    put(i, x, y + 0.03 * Math.sin(t * 0.9 + i * 2.2), r * wob)
    return [x, y]
  })
  // 伸び縮みする足
  for (let k = 0; k < 3; k++) {
    const [x, y] = at[k + 1]
    const a = k * 2.2 + t * (k % 2 ? -0.33 : 0.41) + Math.sin(t * 0.6 + k)
    const reach = (0.1 + 0.13 * Math.pow(0.5 + 0.5 * Math.sin(t * (0.62 + k * 0.17) + k * 2.4), 1.6)) * size
    put(5 + k, x + Math.cos(a) * reach * 1.25, y + (Math.sin(a) * reach * 0.95) / size, 0.06 - 0.01 * k)
  }
  // ちぎれて、また吸い込まれる雫
  const [x, y] = crawl((4 * stretch + 0.12 + 0.3 * Math.pow(Math.max(0, Math.sin(t * 0.55)), 2)) * size)
  put(8, x, y + 0.06 * Math.sin(t * 0.7), 0.05)
}

const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'
const FRAG = `
precision highp float;
uniform vec2 uCenter;      // ロゴ中心（canvas px、左上原点）
uniform float uUnit;       // ロゴ半幅 px
uniform float uH;          // canvas 高さ px
uniform vec4 uBg;          // 背景画像の左上 px と 1/大きさ
uniform float uDim, uT, uSize;
uniform vec3 uB[${BLOBS}];
uniform sampler2D uLogo, uBack;

float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6.;}
float map(vec3 p){
  float d=9.,z=uSize;
  for(int i=0;i<${BLOBS};i++){
    // 奥行きは少しつぶして、平たい生き物にする
    d=smin(d,length(vec3(p.xy-uB[i].xy,p.z*1.25))-uB[i].z,.15*z);
  }
  vec3 q=p/z;
  float ripple=sin(7.*q.x+uT*.9)*sin(8.*q.y-uT*.7)+.6*sin(13.*q.x-uT*1.1+4.*q.y)*sin(6.*q.z+uT*.5);
  return (d+.011*z*ripple)*.8;
}
vec3 nor(vec3 p){vec2 e=vec2(.016,-.016)*uSize;return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}

vec3 scene(vec2 q){
  vec2 px=uCenter+vec2(q.x,-q.y)*uUnit;
  vec2 uv=(px-uBg.xy)*uBg.zw;
  uv=1.-abs(1.-mod(uv,2.));
  vec3 col=texture2D(uBack,uv).rgb;
  col=mix(col,vec3(.031),uDim);
  vec2 l=vec2(q.x*.5+.5,.5-q.y*(${LOGO_W}./${LOGO_H}.)*.5);
  float m=step(0.,l.x)*step(l.x,1.)*step(0.,l.y)*step(l.y,1.);
  return mix(col,vec3(1.),texture2D(uLogo,l).a*m);
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uH-gl_FragCoord.y);
  vec2 q=vec2(px.x-uCenter.x,uCenter.y-px.y)/uUnit;
  float w=1.4/uUnit,near=1.,z=.5*uSize,d;
  vec3 p;bool hit=false;
  for(int i=0;i<56;i++){
    p=vec3(q,z);d=map(p);near=min(near,d);
    if(d<.0012){hit=true;break;}
    z-=d*.8;if(z<-.5*uSize)break;
  }
  if(!hit&&near>w){gl_FragColor=vec4(0.);return;}
  float cover=hit?1.:1.-near/w;
  vec3 n=nor(p),r=refract(vec3(0.,0.,-1.),n,1./1.2);
  vec3 o=p-n*.006;float s=.01;
  for(int i=0;i<22;i++){float k=-map(o+r*s);if(k<.0015)break;s+=k*.9;}
  o+=r*s;vec3 m=-nor(o);
  float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  // 屈折のずれを2つに分け、色の差は水色と紫だけで見せる
  vec3 lo=vec3(0.),hi=vec3(0.);
  for(int i=0;i<8;i++){
    float f=(float(i)+grain)/8.;
    vec3 g=refract(r,m,1.15+.1*f);
    if(dot(g,g)<.01)g=reflect(r,m);
    float dz=max(-g.z,.3);
    vec3 c=scene(o.xy+g.xy/dz*(o.z+.42*uSize));
    if(i<4)lo+=c*.25;else hi+=c*.25;
  }
  vec3 col=min(lo,hi)+max(lo-hi,0.)*vec3(.6,.25,1.)*1.5+max(hi-lo,0.)*vec3(.3,.85,1.)*1.4;
  float edge=1.-clamp(n.z,0.,1.),rim=pow(edge,1.7);
  // 縁の光。内側は水色、外へ向かって紫
  vec3 tint=mix(vec3(.47,.84,1.),vec3(.5,.18,.95),smoothstep(.3,.85,edge+.18*sin(p.x*5./uSize+uT*.6)));
  float spec=pow(max(dot(n,normalize(vec3(-.45,.75,.6))),0.),38.);
  col*=mix(vec3(1.),tint*1.15,smoothstep(.12,.7,edge)*.75);
  col=col*(1.-.4*rim)+tint*rim*1.1+spec*.45;
  gl_FragColor=vec4(min(col,1.)*cover,cover);
}`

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

function texture(gl: WebGLRenderingContext, unit: number) {
  gl.activeTexture(gl.TEXTURE0 + unit)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([60, 60, 60, 255]))
}

export function LogoGlass({ shown, dim }: { shown: MotionValue<number>; dim: MotionValue<number> }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const still = useReducedMotion()

  useEffect(() => {
    const canvas = ref.current
    const hero = canvas?.closest('section')
    const logo = canvas?.parentElement?.querySelector('svg')
    if (still || !canvas || !hero || !logo) return
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' })
    const prog = gl && compile(gl)
    if (!gl || !prog) return

    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const a = gl.getAttribLocation(prog, 'a')
    gl.enableVertexAttribArray(a)
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
    const u = (n: string) => gl.getUniformLocation(prog, n)
    const U = { center: u('uCenter'), unit: u('uUnit'), h: u('uH'), bg: u('uBg'), dim: u('uDim'), t: u('uT'), size: u('uSize'), b: u('uB') }
    const blobs = new Float32Array(BLOBS * 3)
    gl.uniform1i(u('uBack'), 0)
    gl.uniform1i(u('uLogo'), 1)

    texture(gl, 1)
    const art = document.createElement('canvas')
    art.width = 2048
    art.height = 256
    const c = art.getContext('2d')
    if (!c) return
    c.scale(2048 / LOGO_W, 256 / LOGO_H)
    c.fillStyle = '#fff'
    for (const d of LETTERS) c.fill(new Path2D(d), 'evenodd')
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art)
    gl.generateMipmap(gl.TEXTURE_2D) // 縮んだ文字のギザつきを防ぐ
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    texture(gl, 0)

    let raf = 0, clock = 0, last = 0, scale = 1, spent = 0, frames = 0, visible = true, stopped = false
    let source: HTMLImageElement | HTMLVideoElement | null = null

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw)
      const gap = last ? now - last : 16
      last = now
      if (shown.get() < 0.02) return
      clock += Math.min(gap, 100) / 1000

      const beat = clock - FIRST
      if (beat < 0) return

      // 省電力などの毎秒30コマは正常。それより遅い時だけ解像度を落とし、ほとんど動かない端末でだけ消す
      frames++
      spent += Math.min(gap, 400)
      if (frames === 40) {
        const mean = spent / frames
        if (scale > 0.5 && mean > 42) scale -= 0.25
        else if (scale <= 0.5 && mean > 160) return stop()
        frames = spent = 0
      }

      const box = canvas.getBoundingClientRect()
      const mark = logo.getBoundingClientRect()
      const px = Math.min(Math.max(devicePixelRatio, 1.4), 1.75) * scale
      const W = Math.round(box.width * px), H = Math.round(box.height * px)
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W
        canvas.height = H
        gl.viewport(0, 0, W, H)
      }

      const video = hero.querySelector('video')
      const image = hero.querySelector('img')
      const next = video && video.readyState > 1 && !video.paused ? video : image?.complete && image.naturalWidth ? image : null
      if (next && (next !== source || next === video)) {
        try {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, next)
        } catch { /* 読めない時は無地のグレーのまま */ }
        source = next
      }
      if (next) {
        const b = next.getBoundingClientRect()
        const nw = next instanceof HTMLVideoElement ? next.videoWidth : next.naturalWidth
        const nh = next instanceof HTMLVideoElement ? next.videoHeight : next.naturalHeight
        const k = Math.max(b.width / nw, b.height / nh) // object-cover
        const w = nw * k * px, h = nh * k * px
        gl.uniform4f(U.bg, (b.left + b.width / 2 - box.left) * px - w / 2, (b.top + b.height / 2 - box.top) * px - h / 2, 1 / w, 1 / h)
      }

      gl.uniform2f(U.center, (mark.left + mark.width / 2 - box.left) * px, (mark.top + mark.height / 2 - box.top) * px)
      gl.uniform1f(U.unit, (mark.width / 2) * px)
      gl.uniform1f(U.h, H)
      gl.uniform1f(U.dim, dim.get())
      gl.uniform1f(U.t, beat + 1)
      const size = innerWidth < 1024 ? 1.18 : 1
      body(beat, size, innerWidth / mark.width, blobs)
      gl.uniform3fv(U.b, blobs)
      gl.uniform1f(U.size, size)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
      stopped = true
      canvas.style.opacity = '0' // ふっと消す
    }
    const toggle = () => {
      cancelAnimationFrame(raf)
      last = 0
      raf = visible && !stopped ? requestAnimationFrame(draw) : 0
    }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; toggle() })
    io.observe(canvas)
    const lost = (e: Event) => { e.preventDefault(); stop() }
    canvas.addEventListener('webglcontextlost', lost)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      canvas.removeEventListener('webglcontextlost', lost)
    }
  }, [still, shown, dim])

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute left-1/2 transition-opacity duration-1000 top-1/2 h-[max(300px,48vw)] max-h-svh w-screen -translate-x-1/2 -translate-y-1/2" />
}
