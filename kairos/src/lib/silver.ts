/**
 * 黒の中を流れる銀の光。トップの動く背景と、各ページの静止画（tools/silver.mjs）が同じ式を使う。
 * uView：向き（ラジアン）、細かさ、曲がり、集まり（＋で一点に集まり、－で広がる）
 * uRing：1にすると波紋になる
 */
export const SILVER = `
precision highp float;
uniform vec2 uR;uniform float uT,uF,uK,uP,uRing,uHead,uFoot;uniform vec4 uL,uView;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec2 px=gl_FragCoord.xy,p=(px-.5*uR)/min(uR.x,uR.y);
 float tall=step(uR.x,uR.y),a=uView.x,f=uF;
 vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*p*uView.y;
 q.y+=uView.z*(.13*sin(q.x*1.25+uT*.09)+.05*sin(q.x*2.6-uT*.13));
 q.y/=max(.12,1.-uView.w*q.x);
 vec2 o=p*uView.y+vec2(.62,.5);
 q=mix(q,vec2(atan(o.y,o.x)*1.1,length(o)*1.25-.75),uRing);
 float u=q.x,v=q.y;
 float big=n2(vec2(u*.55-f*.5,v*2.1+uT*.03));
 float mid=n2(vec2(u*.7-f*.9+7.,v*7.+big*1.2));
 float thin=n2(vec2(u*.9-f*1.5+3.,v*26.));
 float hair=n2(vec2(u*1.3-f*2.2,v*88.));
 float e=.46*big+.3*mid+.16*thin+.08*hair;
 float mass=smoothstep(.12,.75,abs(v+.02)+.1*(big-.5));
 float x=(e-.31)*1.35+mass*.5*(.55+.9*n2(vec2(u*.6-f*.35+20.,v*1.6)))-.02+.1*(1.-tall)+uK*.16;
 // 文字の後ろは黒に沈め、白い文字を必ず読ませる
 float fray=(mid-.5)*1.5+(thin-.5)*.9+(big-.5)*1.3;
 vec2 d=(px-uL.xy)/max(uL.zw,vec2(1.));
 float calm=uL.z<=0.?0.:1.-smoothstep(.95,3.1,length(vec2(d.x*.8,d.y))+max(0.,abs(d.y)-.75)*fray*1.5);
 float foot=(1.-smoothstep(.09,.3,px.y/uR.y+fray*.05));
 foot=max(foot*(1.-smoothstep(.45,.9,px.x/uR.x+fray*.08)),1.-smoothstep(.11,.21,px.y/uR.y+fray*.02))*uFoot;
 float head=smoothstep(.84,1.02,px.y/uR.y+fray*.03)*uHead;
 x=mix(x,.385*(1.-exp(-max(x,0.)*2.)),max(calm,max(foot,head)));
 // 磨いた金属の、明暗がくり返す映り込み
 float s=.5+.5*sin(x*7.+v*15.+thin*7.+mid*7.+u*.8),lit=smoothstep(.385,.53,x);
 vec3 m=mix(vec3(.049,.053,.063),vec3(.58,.61,.67),smoothstep(.08,.55,s));
 m=mix(m,vec3(.93,.95,.98),smoothstep(.55,.86,s));
 m=mix(m,vec3(1.),smoothstep(.9,1.,s)*smoothstep(.45,.7,hair+.2*thin)*.9*lit*lit);
 vec3 c=mix(vec3(.0314),m,lit);
 c*=1.-.045*(.5+.5*cos(px.x*6.2831/max(3.,floor(2.2*uP+.5))));
 c+=(h1(px+fract(uT)*61.)-.5)*(.03+.05*(1.-max(c.r,max(c.g,c.b))));
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`

/** トップの背景の、最初の1枚の時刻と流れ。静止画（hero.jpg / hero-m.jpg）と同じ値にして、差し替わりを見せない */
export const START = { t: 40, flow: 5 }

export type Frame = {
  t: number; flow: number; heat: number; dpr: number
  /** 暗く沈める範囲。中心x, 中心y, 半幅, 半高（すべて画素、上が0） */
  calm?: [number, number, number, number]
  head?: number; foot?: number; ring?: number
  view?: [number, number, number, number]
}

export function createSilver(gl: WebGLRenderingContext) {
  const pr = gl.createProgram()
  for (const [type, src] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, SILVER]] as const) {
    const s = gl.createShader(type)
    if (!s) return null
    gl.shaderSource(s, src)
    gl.compileShader(s)
    gl.attachShader(pr, s)
    gl.deleteShader(s)
  }
  gl.linkProgram(pr)
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null
  gl.useProgram(pr)
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const at = gl.getAttribLocation(pr, 'a')
  gl.enableVertexAttribArray(at)
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
  const [R, T, F, K, P, G, H, O, L, V] = ['uR', 'uT', 'uF', 'uK', 'uP', 'uRing', 'uHead', 'uFoot', 'uL', 'uView'].map((n) => gl.getUniformLocation(pr, n))
  return {
    draw(o: Frame) {
      const { width: w, height: h } = gl.canvas
      const c = o.calm ?? [0, 0, 0, 0]
      gl.viewport(0, 0, w, h)
      gl.uniform2f(R, w, h)
      gl.uniform1f(T, o.t)
      gl.uniform1f(F, o.flow)
      gl.uniform1f(K, o.heat)
      gl.uniform1f(P, o.dpr)
      gl.uniform1f(G, o.ring ?? 0)
      gl.uniform1f(H, o.head ?? 0)
      gl.uniform1f(O, o.foot ?? 0)
      gl.uniform4f(L, c[0], h - c[1], c[2], c[3])
      gl.uniform4f(V, ...(o.view ?? ([w < h ? 0.86 : 0.6, 1, 1, 0] as const)))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    free() { gl.deleteBuffer(buf); gl.deleteProgram(pr) },
  }
}
