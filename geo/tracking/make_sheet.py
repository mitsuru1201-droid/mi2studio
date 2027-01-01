"""店ごとの記録用紙（CSV）を作る。質問文の {地域}{社名}{競合A} は差し込み済みで出る。

例：
  python3 geo/tracking/make_sheet.py --industry 歯科医院 --shop "さくら歯科" --area "〇〇駅" \
      --mode free --date 2026-12-22 --out records/sakura_2026-12-22_free.csv
"""
import argparse
import re
from datetime import date

from geo_common import COLUMNS, MODELS, QUESTIONS, die, read_csv, write_csv

RIVAL_PLACEHOLDER = "【競合A：最初の質問で1位に推された店名に置き換える】"


def main():
    ap = argparse.ArgumentParser(description="GEO記録用紙を作る")
    ap.add_argument("--industry", required=True, help="歯科医院／美容室／エステ／美容医療クリニック／不動産／ファッションブランド")
    ap.add_argument("--shop", required=True, help="社名（Googleビジネスプロフィールと同じ表記）")
    ap.add_argument("--area", required=True, help="地域（駅名か市区町村名。途中で変えない）。ブランドは「全国」など")
    ap.add_argument("--rival", help="競合A。無料診断の初回で分からなければ省略")
    ap.add_argument("--mode", choices=["free", "weekly"], required=True, help="free=無料診断10問、weekly=コア30問＋対照2問")
    ap.add_argument("--date", default=date.today().isoformat())
    ap.add_argument("--runs", type=int, default=1, help="1モデルあたり何回聞くか（既定1）")
    ap.add_argument("--models", default=",".join(MODELS))
    ap.add_argument("--skip", default="", help="使わない質問ID（業態が違う不動産など）をカンマ区切りで")
    ap.add_argument("--add", default="", help="無料診断に足すコアの質問ID（お店のメニューに合わせて差し替えるとき）")
    ap.add_argument("--var", action="append", default=[], metavar="名前=値",
                    help="質問文の {名前} に入れる言葉。ブランド向けの {ターゲット}{テイスト}{アイテム1}{アイテム2}{価格帯} など。何度でも指定できる")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()

    qs = [q for q in read_csv(QUESTIONS) if q["業種"] == a.industry]
    if not qs:
        die(f"業種「{a.industry}」の質問がありません。質問セットの業種名と同じにしてください")
    skip = {s.strip() for s in a.skip.split(",") if s.strip()}
    add = {s.strip() for s in a.add.split(",") if s.strip()}
    unknown = add - {q["ID"] for q in qs}
    if unknown:
        die(f"{a.industry}の質問に無いIDです：{', '.join(sorted(unknown))}")
    if a.mode == "free":
        qs = [q for q in qs if q["無料診断"] == "○" or q["ID"] in add]
    else:
        qs = [q for q in qs if q["区分"] in ("コア", "対照")]
    qs = [q for q in qs if q["ID"] not in skip]

    rival = a.rival or RIVAL_PLACEHOLDER
    extra = {}
    for v in a.var:
        if "=" not in v:
            die(f"--var は 名前=値 の形で書いてください（入っていた値：{v}）")
        k, val = v.split("=", 1)
        extra[k.strip()] = val.strip()
    kind = "無料診断" if a.mode == "free" else "週次"
    models = [m.strip() for m in a.models.split(",") if m.strip()]
    rows = []
    for q in qs:
        text = q["質問文"].replace("{地域}", a.area).replace("{社名}", a.shop).replace("{競合A}", rival)
        for k, val in extra.items():
            text = text.replace("{" + k + "}", val)
        left = re.findall(r"\{([^{}]+)\}", text)
        if left:
            die(f"{q['ID']}：質問文の {{{left[0]}}} に入れる言葉がありません。--var {left[0]}=… を足してください")
        for m in models:
            for r in range(1, a.runs + 1):
                rows.append({"顧客": a.shop, "業種": a.industry, "地域": a.area, "日付": a.date, "区分": kind,
                             "版": "v1", "質問ID": q["ID"], "計測": q["計測"], "質問文": text,
                             "モデル": m, "回": r, "検索": "", "自店順位": "", "自店言及": "", "推薦店": "",
                             "引用元": "", "判定": "", "メモ": "", "回答全文": ""})
    write_csv(a.out, rows, COLUMNS)
    print(f"{a.out} を作りました：{len(qs)}問 × {len(models)}モデル × {a.runs}回 = {len(rows)}行")
    if not a.rival and any("{競合A}" in q["質問文"] for q in qs):
        print("競合Aが未入力です。最初の質問の回答で1位に推された店名で、用紙の【競合A…】を置き換えてから聞いてください")


if __name__ == "__main__":
    main()
