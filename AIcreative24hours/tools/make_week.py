"""週の台本データ（content/week_*.json）から scripts/*.md・calendar.md を作り、
queue.json が無ければ初期化して queue.md を書く。
使い方: python3 -I tools/make_week.py content/week_2026-12-14.json
"""
import json, os, re, sys, subprocess

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
sys.path.insert(0, os.path.join(ROOT, "tools"))
from bunsetsu import split  # noqa: E402

CHARS_PER_SEC = 7.2   # Fish Audio s3-pro／信ボイス 速度1.08 実測（1本目：本文＋CTA 約240字 ≒ 音声33秒）
PAD_SEC = 5           # 間・CTA後の余白


def _balanced(chunks, maxc):
    """文節のまとまりを、各行 maxc 字以内・行数最小・最長行が最短になるように分ける。"""
    n = len(chunks)
    for k in range(1, n + 1):
        best = {}  # (i, lines_left) -> (worst, cuts)
        def go(i, left):
            if i == n:
                return (0, []) if left == 0 else None
            if left == 0:
                return None
            if (i, left) in best:
                return best[(i, left)]
            res, cur = None, ""
            for j in range(i, n):
                cur += chunks[j]
                if len(cur) > maxc and j > i:
                    break
                sub = go(j + 1, left - 1)
                if sub is not None:
                    cand = (max(len(cur), sub[0]), [cur] + sub[1])
                    if res is None or cand[0] < res[0]:
                        res = cand
            best[(i, left)] = res
            return res
        r = go(0, k)
        if r is not None and all(len(x) <= maxc or i == 0 for i, x in enumerate(r[1])):
            return r[1]
    return chunks


def caption_lines(text, maxc=11):
    out = []
    # 句点で文に、読点で句に分けてから文節を均等に詰める（単語の途中では切らない）
    for sent in [s for s in re.sub(r"([。、])", r"\1\n", text).split("\n") if s.strip()]:
        out += _balanced(split(sent).split("/"), maxc)
    return out


def main(path):
    wk = json.load(open(path, encoding="utf-8"))
    os.makedirs(os.path.join(ROOT, "scripts"), exist_ok=True)
    cal = [f"# 投稿カレンダー（{wk['week_start']} の週）", "",
           f"- ニッチ：{wk['niche']}", f"- アカウント：{wk['account']}",
           "- 投稿は自動では行いません。`queue.md` で「承認済み・投稿可」になった本だけを手動で投稿します。", "",
           "| 日 | 曜 | 予定時刻 | タイトル | 尺 | 台本 | 状態 |", "|---|---|---|---|---|---|---|"]
    for d in wk["days"]:
        narr = d["hook"] + d["body"] + d["close"]
        sec = round((len(narr) + len(wk["cta"])) / CHARS_PER_SEC + PAD_SEC)
        if d["n"] == 1:
            sec = 38  # 描画済みサンプルの実尺（37.6秒）
        d["sec"] = sec
        fn = f"day{d['n']}_{d['date']}.md"
        d["file"] = f"scripts/{fn}"
        caps = caption_lines(narr) + caption_lines(wk["cta"])
        md = [f"# Day {d['n']}（{d['date']} {d['dow']}）{d['title']}", "",
              f"- **タイトル**：{d['title']}",
              f"- **尺**：約{sec}秒（9:16 / 1080×1920）",
              f"- **投稿予定**：{d['date']}（{d['dow']}）{d['time']}",
              f"- **題材を選んだ理由**：{d['reason']}", ""]
        if d.get("check"):
            md += [f"> ⚠ 承認前の確認：{d['check']}", ""]
        md += ["## フック（冒頭3秒）", "", d["hook"], "",
               f"## ナレーション（{len(narr)}字）", "", narr, "",
               "## 締めの1行＋CTA", "", f"- 締め：{d['close']}", f"- CTA：{wk['cta']}", "",
               "## 字幕の文節区切り（1枚11字以内）", "", "```", *caps, "```", "",
               "## 画面指示（アニメーションの動き・テロップの位置）", "", *[f"- {s}" for s in d["screen"]], "",
               "## 素材指定", "",
               "- 映像素材：自前で生成した使用場面のカット（Higgsfield gpt_image_2_6 の静止画 → MiniMax H3 で5秒の動き）＋HTMLのテロップ・HUD。他人の映像・写真・ロゴは使わない",
               "- ナレーション：Fish Audio s3-pro／声「信ボイスver1.0」速度1.08（1文ずつ生成）",
               "- 効果音：ffmpeg で自作合成（ウーシュ・インパクト等）",
               "- 音楽：入れない（使う場合は権利のある音源を投稿時に別途。プリセットには含めない）",
               "- フォント：Noto Sans JP", ""]
        open(os.path.join(ROOT, d["file"]), "w", encoding="utf-8").write("\n".join(md))
        cal.append(f"| {d['date'][5:]} | {d['dow']} | {d['time']} | {d['title']} | 約{sec}秒 | [{fn}]({d['file']}) | {d['status']} |")
    cal += ["", "時刻は事業者向け（昼休み 12:10、土曜は午前、日曜は夜）を仮置き。インサイトの実測で調整してください。", ""]
    open(os.path.join(ROOT, "calendar.md"), "w", encoding="utf-8").write("\n".join(cal))

    qpath = os.path.join(ROOT, "queue.json")
    if not os.path.exists(qpath):
        q = {"week_start": wk["week_start"], "items": [
            {"n": d["n"], "date": d["date"], "dow": d["dow"], "time": d["time"], "title": d["title"],
             "script": d["file"], "video": "sample.mp4" if d.get("rendered") else None,
             "status": d["status"], "approved_at": None, "posted_at": None} for d in wk["days"]]}
        json.dump(q, open(qpath, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    subprocess.run([sys.executable, "-I", os.path.join(ROOT, "tools", "queue.py"), "show"], check=True)


if __name__ == "__main__":
    main(sys.argv[1])
