"""#02 の字幕・テロップ・着信表示を書き出す。cues を直したらこれを実行し直す。"""
import json, html, os
D = os.path.dirname(os.path.abspath(__file__))
DUR = 25.166
CUES = [  # id, 始まり, 終わり, 日本語, 英語
    ("c01", 0.05, 1.25, "あの子の志望動機、", "Her reason for applying..."),
    ("c02", 1.30, 2.22, "「給与がいいので」だぞ", "\u201cBecause the pay is good.\u201d"),
    ("c03", 2.45, 3.25, "はい。", "Yes, sir."),
    ("c04", 3.28, 3.99, "今日の面接で、", "She was the most honest"),
    ("c05", 3.99, 4.71, "一番正直でした", "one today."),
    ("c06", 5.35, 6.10, "正直なだけじゃ、", "Honesty alone"),
    ("c07", 6.10, 7.03, "仕事はできんだろう", "won't get the job done."),
    ("c08", 7.12, 8.80, "前職は手取り18万で、", "I took home 180,000 a month."),
    ("c09", 9.12, 9.85, "母の介護費が", "My mom's care"),
    ("c10", 9.85, 10.65, "月6万かかってて。", "costs 60,000."),
    ("c11", 12.52, 13.72, "給与がいい会社で", "So I want a well-paying job"),
    ("c12", 13.80, 14.75, "長く働きたいんです", "I can keep for years."),
    ("c13", 15.20, 15.90, "生活を守る理由が", "People with a life"),
    ("c14", 15.90, 16.60, "ある人は、", "to protect"),
    ("c15", 16.60, 17.45, "簡単には辞めません", "don't quit easily."),
    ("c16", 17.50, 18.36, "そういう人が必要です", "That's who we need."),
    ("c17", 19.80, 20.52, "……採用だ", "...Hire her."),
    ("c18", 23.30, 24.10, "よし、", "Okay..."),
    ("c19", 24.15, 25.10, "母さんに電話しよ", "let me call Mom."),
]
TELOP_OPEN = (0.0, 2.3)
NOTIFY = (20.75, 22.45)
TELOP_CLOSE = (22.58, DUR)

FONTS = '''@font-face{font-family:"Noto Serif JP Sub";src:url("assets/fonts/NotoSerifJP-Bold-sub.woff2") format("woff2");font-weight:700;}
@font-face{font-family:"Inter Light";src:url("assets/fonts/inter-latin-300-italic.woff2") format("woff2");font-weight:300;font-style:italic;}
@font-face{font-family:"Inter Body";src:url("assets/fonts/inter-latin-400-normal.woff2") format("woff2");font-weight:400;}'''

# 字幕（#01 と同じ見た目・位置）
divs, tl = [], []
for cid, a, b, ja, en in CUES:
    divs.append(f'''    <div id="cap-{cid}" class="clip cap" data-start="{a:.2f}" data-duration="{b-a:.2f}" data-track-index="0">
      <div class="cap-in"><div class="ja"><span>{html.escape(ja)}</span></div><div class="en"><span>{html.escape(en)}</span></div></div>
    </div>''')
    tl.append(f'    tl.fromTo("#cap-{cid} .cap-in",{{opacity:0}},{{opacity:1,duration:0.08,ease:"power1.out"}},{a:.2f});')
    tl.append(f'    tl.to("#cap-{cid} .cap-in",{{opacity:0,duration:0.06,ease:"power1.in"}},{b-0.06:.2f});')
open(f'{D}/compositions/captions.html', 'w').write(f'''<template>
  <style>
    {FONTS}
    #root {{ position:absolute; inset:0; }}
    .cap {{ position:absolute; left:120px; right:300px; top:1040px; height:160px; text-align:center; overflow:visible; }}
    .cap-in {{ opacity:0; }}
    .ja {{ font-family:"Noto Serif JP Sub",serif; font-weight:700; font-size:54px; line-height:1.15; color:#fff; letter-spacing:0.02em; white-space:nowrap; }}
    .ja span {{ background:rgba(0,0,0,0.34); padding:4px 18px 8px; border-radius:6px; text-shadow:0 2px 8px rgba(0,0,0,0.55); }}
    .en {{ margin-top:14px; font-family:"Inter Light",sans-serif; font-style:italic; font-weight:300; font-size:32px; color:rgba(255,255,255,0.92); text-shadow:0 1px 6px rgba(0,0,0,0.8); }}
    .en span {{ background:rgba(0,0,0,0.30); padding:2px 12px 4px; border-radius:5px; }}
  </style>
  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
{chr(10).join(divs)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
{chr(10).join(tl)}
    window.__timelines["captions"] = tl;
  </script>
</template>
''')

# テロップ（冒頭の大きな文字・着信表示・締めの一文）。画面上の帯（y 288〜）に置く
oa, ob = TELOP_OPEN; na, nb = NOTIFY; ca, cb = TELOP_CLOSE
open(f'{D}/compositions/telop.html', 'w').write(f'''<template>
  <style>
    {FONTS}
    #root {{ position:absolute; inset:0; }}
    .band {{ position:absolute; left:120px; right:192px; text-align:center; }}
    #t-open {{ top:330px; }}
    #t-open .s {{ font-family:"Noto Serif JP Sub",serif; font-weight:700; font-size:46px; color:#fff; letter-spacing:0.2em; text-shadow:0 2px 12px rgba(0,0,0,0.7); }}
    #t-open .l {{ margin-top:6px; font-family:"Noto Serif JP Sub",serif; font-weight:700; font-size:80px; color:#fff; white-space:nowrap; text-shadow:0 3px 16px rgba(0,0,0,0.75); }}
    #t-open .bar {{ width:120px; height:6px; background:#d8262a; margin:18px auto 0; }}
    #t-open span, #t-close span {{ background:rgba(0,0,0,0.42); padding:2px 20px 8px; border-radius:8px; }}
    #t-note {{ top:300px; left:150px; right:222px; }}
    #t-note .card {{ display:flex; align-items:center; gap:22px; padding:22px 28px; border-radius:30px; background:rgba(28,28,30,0.86); text-align:left; }}
    #t-note .ic {{ width:64px; height:64px; border-radius:16px; background:#34c759; flex:none; position:relative; }}
    #t-note .ic::after {{ content:""; position:absolute; left:20px; top:18px; width:24px; height:28px; border:5px solid #fff; border-left-color:transparent; border-bottom-color:transparent; border-radius:50%; transform:rotate(-45deg); }}
    #t-note .k {{ font-family:"Noto Serif JP Sub",serif; font-weight:700; font-size:30px; color:rgba(255,255,255,0.6); }}
    #t-note .m {{ font-family:"Noto Serif JP Sub",serif; font-weight:700; font-size:40px; color:#fff; white-space:nowrap; }}
    #t-close {{ top:340px; }}
    #t-close .l {{ font-family:"Noto Serif JP Sub",serif; font-weight:700; font-size:64px; line-height:1.45; color:#fff; white-space:nowrap; text-shadow:0 3px 16px rgba(0,0,0,0.75); }}
    #t-close .l b {{ color:#fff; border-bottom:6px solid #d8262a; font-weight:700; }}
  </style>
  <div id="root" data-composition-id="telop" data-width="1080" data-height="1920">
    <div id="t-open" class="clip band" data-start="{oa}" data-duration="{ob-oa:.2f}" data-track-index="0">
      <div class="in"><div class="s"><span>志望動機</span></div><div class="l"><span>「給与がいいので」</span></div><div class="bar"></div></div>
    </div>
    <div id="t-note" class="clip band" data-start="{na}" data-duration="{nb-na:.2f}" data-track-index="1">
      <div class="in"><div class="card"><div class="ic"></div><div><div class="k">着信</div><div class="m">採用のご連絡です</div></div></div></div>
    </div>
    <div id="t-close" class="clip band" data-start="{ca}" data-duration="{cb-ca:.2f}" data-track-index="2">
      <div class="in"><div class="l"><span>履歴書じゃなく、</span><br><span><b>人を見る</b>会社へ。</span></div></div>
    </div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    tl.fromTo("#t-open .in",{{opacity:0,y:10}},{{opacity:1,y:0,duration:0.2,ease:"power2.out"}},{oa+0.02});
    tl.to("#t-open .in",{{opacity:0,duration:0.15,ease:"power1.in"}},{ob-0.15:.2f});
    tl.fromTo("#t-note .in",{{opacity:0,y:-60}},{{opacity:1,y:0,duration:0.3,ease:"power3.out"}},{na});
    tl.to("#t-note .in",{{opacity:0,y:-40,duration:0.2,ease:"power2.in"}},{nb-0.2:.2f});
    tl.fromTo("#t-close .in",{{opacity:0,y:12}},{{opacity:1,y:0,duration:0.5,ease:"power2.out"}},{ca});
    window.__timelines["telop"] = tl;
  </script>
</template>
''')

# エンドカード（#01と同じ型。黒地・3秒）
END = 3.0
open(f'{D}/compositions/endcard.html', 'w').write(open('../../2026-12-17-mensetsu-aruaru/finish/compositions/endcard.html').read()
    .replace('面接あるある #01', '面接あるある #02')
    .replace('あなたなら<br><b>雇う？</b>雇わない？', '正直な志望動機、<br><b>あり？</b>なし？')
    .replace('Would you hire her — or not?', 'An honest answer — yes or no?'))

open(f'{D}/index.html', 'w').write(f'''<!doctype html>
<html lang="ja">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/vendor/gsap.min.js"></script>
    <style>
      * {{ margin:0; padding:0; box-sizing:border-box; }}
      html, body {{ margin:0; width:1080px; height:1920px; overflow:hidden; background:#000; }}
      #root {{ width:100%; height:100%; position:relative; background:#000; }}
      #plate {{ position:absolute; left:0; top:0; width:1080px; height:1920px; object-fit:contain; z-index:1; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{DUR+END:.3f}" data-width="1080" data-height="1920">
      <video id="plate" class="clip" src="assets/plate.mp4" data-start="0" data-duration="{DUR}" data-track-index="0" playsinline data-has-audio="true" data-volume="1"></video>
      <div id="telop" data-composition-id="telop" data-composition-src="compositions/telop.html" data-start="0" data-duration="{DUR}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:2"></div>
      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{DUR}" data-track-index="2" data-track-kind="captions" data-width="1080" data-height="1920" style="z-index:3"></div>
      <div id="endcard" data-composition-id="endcard" data-composition-src="compositions/endcard.html" data-start="{DUR}" data-duration="{END}" data-track-index="3" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:4"></div>
    </div>
    <script>
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
''')
json.dump({"id": "ep02-finish", "name": "面接あるある #02"}, open(f'{D}/meta.json', 'w'), ensure_ascii=False)

# subtitle-skill の依頼（#01 と同じ条件）
for lang, i, cons in (("ja", 3, {"max_lines": 1, "max_chars_per_line": 11, "reading_speed_cps": 12, "min_duration": 0.7}),
                      ("en", 4, {"max_lines": 1, "max_chars_per_line": 42, "reading_speed_cps": 20, "min_duration": 0.7})):
    req = {"operation": "generate", "workspace": f"{D}/subs", "format": "srt", "output_path": f"ep02_{lang}.srt",
           "subtitle": {"id": f"ep02-{lang}", "language": lang,
                        "cues": [{"id": c[0], "start": c[1], "end": c[2], "text": c[i]} for c in CUES]},
           "constraints": cons}
    json.dump(req, open(f'{D}/subs/req_{lang}.json', 'w'), ensure_ascii=False, indent=1)

# フォントの部分集合に入れる文字
txt = ''.join(c[3] for c in CUES) + '志望動機「給与がいいので」着信採用のご連絡です履歴書じゃなく、人を見る会社へ。面接あるある正直な志望動機あり？なし？0123456789#？！…、。・ー—'
open('/tmp/claude-0/s/336021626377/scratchpad/ep02/glyphs.txt', 'w').write(''.join(sorted(set(txt))))
