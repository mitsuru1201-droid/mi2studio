"""#04 の字幕・テロップ・エンドカードを書き出す。cues を直したらこれを実行し直す。"""
import json, html, os
D = os.path.dirname(os.path.abspath(__file__))
DUR = 31.2
CUES = [  # id, 始まり, 終わり, 日本語, 英語（台詞の位置は音量の山から。文字起こしでは未確認）
    ("c01", 1.55, 2.65, "来月までに、1人要る", "We need someone by next month."),
    ("c02", 3.85, 4.95, "残業ほぼなし、と書け。", "Write \u201calmost no overtime.\u201d"),
    ("c03", 5.20, 5.95, "前と同じだ", "Same as last time."),
    ("c04", 8.10, 9.00, "……前と同じ、ですか", "...Same as last time?"),
    ("c05", 9.75, 10.75, "正直に書いたら、", "Write the truth,"),
    ("c06", 10.75, 11.80, "誰も来ない", "and no one applies."),
    ("c07", 17.35, 18.10, "彼が来たのは、", "This is what"),
    ("c08", 18.10, 19.00, "これを見てです", "brought him here."),
    ("c09", 23.45, 24.55, "嘘で集めたら、", "Lie to bring them in,"),
    ("c10", 25.25, 26.30, "3か月で辞めます", "and they leave in three months."),
    ("c11", 28.75, 29.50, "……なら、", "...Then"),
    ("c12", 29.65, 30.60, "何て書く", "what do we write?"),
]
TELOP_OPEN = (0.0, 3.0)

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
oa, ob = TELOP_OPEN
open(f'{D}/compositions/telop.html', 'w').write(f'''<template>
  <style>
    {FONTS}
    #root {{ position:absolute; inset:0; }}
    .band {{ position:absolute; left:120px; right:192px; text-align:center; }}
    #t-open {{ top:330px; }}
    #t-open .s {{ font-family:"Noto Serif JP Sub",serif; font-weight:700; font-size:46px; color:#fff; letter-spacing:0.2em; text-shadow:0 2px 12px rgba(0,0,0,0.7); }}
    #t-open .l {{ margin-top:10px; font-family:"Noto Serif JP Sub",serif; font-weight:700; font-size:72px; color:#fff; white-space:nowrap; text-shadow:0 3px 16px rgba(0,0,0,0.75); }}
    #t-open .bar {{ width:120px; height:6px; background:#d8262a; margin:18px auto 0; }}
  </style>
  <div id="root" data-composition-id="telop" data-width="1080" data-height="1920">
    <div id="t-open" class="clip band" data-start="{oa}" data-duration="{ob-oa:.2f}" data-track-index="0">
      <div class="in"><div class="s"><span>求人票「残業ほぼなし」</span></div><div class="l"><span>実際は、月40時間。</span></div><div class="bar"></div></div>
    </div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    tl.fromTo("#t-open .in",{{opacity:0,y:10}},{{opacity:1,y:0,duration:0.2,ease:"power2.out"}},{oa+0.02});
    tl.to("#t-open .in",{{opacity:0,duration:0.15,ease:"power1.in"}},{ob-0.15:.2f});
    window.__timelines["telop"] = tl;
  </script>
</template>
''')

# エンドカード（#01と同じ型。黒地・3秒）
END = 3.5
open(f'{D}/compositions/endcard.html', 'w').write(open('../../2026-12-17-mensetsu-aruaru/finish/compositions/endcard.html').read()
    .replace('面接あるある #01', '採用あるある #04')
    .replace('あなたなら<br><b>雇う？</b>雇わない？', '人を集めるための嘘は、<br><b>あり？</b>なし？')
    .replace('Would you hire her — or not?</div>', 'Lying to fill a role — fair or not?</div>\n        <div id="end-next">次回 #05「ミナミ、入社。」</div>')
    .replace('#end-en {', '#end-next { margin-top:64px; font-family:"Noto Serif JP Sub",serif; font-weight:700; font-size:30px; color:rgba(255,255,255,0.55); letter-spacing:0.12em; }\n    #end-en {')
    .replace('top:760px', 'top:700px').replace('data-duration="3.0"', 'data-duration="3.5"'))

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
json.dump({"id": "ep04-finish", "name": "採用あるある #04"}, open(f'{D}/meta.json', 'w'), ensure_ascii=False)

# subtitle-skill の依頼（#01 と同じ条件）
for lang, i, cons in (("ja", 3, {"max_lines": 1, "max_chars_per_line": 11, "reading_speed_cps": 12, "min_duration": 0.7}),
                      ("en", 4, {"max_lines": 1, "max_chars_per_line": 42, "reading_speed_cps": 20, "min_duration": 0.7})):
    req = {"operation": "generate", "workspace": f"{D}/subs", "format": "srt", "output_path": f"ep04_{lang}.srt",
           "subtitle": {"id": f"ep04-{lang}", "language": lang,
                        "cues": [{"id": c[0], "start": c[1], "end": c[2], "text": c[i]} for c in CUES]},
           "constraints": cons}
    json.dump(req, open(f'{D}/subs/req_{lang}.json', 'w'), ensure_ascii=False, indent=1)

# フォントの部分集合に入れる文字
txt = ''.join(c[3] for c in CUES) + '求人票「残業ほぼなし」実際は、月40時間。採用あるある人を集めるための嘘は、あり？なし？次回ミナミ、入社。0123456789#？！…、。・ー—'
open('/tmp/claude-0/s/336021626377/scratchpad/ep04/glyphs.txt', 'w').write(''.join(sorted(set(txt))))
