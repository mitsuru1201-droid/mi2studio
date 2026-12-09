"""1本目（月曜）のサンプル動画 hf/index.html を生成する。
入力: hf/day1_lines.json（「/」が字幕の文節区切り）と hf/assets/voice/durations.json
使い方: python3 tools/build_day1.py
"""
import json, os, html

HF = os.path.join(os.path.dirname(__file__), "..", "hf")
lines = json.load(open(os.path.join(HF, "day1_lines.json"), encoding="utf-8"))
durs = json.load(open(os.path.join(HF, "assets/voice/durations.json")))

# ---- タイミング ----
t = 0.25
prev_scene = None
for ln in lines:
    if prev_scene and ln["scene"] != prev_scene:
        t += 0.45
    ln["start"] = round(t, 3)
    ln["dur"] = durs[ln["id"]]
    t += ln["dur"] + 0.18
    prev_scene = ln["scene"]
TOTAL = round(t + 1.6, 2)

scenes = {}
for ln in lines:
    s = scenes.setdefault(ln["scene"], {"start": ln["start"], "end": ln["start"] + ln["dur"]})
    s["end"] = ln["start"] + ln["dur"]
order = list(scenes)
for i, k in enumerate(order):  # 各シーンは次のシーンの頭まで出す
    s = scenes[k]
    s["s"] = 0 if i == 0 else round(s["start"] - 0.3, 3)
    nxt = scenes[order[i + 1]]["start"] - 0.3 if i + 1 < len(order) else TOTAL
    s["d"] = round(nxt - s["s"], 3)

# ---- 字幕：文節を 1 枚 14 字以内にまとめ、文字数で時間を割る ----
MAXC = 11
caps = []
for ln in lines:
    chunks = ln["text"].split("/")
    groups, cur = [], ""
    for c in chunks:
        if cur and len(cur + c) > MAXC:
            groups.append(cur); cur = c
        else:
            cur += c
    if cur: groups.append(cur)
    total_chars = sum(len(g) for g in groups)
    tt = ln["start"]
    for gi, g in enumerate(groups):
        d = ln["dur"] * len(g) / total_chars
        end_pad = 0.18 if gi == len(groups) - 1 else 0
        caps.append({"id": f"cap_{ln['id']}_{gi}", "text": g, "s": round(tt, 3), "d": round(d + end_pad, 3)})
        tt += d

def esc(s): return html.escape(s)

# ---- シーンの中身（SVG とテキスト）----
SC = {}
SC["hook"] = """
  <div class="kicker">撮る時間がない店へ</div>
  <svg class="phone" viewBox="0 0 300 560" width="300" height="560">
    <rect x="10" y="10" width="280" height="540" rx="44" fill="none" stroke="var(--ink)" stroke-width="10"/>
    <rect x="110" y="34" width="80" height="14" rx="7" fill="var(--ink)" opacity=".5"/>
    <circle class="rec" cx="64" cy="92" r="14" fill="#ff4d4d"/>
    <text x="88" y="101" fill="var(--ink)" font-size="38" font-weight="700" font-family="Noto Sans JP">REC</text>
    <text class="qmark" x="150" y="350" text-anchor="middle" fill="var(--amber)" font-size="200" font-weight="900" font-family="Noto Sans JP">?</text>
  </svg>
  <div class="thumb"></div>
  <div class="big hook-line">何を撮れば<br>いいか分からない</div>
"""
SC["concept"] = """
  <div class="kicker">答えはひとつ</div>
  <div class="mega">使用場面</div>
  <div class="bar-under"></div>
  <div class="sub">商品・サービスが<br><span class="hl">使われている</span>瞬間</div>
"""
SC["data"] = """
  <div class="kicker">投稿データ（Mayaデータ）</div>
  <div class="chart">
    <div class="col"><div class="b b1"></div><div class="lbl">その他の動画</div><div class="val">1.0</div></div>
    <div class="col"><div class="b b2"></div><div class="lbl">使用場面あり</div><div class="val amber"><span id="cnt">1.0</span>倍</div></div>
  </div>
  <div class="note">バイラルになる確率の比較</div>
"""
SC["not"] = """
  <div class="kicker">撮るのは、これじゃない</div>
  <div class="ng"><div class="card c1">きれいな店内</div><div class="x x1">×</div></div>
  <div class="ng"><div class="card c2">商品の置き撮り</div><div class="x x2">×</div></div>
"""
SC["scenes"] = """
  <div class="kicker">撮るのは、ここ</div>
  <div class="ic i1"><svg viewBox="0 0 120 120" width="150" height="150"><circle cx="34" cy="88" r="16" fill="none" stroke="var(--teal)" stroke-width="8"/><circle cx="86" cy="88" r="16" fill="none" stroke="var(--teal)" stroke-width="8"/><line x1="44" y1="76" x2="92" y2="14" stroke="var(--teal)" stroke-width="8" stroke-linecap="round"/><line x1="76" y1="76" x2="28" y2="14" stroke="var(--teal)" stroke-width="8" stroke-linecap="round"/></svg><span>髪を切る手元</span></div>
  <div class="ic i2"><svg viewBox="0 0 120 120" width="150" height="150"><path d="M14 62 h92 a46 46 0 0 1 -92 0z" fill="none" stroke="var(--amber)" stroke-width="8" stroke-linejoin="round"/><path class="steam" d="M44 48 q-8 -12 0 -22 q8 -10 0 -20 M64 48 q-8 -12 0 -22 q8 -10 0 -20 M84 48 q-8 -12 0 -22 q8 -10 0 -20" fill="none" stroke="var(--amber)" stroke-width="6" stroke-linecap="round"/></svg><span>料理を取り分ける瞬間</span></div>
  <div class="ic i3"><svg viewBox="0 0 120 120" width="150" height="150"><rect x="10" y="18" width="62" height="44" rx="14" fill="none" stroke="var(--ink)" stroke-width="7"/><rect x="48" y="58" width="62" height="44" rx="14" fill="none" stroke="var(--teal)" stroke-width="7"/><path d="M66 80 l10 10 l18 -20" fill="none" stroke="var(--teal)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg><span>相談にうなずく表情</span></div>
"""
SC["why"] = """
  <div class="kicker">見る人が自分ごとにできるのは</div>
  <div class="track"><div class="fill"></div><div class="pin"><div class="pin-l">ここを撮る</div></div></div>
  <div class="ends"><span>使い始め</span><span>完成</span></div>
  <div class="big">完成より<span class="hl">途中</span></div>
"""
SC["step"] = """
  <div class="kicker">今日やることは一つ</div>
  <svg class="ring" viewBox="0 0 400 400" width="400" height="400">
    <circle cx="200" cy="200" r="170" fill="none" stroke="#ffffff22" stroke-width="22"/>
    <circle class="arc" cx="200" cy="200" r="170" fill="none" stroke="var(--amber)" stroke-width="22" stroke-linecap="round" stroke-dasharray="1068" stroke-dashoffset="1068" transform="rotate(-90 200 200)"/>
  </svg>
  <div class="sec">10<small>秒</small></div>
  <div class="sub">いちばん使われている瞬間を撮る</div>
"""
SC["cta"] = """
  <div class="kicker">撮った素材の使い方は</div>
  <div class="btn">無料アカウント診断</div>
  <div class="sub">プロフィールのリンクから</div>
  <div class="handle">@857studio_jp</div>
"""

scene_html = []
for i, k in enumerate(order):
    s = scenes[k]
    scene_html.append(
        f'      <section id="sc_{k}" class="clip scene" data-start="{s["s"]}" data-duration="{s["d"]}" data-track-index="1"><div class="inner" id="in_{k}">{SC[k]}</div></section>'
    )
audio_html = [
    f'      <audio id="vo_{ln["id"]}" class="clip" src="assets/voice/{ln["id"]}.wav" data-start="{ln["start"]}" data-duration="{ln["dur"]}" data-track-index="{10 + i % 2}"></audio>'
    for i, ln in enumerate(lines)
]
cap_html = [
    f'        <div id="{c["id"]}" class="clip cap" data-start="{c["s"]}" data-duration="{c["d"]}" data-track-index="{20 + i % 2}"><span>{esc(c["text"])}</span></div>'
    for i, c in enumerate(caps)
]

S = {k: scenes[k]["s"] for k in order}
L = {ln["id"]: ln["start"] for ln in lines}

js = f"""
      const tl = gsap.timeline({{ paused: true }});
      const E = "power3.out";
      // 共通：各シーンの登場（hook は 0 フレーム目から見えている）
      {json.dumps([k for k in order if k != "hook"])}.forEach((k) => {{
        const s = {json.dumps(S)}[k];
        tl.fromTo("#in_" + k, {{ y: 60, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.35, ease: E }}, s);
      }});
      // hook
      tl.fromTo("#sc_hook .phone", {{ rotation: -4 }}, {{ rotation: 3, duration: 2.2, ease: "sine.inOut" }}, 0);
      tl.fromTo(".thumb", {{ x: 0, y: 0 }}, {{ x: 40, y: -30, duration: 0.6, ease: "sine.inOut", yoyo: true, repeat: 3 }}, 0.2);
      tl.fromTo(".rec", {{ opacity: 1 }}, {{ opacity: 0.15, duration: 0.4, yoyo: true, repeat: 9, ease: "none" }}, 0);
      tl.fromTo(".qmark", {{ scale: 0, transformOrigin: "50% 70%" }}, {{ scale: 1, duration: 0.4, ease: "back.out(2.5)" }}, {L["l02"]});
      tl.fromTo(".hook-line", {{ scale: 1 }}, {{ scale: 1.08, duration: 0.2, yoyo: true, repeat: 1, ease: "power2.out" }}, {L["l02"]});
      // concept
      tl.fromTo(".mega", {{ scale: 1.5, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.45, ease: "expo.out" }}, {S["concept"]} + 0.5);
      tl.fromTo(".bar-under", {{ scaleX: 0, transformOrigin: "0 50%" }}, {{ scaleX: 1, duration: 0.5, ease: E }}, {S["concept"]} + 0.9);
      // data
      tl.fromTo(".b1", {{ scaleY: 0, transformOrigin: "50% 100%" }}, {{ scaleY: 1, duration: 0.5, ease: E }}, {L["l05"]});
      tl.fromTo(".b2", {{ scaleY: 0, transformOrigin: "50% 100%" }}, {{ scaleY: 1, duration: 1.4, ease: "power2.out" }}, {L["l05"]} + 3.4);
      const c = {{ v: 1.0 }};
      tl.to(c, {{ v: 1.4, duration: 1.4, ease: "power2.out", onUpdate: () => {{ document.getElementById("cnt").textContent = c.v.toFixed(1); }} }}, {L["l05"]} + 3.4);
      tl.fromTo("#sc_data .val.amber", {{ scale: 1 }}, {{ scale: 1.25, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out" }}, {L["l05"]} + 4.8);
      // not
      tl.fromTo(".x1", {{ scale: 0 }}, {{ scale: 1, duration: 0.3, ease: "back.out(3)" }}, {S["not"]} + 1.2);
      tl.fromTo(".x2", {{ scale: 0 }}, {{ scale: 1, duration: 0.3, ease: "back.out(3)" }}, {S["not"]} + 2.6);
      tl.to(".c1, .c2", {{ opacity: 0.35, duration: 0.3 }}, {S["not"]} + 2.9);
      // scenes
      [".i1", ".i2", ".i3"].forEach((q, i) => tl.fromTo(q, {{ x: -80, opacity: 0 }}, {{ x: 0, opacity: 1, duration: 0.35, ease: E }}, {L["l07"]} + i * 1.6));
      tl.fromTo(".steam", {{ y: 6 }}, {{ y: -6, duration: 0.5, yoyo: true, repeat: 5, ease: "sine.inOut" }}, {L["l07"]} + 1.6);
      // why
      tl.fromTo(".fill", {{ scaleX: 0, transformOrigin: "0 50%" }}, {{ scaleX: 1, duration: 2.0, ease: "power1.inOut" }}, {S["why"]} + 0.4);
      tl.fromTo(".pin", {{ opacity: 0, y: -30 }}, {{ opacity: 1, y: 0, duration: 0.35, ease: "back.out(2)" }}, {S["why"]} + 2.6);
      // step
      tl.to(".arc", {{ attr: {{ "stroke-dashoffset": 0 }}, duration: 3.2, ease: "none" }}, {L["l10"]});
      tl.fromTo(".sec", {{ scale: 0.6, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.4, ease: "back.out(2)" }}, {S["step"]} + 0.3);
      // cta
      tl.fromTo(".btn", {{ scale: 0.8 }}, {{ scale: 1, duration: 0.5, ease: "back.out(2.5)" }}, {S["cta"]} + 0.3);
      tl.fromTo(".btn", {{ boxShadow: "0 0 0px #ffb54700" }}, {{ boxShadow: "0 0 60px #ffb547aa", duration: 0.6, yoyo: true, repeat: 3, ease: "sine.inOut" }}, {S["cta"]} + 0.8);
      // 字幕のポップ
      document.querySelectorAll(".cap span").forEach((el) => {{
        const s = parseFloat(el.parentElement.dataset.start);
        tl.fromTo(el, {{ y: 14, opacity: 0 }}, {{ y: 0, opacity: 1, duration: 0.12, ease: E }}, s);
      }});
      // 背景のゆっくりした動き
      tl.fromTo("#glow", {{ x: -120, y: 0 }}, {{ x: 120, y: 200, duration: {TOTAL}, ease: "none" }}, 0);
      window.__timelines["main"] = tl;
"""

CSS = """
      :root { --ground:#0d1220; --ink:#f4efe6; --amber:#ffb547; --teal:#3fd1c4; --muted:#8a93a6; --font:"Noto Sans JP"; }
      * { margin:0; padding:0; box-sizing:border-box; }
      html, body { width:1080px; height:1920px; overflow:hidden; background:var(--ground); }
      #root { width:100%; height:100%; position:relative; font-family:var(--font); color:var(--ink); }
      #bg { position:absolute; inset:0; background:var(--ground); }
      #glow { position:absolute; left:140px; top:260px; width:800px; height:800px; border-radius:50%;
              background:radial-gradient(circle, #3fd1c430 0%, #3fd1c400 70%); }
      .scene { position:absolute; inset:0; }
      .inner { position:absolute; left:120px; top:300px; width:660px; height:720px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:28px; text-align:center; }
      .kicker { font-size:36px; font-weight:700; color:var(--teal); letter-spacing:.08em; }
      .big { font-size:72px; font-weight:900; line-height:1.25; }
      .mega { font-size:140px; font-weight:900; color:var(--amber); line-height:1.1; }
      .bar-under { width:540px; height:14px; background:var(--amber); border-radius:7px; }
      .sub { font-size:44px; font-weight:700; line-height:1.4; }
      .hl { color:var(--amber); }
      .phone { display:block; }
      .thumb { position:absolute; left:440px; top:470px; width:90px; height:90px; border-radius:50%; background:#f4efe655; border:4px solid var(--ink); }
      #in_hook { gap:20px; }
      #in_hook .phone { width:240px; height:448px; }
      .chart { display:flex; gap:40px; align-items:flex-end; height:440px; }
      .col { display:flex; flex-direction:column; align-items:center; gap:14px; width:240px; }
      .b { width:180px; border-radius:16px 16px 0 0; }
      .b1 { height:200px; background:var(--muted); }
      .b2 { height:280px; background:var(--amber); }
      .lbl { font-size:34px; font-weight:700; }
      .val { font-size:56px; font-weight:900; }
      .amber { color:var(--amber); font-size:80px; }
      .note { font-size:30px; color:var(--muted); }
      .ng { position:relative; }
      .card { width:560px; padding:40px 0; border:5px solid var(--muted); border-radius:24px; font-size:56px; font-weight:900; }
      .x { position:absolute; right:-30px; top:-40px; font-size:150px; font-weight:900; color:#ff5a5a; line-height:1; }
      .ic { display:flex; align-items:center; gap:24px; width:660px; padding:18px 28px; background:#ffffff0d; border-radius:24px; }
      .ic span { font-size:40px; font-weight:900; text-align:left; }
      .track { position:relative; width:600px; height:28px; border-radius:14px; background:#ffffff22; margin-top:90px; }
      .fill { position:absolute; inset:0; border-radius:14px; background:linear-gradient(90deg, var(--teal), var(--amber)); }
      .pin { position:absolute; left:280px; top:-110px; width:40px; }
      .pin-l { position:absolute; left:50%; top:0; transform:translateX(-50%); white-space:nowrap; background:var(--amber); color:var(--ground); font-size:36px; font-weight:900; padding:8px 22px; border-radius:14px; }
      .ends { display:flex; justify-content:space-between; width:600px; font-size:32px; color:var(--muted); font-weight:700; }
      .ring { position:absolute; left:130px; top:120px; }
      #in_step .sec { position:absolute; left:0; top:225px; width:660px; font-size:170px; font-weight:900; line-height:1; }
      .sec small { font-size:70px; }
      #in_step .sub { position:absolute; left:0; top:580px; width:660px; }
      #in_step .kicker { position:absolute; left:0; top:40px; width:660px; }
      .btn { background:var(--amber); color:var(--ground); font-size:58px; font-weight:900; padding:40px 56px; border-radius:999px; }
      .handle { font-size:40px; color:var(--teal); font-weight:700; }
      .cap { position:absolute; left:120px; top:1060px; width:660px; height:180px; display:flex; align-items:center; justify-content:center; }
      .cap span { display:inline-block; white-space:nowrap; font-size:52px; font-weight:900; line-height:1.3; text-align:center; color:var(--ink);
                  background:#000000b0; padding:14px 26px; border-radius:16px; }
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
      <div id="bg"></div>
      <div id="glow"></div>
{chr(10).join(scene_html)}
{chr(10).join(audio_html)}
{chr(10).join(cap_html)}
    </div>
    <script>{js}    </script>
  </body>
</html>
"""
open(os.path.join(HF, "index.html"), "w", encoding="utf-8").write(doc)
print("total", TOTAL, "scenes", {k: (scenes[k]["s"], scenes[k]["d"]) for k in order}, "captions", len(caps))
