'use client'
import { useEffect, useRef } from 'react'
import { useReducedMotion, type MotionValue } from 'framer-motion'
import { LETTERS } from './Logo'

/**
 * 透明な塊がロゴの上を通り、文字と背後の光を屈折させる。
 * 塊の外側は透明なので、下にある本物のロゴ（SVG）はそのまま残る。
 * WebGL が使えない・動きを減らす設定・描画が重い端末では、何も出さずロゴだけになる。
 */
const PASS = 4.6 // 通過にかける秒数
const REST = 2.6 // 何もない間
const FIRST = 2.4 // 最初の登場まで（ロゴの登場を待つ）

const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'
const FRAG = `
precision highp float;
uniform vec2 uCenter;      // ロゴ中心（canvas px、左上原点）
uniform float uUnit;       // ロゴ半幅 px
uniform float uH;          // canvas 高さ px
uniform vec4 uBg;          // 背景画像の左上 px と 1/大きさ
uniform float uDim, uS, uT, uSize;
uniform sampler2D uLogo, uBack;

float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6.;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float ell(vec3 p,vec3 r){float k=length(p/r);return (k-1.)*min(r.x,min(r.y,r.z));}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float path(float lag){float s=clamp(uS-lag,-1.35,1.35);return 1.62*(.58*s+.42*s*s*s);}

float map(vec3 p){
  float t=uT,z=uSize;p.y-=.05*z;
  vec3 a=p-vec3(path(0.),.03*sin(t*1.1)*z,0.);
  a.xy*=rot(.5*sin(t*.55)+.35);a.xz*=rot(t*.5);
  float d=box(a,vec3(.27,.17,.13)*z,.1*z);
  vec3 b=p-vec3(path(.2),(-.03+.05*sin(t*.9+1.))*z,.02);
  b.xy*=rot(-.4+.4*sin(t*.7));b.yz*=rot(t*.6);
  d=smin(d,ell(b,vec3(.27,.13,.14)*z),.2*z);
  vec3 c=p-vec3(path(-.17),(.08+.08*sin(t*1.3+2.))*z,0.);
  d=smin(d,length(c)-.085*z,.17*z);
  vec3 e=p-vec3(path(.4),(.02+.08*cos(t*1.2))*z,0.);
  d=smin(d,ell(e,vec3(.12,.075,.08)*z),.13*z);
  return d+.01*z*sin(5.*p.x/z+t)*sin(6.*p.y/z-t*.8);
}
vec3 nor(vec3 p){vec2 e=vec2(.016,-.016)*uSize;return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}

vec3 scene(vec2 q){
  vec2 px=uCenter+vec2(q.x,-q.y)*uUnit;
  vec2 uv=(px-uBg.xy)*uBg.zw;
  uv=1.-abs(1.-mod(uv,2.));
  vec3 col=texture2D(uBack,uv).rgb;
  col=mix(col,vec3(.031),uDim);
  vec2 l=vec2(q.x*.5+.5,.5-q.y*(2461./313.)*.5);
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
  vec3 col=vec3(0.),sum=vec3(0.);
  for(int i=0;i<7;i++){
    float f=(float(i)+grain)/7.;
    vec3 g=refract(r,m,1.163+.075*f);
    if(dot(g,g)<.01)g=reflect(r,m);
    float dz=max(-g.z,.3);
    vec2 h=o.xy+g.xy/dz*(o.z+.42*uSize);
    vec3 k=vec3(max(0.,1.-abs(f-.12)*2.4),max(0.,1.-abs(f-.5)*2.4),max(0.,1.-abs(f-.88)*2.4));
    col+=scene(h)*k;sum+=k;
  }
  col/=sum;
  // 色ずれは縁に気配だけ残す
  col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,.5);
  float rim=pow(1.-clamp(n.z,0.,1.),3.);
  float spec=pow(max(dot(n,normalize(vec3(-.45,.75,.6))),0.),38.);
  col=col*(1.-.25*rim)+rim*.2+spec*.35;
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
    const U = { center: u('uCenter'), unit: u('uUnit'), h: u('uH'), bg: u('uBg'), dim: u('uDim'), s: u('uS'), t: u('uT'), size: u('uSize') }
    gl.uniform1i(u('uBack'), 0)
    gl.uniform1i(u('uLogo'), 1)

    texture(gl, 1)
    const art = document.createElement('canvas')
    art.width = 2048
    art.height = 256
    const c = art.getContext('2d')
    if (!c) return
    c.scale(2048 / 2461, 256 / 313)
    c.translate(0, 4)
    c.fillStyle = '#fff'
    for (const d of LETTERS) c.fill(new Path2D(d), 'evenodd')
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art)
    gl.generateMipmap(gl.TEXTURE_2D) // 縮んだ文字のギザつきを防ぐ
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    texture(gl, 0)

    let raf = 0, clock = 0, last = 0, scale = 1, slow = 0, frames = 0, visible = true, clean = true
    let source: HTMLImageElement | HTMLVideoElement | null = null

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw)
      const gap = last ? now - last : 16
      last = now
      if (shown.get() < 0.02) return
      clock += Math.min(gap, 50) / 1000

      const beat = clock - FIRST
      const turn = Math.floor(beat / (PASS + REST))
      const at = beat - turn * (PASS + REST)
      if (beat < 0 || at > PASS) {
        if (!clean) gl.clear(gl.COLOR_BUFFER_BIT)
        clean = true
        frames = slow = 0
        return
      }

      // 重い端末では解像度を落とし、それでも重ければやめる
      frames++
      if (gap > 30) slow++
      if (frames === 40) {
        if (slow > 20) {
          if (scale <= 0.5) return stop()
          scale -= 0.25
        }
        frames = slow = 0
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

      const s = (at / PASS) * 2 - 1
      gl.uniform2f(U.center, (mark.left + mark.width / 2 - box.left) * px, (mark.top + mark.height / 2 - box.top) * px)
      gl.uniform1f(U.unit, (mark.width / 2) * px)
      gl.uniform1f(U.h, H)
      gl.uniform1f(U.dim, dim.get())
      gl.uniform1f(U.s, (turn % 2 ? -s : s) * 1.55)
      gl.uniform1f(U.t, beat + 1)
      gl.uniform1f(U.size, innerWidth < 1024 ? 1.35 : 0.92)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      clean = false
    }
    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
      canvas.hidden = true
    }
    const toggle = () => {
      cancelAnimationFrame(raf)
      last = 0
      raf = visible && !canvas.hidden ? requestAnimationFrame(draw) : 0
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

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[max(300px,48vw)] max-h-svh w-screen -translate-x-1/2 -translate-y-1/2" />
}
