"""記録用紙（無料診断）からレポートのHTMLを作る。

例：
  python3 geo/tracking/build_report.py --records records/sakura_free.csv \
      --client records/sakura_client.json --out reports/sakura_2026-12-22.html

client.json に fixes（改善策）が無ければ、記録から下書きを作って <out>.fixes.json にも書き出す。
下書きは必ず読み直し、直してから client.json の fixes に入れて作り直すこと。
"""
import argparse
import json
from collections import Counter
from pathlib import Path

from geo_common import (HONORIFIC, MODELS, TEMPLATE, die, norm_domain, parse_rank,
                        parse_yesno, pct, points, read_csv, split_list, warn)


def load(records_path):
    rows = read_csv(records_path)
    if not rows:
        die("記録が空です")
    dates = {r["日付"] for r in rows}
    if len(dates) != 1:
        die(f"1つのレポートには1日分の記録だけを入れてください（入っていた日付：{', '.join(sorted(dates))}）")
    if any(r["回"] not in ("", "1") for r in rows):
        warn("2回目以降の記録はレポートでは使いません（週次の集計は weekly.py で）")
        rows = [r for r in rows if r["回"] in ("", "1")]
    blank = [r for r in rows if not any(r[k].strip() for k in ("回答全文", "自店順位", "自店言及", "推薦店", "判定"))]
    if blank:
        left = sorted({r["モデル"] for r in blank})
        warn(f"まだ記入していない行が{len(blank)}行あるので外しました（{', '.join(left)}）。0点としては数えません")
        rows = [r for r in rows if r not in blank]
        if not rows:
            die("記入済みの行がありません")
    for r in rows:
        if "【競合A" in r["質問文"]:
            die(f"{r['質問ID']}：質問文の【競合A…】が置き換えられていません")
    return rows


def build(rows, client):
    first = rows[0]
    shop, industry = first["顧客"], first["業種"]
    models = [m for m in MODELS if any(r["モデル"] == m for r in rows)] + \
             sorted({r["モデル"] for r in rows} - set(MODELS))

    recommend, accuracy = {}, {}
    for r in rows:
        where = f"{r['質問ID']}・{r['モデル']}"
        if r["計測"] == "推薦":
            rank = parse_rank(r["自店順位"], where)
            mentioned = parse_yesno(r["自店言及"], where) or rank is not None
            picks = split_list(r["推薦店"])
            if rank is not None and shop not in picks:
                picks.insert(min(rank - 1, len(picks)), shop)
            sources = [d for d in (norm_domain(s) for s in split_list(r["引用元"])) if d]
            q = recommend.setdefault(r["質問ID"], {"id": r["質問ID"], "q": r["質問文"], "a": {}})
            q["a"][r["モデル"]] = {"rank": rank, "mentioned": mentioned, "picks": picks, "sources": sources}
        elif r["計測"] == "正確性":
            v = r["判定"].strip()
            if v not in ("正", "誤", "不明"):
                die(f"{where}：判定は「正」「誤」「不明」のどれかにしてください（入っていた値：{v or '空欄'}）")
            q = accuracy.setdefault(r["質問ID"], {"id": r["質問ID"], "q": r["質問文"],
                                                  "fact": client.get("facts", {}).get(r["質問ID"], ""), "a": {}})
            q["a"][r["モデル"]] = {"v": v, "note": r["メモ"].strip()}

    for q in list(recommend.values()) + list(accuracy.values()):
        missing = [m for m in models if m not in q["a"]]
        if missing:
            die(f"{q['id']}：{', '.join(missing)} の記録がありません")
    for q in accuracy.values():
        if not q["fact"]:
            warn(f"{q['id']}：client.json の facts に事実が書かれていません")

    listings = dict(client.get("listings", {}))
    cited = Counter(d for q in recommend.values() for a in q["a"].values() for d in a["sources"])
    for d in cited:
        if d not in listings:
            listings[d] = {"name": d, "listed": None}
            warn(f"引用元 {d} が client.json の listings にありません。表示名と掲載の有無を足してください")

    report = {
        "meta": {"shop": shop, "sample": bool(client.get("sample", False)), "industry": industry,
                 "area": first["地域"], "honorific": client.get("honorific") or HONORIFIC.get(industry, "貴店"),
                 "date": first["日付"], "questionSet": first["版"] or "v1",
                 "kind": "無料診断（1回のスナップショット）" if first["区分"] == "無料診断" else f"{first['区分']}（1回の記録）",
                 "models": models, "issuer": client.get("issuer", "857 GEO診断")},
        "recommend": list(recommend.values()),
        "accuracy": list(accuracy.values()),
        "listings": listings,
        "fixes": client.get("fixes") or [],
    }
    return report, cited


def draft_fixes(report, cited):
    """README の優先順（誤り→掲載なし→負けている質問→一部だけ強い）で下書きを3つ作る。"""
    hon, shop, models = report["meta"]["honorific"], report["meta"]["shop"], report["meta"]["models"]
    out = []
    errs = []
    for q in report["accuracy"]:
        for m in models:
            if q["a"][m]["v"] == "誤":
                errs.append(f"{m}は「{q['a'][m]['note'] or q['q']}」")
    if errs:
        out.append({"t": "AIが間違えている情報を、元の情報から直す",
                    "d": f"{hon}について事実と違う答えが{len(errs)}回あった（{'、'.join(errs)}）。Googleビジネスプロフィールと公式サイトの該当箇所を、同じ内容・同じ言葉にそろえる。",
                    "who": "お客様で可能（文案はライトに含む）"})
    unlisted = [(d, c) for d, c in cited.most_common() if report["listings"].get(d, {}).get("listed") is False]
    if unlisted:
        names = "、".join(report["listings"][d]["name"] for d, _ in unlisted[:3])
        out.append({"t": f"{names}に{hon}の情報を載せる",
                    "d": f"AIがこれらのサイトを合わせて{sum(c for _, c in unlisted[:3])}回引用しているが、{hon}の情報が無い。",
                    "who": "お客様で可能"})
    scored = []
    for q in report["recommend"]:
        p = sum(points(q["a"][m]["rank"], q["a"][m]["mentioned"]) for m in models)
        rivals = Counter(n for m in models for n in q["a"][m]["picks"] if n != shop)
        scored.append((p, q, rivals))
    for p, q, rivals in sorted(scored, key=lambda x: x[0]):
        if p == 0 and rivals:
            top = rivals.most_common(1)[0][0]
            out.append({"t": f"負けている質問に答えるページをつくる：{q['q']}",
                        "d": f"この質問ではどのAIも{hon}を挙げず、{top}が推されている。この質問に答えるページやFAQがあるか確かめ、無ければ作る。あれば答えを見つけやすい場所に書き直す。",
                        "who": "スタンダードで設置代行"})
            break
    best = max(scored, key=lambda x: x[0], default=None)
    if best and best[0] > 0:
        out.append({"t": f"推薦されている強みを1ページにまとめる：{best[1]['q']}",
                    "d": "この質問では推薦されている。強みを1ページにまとめ、構造化データ（FAQPageなど）を入れて引用されやすくする。誇大な表現は使わない。",
                    "who": "スタンダードで設置代行"})
    return out[:3]


def main():
    ap = argparse.ArgumentParser(description="記録からGEO診断レポートを作る")
    ap.add_argument("--records", required=True)
    ap.add_argument("--client", required=True, help="client.json（事実・掲載状況・改善策）")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()

    client = json.loads(Path(a.client).read_text(encoding="utf-8"))
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    report, cited = build(load(a.records), client)
    if not report["fixes"]:
        report["fixes"] = draft_fixes(report, cited)
        side = Path(a.out).with_suffix(".fixes.json")
        side.write_text(json.dumps(report["fixes"], ensure_ascii=False, indent=2), encoding="utf-8")
        warn(f"改善策は自動の下書きです。{side} を読んで直し、client.json の fixes に入れて作り直してください")

    html = TEMPLATE.read_text(encoding="utf-8")
    start = html.index("const REPORT = ")
    end = html.index("\n// ====", start)
    data = json.dumps(report, ensure_ascii=False, indent=1).replace("</", "<\\/")
    Path(a.out).write_text(html[:start] + "const REPORT = " + data + ";" + html[end:], encoding="utf-8")

    m = report["meta"]["models"]
    total = sum(points(q["a"][x]["rank"], q["a"][x]["mentioned"]) for q in report["recommend"] for x in m)
    score = pct(total, len(report["recommend"]) * len(m) * 3)
    print(f"{a.out} を作りました：スコア {score}／推薦の質問 {len(report['recommend'])}問・正確性 {len(report['accuracy'])}問")


if __name__ == "__main__":
    main()
