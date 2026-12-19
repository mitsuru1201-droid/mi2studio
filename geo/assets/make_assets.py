"""店舗の情報（store.json）から、改善アセットの下書きをまとめて作る。

例：
  python3 geo/assets/make_assets.py geo/clients/sakura/store.json --out geo/clients/sakura/assets

出るもの：
  schema.jsonld         店舗の構造化データ（トップかアクセスのページの <head> に入れる）
  llms.txt              サイトの直下（ドメイン/llms.txt）に置く
  faq.html              FAQの本文と、同じ内容の FAQPage 構造化データ
  gbp-description.txt   Googleビジネスプロフィールの説明文（750字まで）
  todo.txt              答えがまだ無いFAQと、表現の点検結果（＝次にやること）
すべて下書き。お客様の確認を取ってから設置する。
"""
import argparse
import csv
import html
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "audit"))
from check_expressions import check  # noqa: E402

TYPES = {"歯科医院": "Dentist", "美容室": "HairSalon", "エステ": "BeautySalon",
         "美容医療クリニック": "MedicalClinic", "不動産": "RealEstateAgent"}
DAYS = ["月", "火", "水", "木", "金", "土", "日"]
DAY_EN = dict(zip(DAYS, ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]))
GBP_LIMIT = 750


def die(msg):
    sys.exit(f"エラー：{msg}")


def day_range(days):
    """['月','火','水','金'] → 「月〜水・金」"""
    idx = sorted(DAYS.index(d) for d in days)
    parts, start = [], idx[0]
    for a, b in zip(idx, idx[1:] + [None]):
        if b != a + 1:
            parts.append(DAYS[start] if start == a else f"{DAYS[start]}〜{DAYS[a]}" if a - start > 1 else f"{DAYS[start]}・{DAYS[a]}")
            start = b
    return "・".join(parts)


def tm(t):
    """09:30 → 9:30"""
    h, m = t.split(":")
    return f"{int(h)}:{m}"


def verb(s):
    return "診療" if s["industry"] in ("歯科医院", "美容医療クリニック") else "営業"


def hours_text(s):
    lines = [f"{day_range(h['days'])}曜 {tm(h['opens'])}〜{tm(h['closes'])}" for h in s["hours"]]
    open_days = {d for h in s["hours"] for d in h["days"]}
    closed = [d for d in DAYS if d not in open_days]
    rest = "・".join(closed) + "曜" if closed else ""
    if s.get("holidays_closed"):
        rest = (rest + "・祝日") if rest else "祝日"
    return lines, rest


def auto_answer(kind, s):
    lines, rest = hours_text(s)
    last = f"（最終受付は終了の{s['last_entry_min']}分前）" if s.get("last_entry_min") else ""
    if kind == "hours":
        return f"{'、'.join(lines)}です{last}。" + (f"{rest}は休みです。" if rest else "")
    if kind == "weekend":
        sat = [h for h in s["hours"] if "土" in h["days"]]
        sun = [h for h in s["hours"] if "日" in h["days"]]
        v, a, off = verb(s), [], []
        for name, hs in (("土曜日", sat), ("日曜日", sun)):
            if hs:
                a.append(f"{name}は{tm(hs[0]['opens'])}〜{tm(hs[0]['closes'])}に{v}しています。")
            else:
                off.append(name)
        if s.get("holidays_closed"):
            off.append("祝日")
        if off:
            a.append("・".join(off) + "は休みです。")
        return "".join(a)
    a = s.get("access", {})
    if kind in ("access", "route"):
        t = []
        if a.get("station"):
            t.append(f"{a['station']}{('の' + a['exit']) if a.get('exit') else ''}から徒歩{a.get('walk_min', '?')}分です。")
        if a.get("landmark"):
            t.append(a["landmark"])
        if kind == "route":
            return "".join(t) or None
    if kind in ("access", "parking"):
        t = t if kind == "access" else []
        if "parking" in a:
            t.append(a["parking"] if isinstance(a["parking"], str) else ("駐車場があります。" if a["parking"] else "駐車場はありません。近くのコインパーキングをご利用ください。"))
        if a.get("barrier_free"):
            t.append(a["barrier_free"])
        return "".join(t) or None
    if kind == "booking":
        b = s.get("booking", {})
        return b.get("text") or None
    if kind == "license":
        return f"宅地建物取引業の免許番号は{s['license']}です。" if s.get("license") else None
    return None


def schema(s, faqs):
    addr = s["address"]
    node = {
        "@type": TYPES[s["industry"]],
        "@id": s["url"].rstrip("/") + "/#business",
        "name": s["name"],
        "url": s["url"],
        "telephone": s["telephone"],
        "address": {"@type": "PostalAddress", "postalCode": addr["postal_code"], "addressRegion": addr["region"],
                    "addressLocality": addr["locality"], "streetAddress": addr["street"], "addressCountry": "JP"},
        "openingHoursSpecification": [{"@type": "OpeningHoursSpecification", "dayOfWeek": [DAY_EN[d] for d in h["days"]],
                                       "opens": h["opens"], "closes": h["closes"]} for h in s["hours"]],
    }
    if s.get("geo"):
        node["geo"] = {"@type": "GeoCoordinates", "latitude": s["geo"][0], "longitude": s["geo"][1]}
    for k_in, k_out in (("image", "image"), ("description", "description"), ("price_range", "priceRange")):
        if s.get(k_in):
            node[k_out] = s[k_in]
    if s.get("same_as"):
        node["sameAs"] = s["same_as"]
    if s.get("area_served"):
        node["areaServed"] = s["area_served"]
    if s.get("medical_specialty") and s["industry"] in ("歯科医院", "美容医療クリニック"):
        node["medicalSpecialty"] = s["medical_specialty"]
    if s.get("services"):
        node["hasOfferCatalog"] = {"@type": "OfferCatalog", "name": "メニュー", "itemListElement": [
            {"@type": "Offer", "itemOffered": {"@type": "Service", "name": x["name"],
                                               **({"description": x["description"]} if x.get("description") else {})},
             **({"price": x["price"], "priceCurrency": "JPY"} if isinstance(x.get("price"), (int, float)) else {})}
            for x in s["services"]]}
    graph = [node]
    if faqs:
        graph.append({"@type": "FAQPage", "@id": s["url"].rstrip("/") + "/faq/#faq",
                      "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for _, q, a in faqs]})
    return {"@context": "https://schema.org", "@graph": graph}


def main():
    ap = argparse.ArgumentParser(description="改善アセットの下書きを作る")
    ap.add_argument("store")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    s = json.loads(Path(a.store).read_text(encoding="utf-8"))
    for k in ("industry", "name", "url", "telephone", "address", "hours"):
        if not s.get(k):
            die(f"store.json に {k} がありません")
    if s["industry"] not in TYPES:
        die(f"業種は {'・'.join(TYPES)} のどれかにしてください")
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)

    with open(HERE / "faq-templates.csv", encoding="utf-8-sig", newline="") as f:
        tmpl = [r for r in csv.DictReader(f) if r["業種"] == s["industry"]]
    given = s.get("faq", {})
    skip = set(s.get("faq_skip", []))
    faqs, missing = [], []
    for t in tmpl:
        if t["FAQ_ID"] in skip:
            continue
        ans = given.get(t["FAQ_ID"]) or auto_answer(t["自動"], s)
        if ans:
            faqs.append((t["FAQ_ID"], t["質問"], ans))
        else:
            missing.append(t)
    for extra in s.get("faq_extra", []):
        faqs.append(("追加", extra["q"], extra["a"]))

    # schema.jsonld
    sd = schema(s, faqs)
    (out / "schema.jsonld").write_text(
        '<script type="application/ld+json">\n' + json.dumps(sd, ensure_ascii=False, indent=2).replace("</", "<\\/") + "\n</script>\n", encoding="utf-8")

    # faq.html
    body = "\n".join(f"  <h3>{html.escape(q)}</h3>\n  <p>{html.escape(ans)}</p>" for _, q, ans in faqs)
    faq_sd = {"@context": "https://schema.org", **[g for g in sd["@graph"] if g["@type"] == "FAQPage"][0]} if faqs else None
    (out / "faq.html").write_text(
        f'<!-- {s["name"]} よくある質問（下書き）。本文とJSON-LDは同じ内容にしておく -->\n<section id="faq">\n  <h2>よくある質問</h2>\n{body}\n</section>\n'
        + ('<script type="application/ld+json">\n' + json.dumps(faq_sd, ensure_ascii=False, indent=2).replace("</", "<\\/") + "\n</script>\n" if faq_sd else ""),
        encoding="utf-8")

    # llms.txt
    lines, rest = hours_text(s)
    addr = s["address"]
    L = [f"# {s['name']}", "", f"> {s.get('description', '').strip()}", "", "## 基本情報", "",
         f"- 業種：{s['industry']}",
         f"- 住所：〒{addr['postal_code']} {addr['region']}{addr['locality']}{addr['street']}",
         f"- 電話：{s['telephone']}",
         f"- 営業時間：{'、'.join(lines)}" + (f"（休み：{rest}）" if rest else "")]
    acc = auto_answer("access", s)
    if acc:
        L.append(f"- アクセス：{acc}")
    if s.get("license"):
        L.append(f"- 宅地建物取引業 免許番号：{s['license']}")
    if s.get("services"):
        L += ["", "## メニュー", ""]
        for x in s["services"]:
            price = f"：{x['price_text']}" if x.get("price_text") else (f"：{x['price']:,}円（税込）" if isinstance(x.get("price"), (int, float)) else "")
            L.append(f"- {x['name']}{price}" + (f" — {x['description']}" if x.get("description") else ""))
    if s.get("staff"):
        L += ["", "## スタッフ", ""] + [f"- {p['name']}（{p['role']}）：{p.get('profile', '')}" for p in s["staff"]]
    if s.get("pages"):
        L += ["", "## 主なページ", ""] + [f"- [{p['title']}]({p['url']})" + (f"：{p['note']}" if p.get("note") else "") for p in s["pages"]]
    if s.get("same_as"):
        L += ["", "## ほかの掲載先", ""] + [f"- {u}" for u in s["same_as"]]
    L += ["", f"更新日：{s.get('updated', '')}"]
    (out / "llms.txt").write_text("\n".join(L) + "\n", encoding="utf-8")

    # gbp-description.txt
    g = s.get("description", "").strip()
    svc = "、".join(x["name"] for x in s.get("services", []))
    if svc:
        g += f"\n\n主なメニュー：{svc}。"
    if acc:
        g += f"\n{acc}"
    g += f"\n{'、'.join(lines)}" + (f"（休み：{rest}）。" if rest else "。")
    (out / "gbp-description.txt").write_text(g + "\n", encoding="utf-8")

    # 表現の点検と、次にやること
    files = [str(out / n) for n in ("faq.html", "llms.txt", "gbp-description.txt")]
    found = check(s["industry"], files)
    T = [f"{s['name']} 改善アセットの下書き：次にやること", ""]
    if len(g) > GBP_LIMIT:
        T.append(f"■ Googleビジネスプロフィールの説明文が{len(g)}字あります。{GBP_LIMIT}字以内に縮めてください\n")
    if missing:
        T.append(f"■ 答えがまだ無いFAQ（{len(missing)}問）。store.json の faq に答えを書くか、扱っていなければ faq_skip に入れる")
        for t in missing:
            T.append(f"  - {t['FAQ_ID']} {t['質問']}（対応する質問：{t['対応する質問ID'].replace(';', '、')}）\n      書き方：{t['書き方']}")
        T.append("")
    if found:
        T.append(f"■ 表現の点検（{len(found)}件）")
        for p, i, hit, r, line in found:
            T.append(f"  - [{r['強さ']}] {Path(p).name}:{i}「{hit}」— {r['理由']}／言い換え：{r['言い換えの例']}")
        T.append("")
    else:
        T.append("■ 表現の点検：目印になる表現はありませんでした（最終確認は人が行う）\n")
    T.append("■ 設置の前に：お客様に全文を確認してもらう。営業時間・料金はサイトとGoogleビジネスプロフィールの表示と同じか見比べる")
    (out / "todo.txt").write_text("\n".join(T) + "\n", encoding="utf-8")

    ng = sum(1 for f in found if f[3]["強さ"] == "NG")
    print(f"{out}/ に5つ作りました：FAQ {len(faqs)}問（答え待ち {len(missing)}問）、表現の点検 NG {ng}件・要確認 {len(found) - ng}件。todo.txt を見てください")


if __name__ == "__main__":
    main()
