"""週次の記録を何週分か読み、スコアの推移と4週平均を出す。

例：
  python3 geo/tracking/weekly.py records/sakura_weekly_*.csv --out reports/sakura_trend.csv
"""
import argparse
from collections import Counter, defaultdict

from geo_common import MODELS, die, parse_rank, parse_yesno, pct, points, read_csv, split_list, warn, write_csv


def main():
    ap = argparse.ArgumentParser(description="週次の推移と4週平均")
    ap.add_argument("records", nargs="+")
    ap.add_argument("--window", type=int, default=4, help="移動平均の週数（既定4）")
    ap.add_argument("--out", help="推移をCSVでも書き出す")
    a = ap.parse_args()

    rows = [r for p in a.records for r in read_csv(p)]
    blank = [r for r in rows if not any(r[k].strip() for k in ("回答全文", "自店順位", "自店言及", "推薦店", "判定"))]
    if blank:
        warn(f"まだ記入していない行が{len(blank)}行あるので外しました。0点としては数えません")
        rows = [r for r in rows if r not in blank]
    shops = {r["顧客"] for r in rows}
    if len(shops) != 1:
        die(f"1店ずつ集計してください（入っていた店：{', '.join(sorted(shops))}）")
    shop = shops.pop()
    by_date = defaultdict(list)
    for r in rows:
        by_date[r["日付"]].append(r)
    dates = sorted(by_date)

    rec_ids = [{r["質問ID"] for r in by_date[d] if r["計測"] == "推薦"} for d in dates]
    common = set.intersection(*rec_ids)
    if any(ids != common for ids in rec_ids):
        warn(f"週によって質問が違います。全部の週にある{len(common)}問だけで比べます")
    vers = {r["版"] for r in rows}
    if len(vers) > 1:
        warn(f"質問セットの版が混ざっています（{', '.join(sorted(vers))}）")

    weeks = []
    for d in dates:
        rs = by_date[d]
        got = full = rec = n = 0
        per = defaultdict(lambda: [0, 0])
        picks = Counter()
        for r in rs:
            where = f"{d}・{r['質問ID']}・{r['モデル']}・{r['回']}回目"
            if r["計測"] == "推薦" and r["質問ID"] in common:
                rank = parse_rank(r["自店順位"], where)
                ment = parse_yesno(r["自店言及"], where) or rank is not None
                p = points(rank, ment)
                got += p; full += 3; n += 1; rec += rank is not None
                per[r["モデル"]][0] += p; per[r["モデル"]][1] += 3
                picks.update(set(split_list(r["推薦店"])) - {shop})
        acc = [r for r in rs if r["計測"] == "正確性"]
        wrong = sum(r["判定"].strip() == "誤" for r in acc)
        ctrl_bad = []
        for r in rs:
            if r["計測"].startswith("対照"):
                said = parse_yesno(r["自店言及"], f"{d}・{r['質問ID']}・{r['モデル']}")
                if ("必ず出る" in r["計測"] and not said) or ("出ないはず" in r["計測"] and said):
                    ctrl_bad.append(f"{r['質問ID']}/{r['モデル']}")
        weeks.append({"日付": d, "スコア": pct(got, full), "got": got, "full": full,
                      "推薦された回数": rec, "推薦の回答数": n,
                      **{m: pct(*per[m]) if per[m][1] else "" for m in MODELS},
                      "誤り": f"{wrong}/{len(acc)}" if acc else "",
                      "対照の異常": " ".join(ctrl_bad), "picks": picks})

    for i, w in enumerate(weeks):
        win = [x for x in weeks[max(0, i - a.window + 1): i + 1] if not x["対照の異常"]]
        w[f"{a.window}週平均"] = pct(sum(x["got"] for x in win), sum(x["full"] for x in win))
        w["週数"] = len(win)

    print(f"# {shop}　推薦の質問{len(common)}問\n")
    head = ["日付", "スコア", f"{a.window}週平均", *MODELS, "推薦された回数", "誤り", "対照の異常"]
    print("| " + " | ".join(head) + " |\n|" + "---|" * len(head))
    for w in weeks:
        avg = (f"{w[f'{a.window}週平均']}" + ("" if w["週数"] == a.window else f"（{w['週数']}週分）")) if w["週数"] else "—"
        print("| " + " | ".join(str(x) for x in [w["日付"], w["スコア"], avg, *[w[m] for m in MODELS],
              f"{w['推薦された回数']}/{w['推薦の回答数']}", w["誤り"], w["対照の異常"] or "なし"]) + " |")

    last = weeks[-a.window:]
    total_n = sum(w["推薦の回答数"] for w in last) or 1
    share = sum((w["picks"] for w in last), Counter())
    print(f"\n直近{len(last)}週で代わりに推薦された店（回答{total_n}回のうち名前が挙がった割合）")
    for name, c in share.most_common(5):
        print(f"- {name}：{c}回（{pct(c, total_n)}%）")
    if any(w["対照の異常"] for w in weeks):
        print("\n対照の質問に異常があります。お店の変化ではなく、AIか聞き方が変わった可能性があります。その週は4週平均から外しています。原因を確かめてください")

    if a.out:
        cols = ["日付", "スコア", f"{a.window}週平均", "週数", *MODELS, "推薦された回数", "推薦の回答数", "誤り", "対照の異常"]
        write_csv(a.out, [{k: w[k] for k in cols} for w in weeks], cols)
        print(f"\n{a.out} に書き出しました")


if __name__ == "__main__":
    main()
