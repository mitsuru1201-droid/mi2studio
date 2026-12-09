"""1本目（月曜）サンプル v2：AI生成の使用場面カット（857ルック）＋shotcraft系の文字演出。
素材:
  hf/assets/clips/c1,c2,c3,c4,c6.mp4  … Higgsfield MiniMax H3（静止画→5秒）
  hf/assets/img/s5_flat.jpg, s6_filming.jpg … GPT Image 2.6 の静止画
  hf/assets/voice/v01..v09.mp3 … Fish Audio s3-pro／信ボイスver1.0
  hf/assets/sfx/*.wav … ffmpeg で合成した効果音（自作）
使い方: python3 tools/build_day1.py
"""
import html, os

HF = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "hf")

# ナレーションの開始時刻（秒）と長さ
VO = {"v01": (0.25, 2.12), "v02": (2.45, 2.12), "v03": (4.85, 1.85), "v04": (7.0, 7.37),
      "v05": (14.75, 2.98), "v06": (18.05, 4.99), "v07": (23.4, 4.23), "v08": (27.9, 4.88), "v09": (33.2, 3.24)}
TOTAL = 37.6

# 字幕：(声, 開始オフセット, 終了オフセット, 文字, 強調語)  ※無音検出で区切り位置を合わせた
CAPS = [
    ("v01", 0.14, 1.21, "スマホを構えたまま、", None), ("v01", 1.42, 2.0, "手が止まる。", None),
    ("v02", 0.14, 1.20, "何を撮ればいいのか、", None), ("v02", 1.20, 1.95, "分からない。", None),
    ("v03", 0.14, 0.62, "答えは、", None), ("v03", 0.72, 1.75, "「使用場面」です。", "使用場面"),
    ("v04", 0.15, 1.05, "私たちが分析した", None), ("v04", 1.05, 2.05, "投稿データでは、", None),
    ("v04", 2.34, 3.16, "商品やサービスを", None), ("v04", 3.16, 3.98, "使っている場面を", "使っている場面"),
    ("v04", 3.98, 4.75, "見せた動画は、", None), ("v04", 5.08, 6.15, "バイラルになる確率が", None),
    ("v04", 6.24, 7.30, "1.4倍でした。", "1.4倍"),
    ("v05", 0.14, 1.04, "きれいな店内でも、", None), ("v05", 1.04, 2.13, "商品だけの置き撮りでも", None),
    ("v05", 2.13, 2.90, "ありません。", None),
    ("v06", 0.14, 1.20, "髪を切る手元。", None), ("v06", 1.73, 3.00, "料理を取り分ける瞬間。", None),
    ("v06", 3.54, 4.90, "相談にうなずく表情。", None),
    ("v07", 0.14, 0.80, "完成品より、", None), ("v07", 0.80, 1.46, "使われている", None),
    ("v07", 1.46, 2.23, "途中のほうが、", "途中"), ("v07", 2.23, 3.0, "見る人は自分に", None),
    ("v07", 3.0, 4.15, "置き換えられます。", None),
    ("v08", 0.14, 0.83, "今日やることは、", None), ("v08", 0.83, 1.40, "ひとつだけ。", None),
    ("v08", 2.14, 3.0, "いちばん使われている", None), ("v08", 3.0, 3.6, "瞬間を、", None),
    ("v08", 3.73, 4.80, "10秒撮ってください。", "10秒"),
    ("v09", 0.14, 1.36, "撮った素材の活かし方は、", None), ("v09", 1.46, 2.04, "プロフィールの", None),
    ("v09", 2.04, 3.20, "無料アカウント診断で。", "無料アカウント診断"),
]

# 映像：(id, src, start, duration, media_start, rate)
VIDS = [
    ("c1a", "assets/clips/c1.mp4", 0, 4.75, 0, 1.0),
    ("c2mask", "assets/clips/c2.mp4", 4.75, 2.2, 0, 1.0),
    ("c3a", "assets/clips/c3.mp4", 6.95, 7.65, 0, 0.66),
    ("c2b", "assets/clips/c2.mp4", 17.9, 1.8, 1.6, 1.0),
    ("c3b", "assets/clips/c3.mp4", 19.7, 1.8, 0.8, 1.0),
    ("c4a", "assets/clips/c4.mp4", 21.5, 1.8, 0.6, 1.0),
    ("c2c", "assets/clips/c2.mp4", 23.3, 4.45, 0, 0.72),
    ("c6a", "assets/clips/c6.mp4", 27.75, 5.25, 0, 0.95),
]
IMGS = [("s5", "assets/img/s5_flat.jpg", 14.6, 3.3), ("s6", "assets/img/s6_filming.jpg", 33.0, 4.6)]

SFX = [("whoosh", 4.45), ("impact", 5.57), ("whoosh", 6.6), ("tick", 12.2), ("tick", 12.45), ("tick", 12.7),
       ("tick", 12.95), ("impact", 13.25), ("whoosh", 14.4), ("impact", 15.8), ("impact", 16.9),
       ("whoosh", 17.75), ("tick", 18.0), ("whoosh", 19.55), ("tick", 19.8), ("whoosh", 21.35), ("tick", 21.6),
       ("whoosh", 23.15), ("chime", 26.1), ("whoosh", 27.6), ("shutter", 31.6), ("whoosh", 32.85), ("chime", 33.4)]
SFX_LEN = {"whoosh": 0.55, "impact": 0.5, "tick": 0.035, "shutter": 0.15, "chime": 0.35}
SFX_VOL = {"whoosh": 0.5, "impact": 0.7, "tick": 0.6, "shutter": 0.7, "chime": 0.5}

def T(v, off=0.0):
    return round(VO[v][0] + off, 3)

def esc(s): return html.escape(s)

def cap_html(i, c):
    v, a, b, text, hl = c
    t = esc(text)
    if hl:
        t = t.replace(esc(hl), f'<em>{esc(hl)}</em>')
    return (f'      <div id="cap{i:02d}" class="clip cap" data-start="{T(v, a)}" data-duration="{round(b - a, 3)}" '
            f'data-track-index="{30 + i % 2}"><span>{t}</span></div>')

vid_html = [
    f'      <video id="{i}" class="clip vid" src="{s}" data-start="{st}" data-duration="{d}" data-media-start="{ms}" '
    f'data-playback-rate="{r}" data-track-index="{1 + n % 2}" muted playsinline></video>'
    for n, (i, s, st, d, ms, r) in enumerate(VIDS)]
img_html = [f'      <img id="{i}" class="clip vid" src="{s}" data-start="{st}" data-duration="{d}" data-track-index="3" />'
            for i, s, st, d in IMGS]
vo_html = [f'      <audio id="vo_{k}" class="clip" src="assets/voice/{k}.mp3" data-start="{s}" data-duration="{d}" '
           f'data-volume="1" data-track-index="{10 + n % 2}"></audio>' for n, (k, (s, d)) in enumerate(VO.items())]
sfx_html = [f'      <audio id="sfx{n:02d}" class="clip" src="assets/sfx/{k}.wav" data-start="{t}" data-duration="{SFX_LEN[k]}" '
            f'data-volume="{SFX_VOL[k]}" data-track-index="{12 + n % 3}"></audio>' for n, (k, t) in enumerate(SFX)]
cap_list = [cap_html(i, c) for i, c in enumerate(CAPS)]

G = f"""
      <!-- A フック -->
      <div id="gA" class="clip layer" data-start="0" data-duration="4.75" data-track-index="20">
        <div class="vf"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i></div>
        <div class="rec"><b id="recdot"></b>REC <span>00:00:03</span></div>
        <div class="kick top1">撮る時間がない店へ</div>
        <h1 class="head top2"><span class="ln" id="hA1">何を撮れば、</span><span class="ln" id="hA2">いいのか。</span></h1>
      </div>
      <!-- B 概念（文字の中に映像） -->
      <div id="gBm" class="clip layer" data-start="4.75" data-duration="2.2" data-track-index="19">
        <div id="maskword"><span>使用場面</span></div>
      </div>
      <div id="gB" class="clip layer" data-start="4.75" data-duration="2.2" data-track-index="20">
        <div class="kick midk" id="kB">答えは</div>
        <div class="mono subB" id="subB">USE SCENE ／ 使われている瞬間</div>
      </div>
      <!-- C データ -->
      <div id="gC" class="clip layer" data-start="6.95" data-duration="7.65" data-track-index="20">
        <div class="dim" id="dimC"></div>
        <div class="kick top1 mono">DATA ／ 投稿データ分析</div>
        <div class="hud" id="hud"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i>
          <div class="row" id="rowNo"><span class="lab">その他の動画</span><span class="val">×1.0</span></div>
          <div class="row hot" id="rowYes"><span class="lab">使用場面あり</span><span class="val big">×<b id="cnt">1.0</b></span></div>
          <div class="bar"><i id="barNo"></i></div><div class="bar hotbar"><i id="barYes"></i></div>
          <div class="note">バイラルになる確率</div>
        </div>
        <div class="src mono">出典：Mayaデータ（自社分析）</div>
      </div>
      <!-- D 否定 -->
      <div id="gD" class="clip layer" data-start="14.6" data-duration="3.3" data-track-index="20">
        <div class="dim"></div>
        <div class="kick top1 mono">NG ／ よくある撮り方</div>
        <div class="ngtag" id="ng1">きれいな店内</div><div class="ngtag" id="ng2">置き撮り</div>
        <div class="cross" id="cross">✕</div>
      </div>
      <!-- E 具体例 -->
      <div id="gE" class="clip layer" data-start="17.9" data-duration="5.4" data-track-index="20">
        <div class="case" id="case1"><span class="mono">CASE 01</span>美容室</div>
        <div class="case" id="case2"><span class="mono">CASE 02</span>飲食店</div>
        <div class="case" id="case3"><span class="mono">CASE 03</span>士業・相談</div>
        <div class="flash" id="fl1"></div><div class="flash" id="fl2"></div>
      </div>
      <!-- F 理由 -->
      <div id="gF" class="clip layer" data-start="23.3" data-duration="4.45" data-track-index="20">
        <div class="kick top1 mono">WHY ／ 自分に置き換えられる</div>
        <div class="track" id="trk"><i id="trkfill"></i><b id="pin">ここを撮る</b></div>
        <div class="ends"><span>使い始め</span><span>完成</span></div>
        <h1 class="head top3" id="hF"><span class="ln">完成より、</span><span class="ln"><em>途中</em>。</span></h1>
      </div>
      <!-- G 今日の一歩 -->
      <div id="gG" class="clip layer" data-start="27.75" data-duration="5.25" data-track-index="20">
        <div class="vf"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i></div>
        <div class="rec"><b id="recdot2"></b>REC <span id="timer">00:00:00</span></div>
        <div class="kick top1">今日やるのは、ひとつだけ</div>
        <div class="ten" id="ten">10<small>秒</small></div>
      </div>
      <!-- H CTA -->
      <div id="gH" class="clip layer" data-start="33.0" data-duration="4.6" data-track-index="20">
        <div class="dim heavy"></div>
        <div class="ctabox" id="cta">
          <div class="kick">撮った素材の活かし方は</div>
          <div class="pill" id="pill">無料アカウント診断</div>
          <div class="sub">プロフィールのリンクから</div>
          <div class="handle mono">@857studio_jp</div>
        </div>
      </div>
      <div id="whiteflash" class="clip" data-start="4.5" data-duration="0.35" data-track-index="21"></div>
"""

CSS = """
      :root { --ink:#fff7ec; --amber:#ffb547; --teal:#4fe0d2; --red:#ff4b4b; --font:"Noto Sans JP"; --mono:"JetBrains Mono"; }
      * { margin:0; padding:0; box-sizing:border-box; }
      html, body { width:1080px; height:1920px; overflow:hidden; background:#05070c; }
      #root { position:relative; width:100%; height:100%; font-family:var(--font); color:var(--ink); background:#05070c; }
      .vid { position:absolute; inset:0; width:1080px; height:1920px; object-fit:cover; }
      .layer { position:absolute; inset:0; }
      .blackbg { background:#05070c; }
      #grad { position:absolute; inset:0; background:linear-gradient(180deg, rgba(0,0,0,.62) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 52%, rgba(0,0,0,.72) 78%, rgba(0,0,0,.8) 100%); }
      .dim { position:absolute; inset:0; background:rgba(4,8,14,.55); }
      .dim.heavy { background:rgba(4,8,14,.72); }
      .mono { font-family:var(--mono); letter-spacing:.06em; }
      .kick { position:absolute; left:120px; width:768px; font-size:34px; font-weight:700; color:var(--teal); letter-spacing:.1em; }
      .top1 { top:300px; }
      .head { position:absolute; left:120px; width:768px; font-weight:900; line-height:1.12; letter-spacing:-.01em; text-shadow:0 6px 30px rgba(0,0,0,.6); }
      .head .ln { display:block; font-size:104px; }
      .head em, .cap em { font-style:normal; color:var(--amber); }
      .top2 { top:356px; }
      .top3 { top:420px; }
      .vf i { position:absolute; width:70px; height:70px; border-color:rgba(255,255,255,.85); border-style:solid; }
      .vf .tl { left:96px; top:650px; border-width:5px 0 0 5px; } .vf .tr { right:96px; top:650px; border-width:5px 5px 0 0; }
      .vf .bl { left:96px; top:1270px; border-width:0 0 5px 5px; } .vf .br { right:300px; top:1270px; border-width:0 5px 5px 0; }
      .rec { position:absolute; right:120px; top:226px; font-family:var(--mono); font-size:30px; font-weight:700; display:flex; align-items:center; gap:12px; }
      .rec b { width:22px; height:22px; border-radius:50%; background:var(--red); display:inline-block; }
      #gBm { background:#05070c; mix-blend-mode:multiply; }
      #maskword { position:absolute; left:0; top:640px; width:1080px; height:420px; display:flex; align-items:center; justify-content:center; }
      #maskword span { color:#fff; font-size:250px; font-weight:900; letter-spacing:-.04em; line-height:1; }
      .midk { top:560px; text-align:center; left:156px; width:768px; color:var(--ink); font-size:44px; }
      .subB { position:absolute; top:1090px; left:120px; width:840px; text-align:center; font-size:32px; color:var(--amber); }
      .hud { position:absolute; left:120px; top:520px; width:660px; height:560px; padding:56px 50px; }
      .hud > i { position:absolute; width:56px; height:56px; border-color:var(--teal); border-style:solid; }
      .hud > .tl { left:0; top:0; border-width:4px 0 0 4px; } .hud > .tr { right:0; top:0; border-width:4px 4px 0 0; }
      .hud > .bl { left:0; bottom:0; border-width:0 0 4px 4px; } .hud > .br { right:0; bottom:0; border-width:0 4px 4px 0; }
      .row { display:flex; justify-content:space-between; align-items:baseline; margin-bottom:20px; }
      .row .lab { font-size:38px; font-weight:700; white-space:nowrap; }
      .row .val { font-family:var(--mono); font-size:52px; font-weight:700; color:#c9d1dc; }
      .row.hot .lab { color:var(--amber); }
      .row .val.big { font-size:128px; color:var(--amber); line-height:1; }
      .bar { height:18px; background:rgba(255,255,255,.12); margin:14px 0; border-radius:9px; overflow:hidden; }
      .bar i { display:block; height:100%; width:71%; background:#c9d1dc; border-radius:9px; }
      .hotbar i { width:100%; background:linear-gradient(90deg, var(--teal), var(--amber)); }
      .note { margin-top:18px; font-size:30px; color:#d9dee6; }
      .src { position:absolute; left:120px; top:1100px; font-size:24px; color:#aeb6c2; }
      .ngtag { position:absolute; left:160px; font-size:58px; font-weight:900; padding:14px 34px; border:5px solid var(--ink); background:rgba(0,0,0,.35); }
      #ng1 { top:520px; } #ng2 { top:680px; }
      .cross { position:absolute; left:590px; top:500px; font-size:280px; line-height:1; color:var(--red); font-weight:900; text-shadow:0 10px 40px rgba(0,0,0,.5); }
      .case { position:absolute; left:120px; top:330px; font-size:72px; font-weight:900; text-shadow:0 6px 30px rgba(0,0,0,.6); }
      .case span { display:block; font-size:30px; color:var(--amber); margin-bottom:6px; }
      .flash { position:absolute; inset:0; background:#fff; opacity:0; }
      #whiteflash { position:absolute; inset:0; background:#fff; }
      .track { position:absolute; left:120px; top:760px; width:660px; height:20px; background:rgba(255,255,255,.18); border-radius:10px; }
      #trkfill { position:absolute; left:0; top:0; height:100%; width:100%; border-radius:10px; background:linear-gradient(90deg, var(--teal), var(--amber)); }
      #pin { position:absolute; left:260px; top:-86px; background:var(--amber); color:#111; font-size:36px; font-weight:900; padding:6px 20px; border-radius:10px; white-space:nowrap; }
      .ends { position:absolute; left:120px; top:800px; width:660px; display:flex; justify-content:space-between; font-size:30px; font-weight:700; color:#dfe4ea; }
      .ten { position:absolute; left:120px; top:560px; width:660px; text-align:center; font-size:300px; font-weight:900; line-height:1; color:#fff; text-shadow:0 10px 50px rgba(0,0,0,.6); }
      .ten small { font-size:110px; }
      .ctabox { position:absolute; left:120px; top:560px; width:660px; display:flex; flex-direction:column; align-items:center; gap:30px; }
      .ctabox .kick { position:static; width:auto; color:var(--ink); font-size:40px; }
      .pill { background:var(--amber); color:#111; font-size:60px; font-weight:900; padding:34px 50px; border-radius:999px; }
      .ctabox .sub { font-size:40px; font-weight:700; }
      .handle { font-size:36px; color:var(--teal); }
      .cap { position:absolute; left:120px; top:1130px; width:660px; height:120px; display:flex; align-items:center; justify-content:center; }
      .cap span { white-space:nowrap; font-size:56px; font-weight:900; color:#fff; -webkit-text-stroke:12px rgba(0,0,0,.9); paint-order:stroke fill; letter-spacing:.01em; }
      #brand { position:absolute; left:120px; top:226px; font-family:var(--mono); font-size:26px; letter-spacing:.2em; color:rgba(255,255,255,.75); }
"""

JS = f"""
      const tl = gsap.timeline({{ paused: true }});
      const O = "power3.out", X = "expo.out";
      // 映像のゆっくりした寄り
      [["#c1a",0,4.4,1.0,1.12],["#c3a",6.95,7.6,1.12,1.0],["#s5",14.6,3.3,1.0,1.08],["#c2b",17.9,1.8,1.15,1.05],
       ["#c3b",19.7,1.8,1.05,1.15],["#c4a",21.5,1.8,1.12,1.02],["#c2c",23.3,4.4,1.0,1.1],["#c6a",27.75,5.2,1.0,1.06],["#s6",33.0,4.6,1.1,1.0]]
        .forEach(([q,s,d,a,b]) => tl.fromTo(q, {{ scale:a }}, {{ scale:b, duration:d, ease:"none" }}, s));
      // A：見出しは0フレーム目から見えている。2行目は「何を撮れば」の声で強調
      tl.fromTo("#hA2", {{ x:0 }}, {{ x:0, duration:0.01 }}, 0);
      tl.fromTo("#hA1", {{ scale:1 }}, {{ scale:1.04, duration:0.18, yoyo:true, repeat:1, ease:"power2.out", transformOrigin:"0 50%" }}, {T('v02')});
      tl.fromTo("#recdot", {{ opacity:1 }}, {{ opacity:0.15, duration:0.45, yoyo:true, repeat:9, ease:"none" }}, 0);
      // クラッシュズーム→白フラッシュ
      tl.to("#c1a", {{ scale:1.9, duration:0.3, ease:"expo.in" }}, 4.45);
      tl.fromTo("#whiteflash", {{ opacity:0 }}, {{ opacity:1, duration:0.15, yoyo:true, repeat:1, ease:"power2.out" }}, 4.5);
      // B：文字の中に映像
      tl.fromTo("#kB", {{ opacity:0, y:20 }}, {{ opacity:1, y:0, duration:0.25, ease:O }}, 4.85);
      tl.fromTo("#maskword span", {{ scale:1.6, opacity:0 }}, {{ scale:1, opacity:1, duration:0.32, ease:X }}, 5.5);
      tl.fromTo("#subB", {{ opacity:0 }}, {{ opacity:1, duration:0.3 }}, 5.9);
      tl.to("#maskword span", {{ scale:9, duration:0.45, ease:"expo.in" }}, 6.5);
      // C：データ
      tl.fromTo("#hud", {{ scale:1.15, opacity:0 }}, {{ scale:1, opacity:1, duration:0.4, ease:X }}, 7.1);
      tl.fromTo("#rowNo", {{ opacity:0, x:-40 }}, {{ opacity:1, x:0, duration:0.3, ease:O }}, 9.3);
      tl.fromTo("#barNo", {{ scaleX:0, transformOrigin:"0 50%" }}, {{ scaleX:1, duration:0.6, ease:O }}, 9.4);
      tl.fromTo("#rowYes", {{ opacity:0, x:-40 }}, {{ opacity:1, x:0, duration:0.3, ease:O }}, 10.2);
      tl.fromTo("#barYes", {{ scaleX:0.71, transformOrigin:"0 50%" }}, {{ scaleX:1, duration:1.0, ease:"power2.inOut" }}, 12.2);
      const c = {{ v:1.0 }};
      tl.to(c, {{ v:1.4, duration:1.0, ease:"power2.inOut", onUpdate:() => {{ document.getElementById("cnt").textContent = c.v.toFixed(1); }} }}, 12.2);
      tl.fromTo("#rowYes .big", {{ scale:1 }}, {{ scale:1.18, duration:0.16, yoyo:true, repeat:1, ease:"power2.out", transformOrigin:"100% 80%" }}, 13.22);
      // D：否定
      tl.fromTo("#ng1", {{ opacity:0, x:-50 }}, {{ opacity:1, x:0, duration:0.3, ease:O }}, 14.8);
      tl.fromTo("#ng2", {{ opacity:0, x:-50 }}, {{ opacity:1, x:0, duration:0.3, ease:O }}, 15.9);
      tl.fromTo("#cross", {{ scale:2.4, opacity:0 }}, {{ scale:1, opacity:1, duration:0.22, ease:"expo.out" }}, 16.9);
      tl.to("#ng1, #ng2", {{ opacity:0.35, duration:0.2 }}, 17.0);
      // E：具体例（カットごとに白コマ）
      [["#case1",18.0],["#case2",19.75],["#case3",21.55]].forEach(([q,t],i) => {{
        tl.fromTo(q, {{ opacity:0, x:-60 }}, {{ opacity:1, x:0, duration:0.25, ease:O }}, t);
        if (i < 2) tl.to(q, {{ opacity:0, duration:0.1 }}, t + 1.6);
      }});
      tl.fromTo("#fl1", {{ opacity:0.9 }}, {{ opacity:0, duration:0.18, immediateRender:false }}, 19.7);
      tl.fromTo("#fl2", {{ opacity:0.9 }}, {{ opacity:0, duration:0.18, immediateRender:false }}, 21.5);
      // F：進行バー
      tl.fromTo("#trkfill", {{ scaleX:0, transformOrigin:"0 50%" }}, {{ scaleX:1, duration:1.6, ease:"power1.inOut" }}, 23.5);
      tl.fromTo("#pin", {{ opacity:0, y:-20 }}, {{ opacity:1, y:0, duration:0.3, ease:"back.out(2)" }}, 24.9);
      tl.fromTo("#hF", {{ opacity:0, y:40 }}, {{ opacity:1, y:0, duration:0.35, ease:O }}, 25.6);
      // G：REC タイマーと10秒
      tl.fromTo("#recdot2", {{ opacity:1 }}, {{ opacity:0.15, duration:0.45, yoyo:true, repeat:9, ease:"none" }}, 27.75);
      const tm = {{ s:0 }};
      tl.to(tm, {{ s:10, duration:2.6, ease:"none", onUpdate:() => {{ document.getElementById("timer").textContent = "00:00:" + String(Math.floor(tm.s)).padStart(2,"0"); }} }}, 29.5);
      tl.fromTo("#ten", {{ scale:1.8, opacity:0 }}, {{ scale:1, opacity:1, duration:0.3, ease:X }}, 31.6);
      // H：CTA
      tl.fromTo("#cta", {{ opacity:0, y:50 }}, {{ opacity:1, y:0, duration:0.4, ease:O }}, 33.1);
      tl.fromTo("#pill", {{ boxShadow:"0 0 0px rgba(255,181,71,0)" }}, {{ boxShadow:"0 0 70px rgba(255,181,71,.8)", duration:0.6, yoyo:true, repeat:3, ease:"sine.inOut" }}, 34.2);
      // 字幕：ポップ
      document.querySelectorAll(".cap span").forEach((el) => {{
        tl.fromTo(el, {{ y:16, opacity:0 }}, {{ y:0, opacity:1, duration:0.12, ease:O }}, parseFloat(el.parentElement.dataset.start));
      }});
      window.__timelines["main"] = tl;
"""

doc = f"""<!doctype html>
<html lang="ja">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>{CSS}    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920">
{chr(10).join(vid_html)}
{chr(10).join(img_html)}
      <div id="grad"></div>
      <div id="brand">857 STUDIO</div>
{G}
{chr(10).join(cap_list)}
{chr(10).join(vo_html)}
{chr(10).join(sfx_html)}
    </div>
    <script>{JS}    </script>
  </body>
</html>
"""
open(os.path.join(HF, "index.html"), "w", encoding="utf-8").write(doc)
print("ok", TOTAL, len(CAPS), "captions")
