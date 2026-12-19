"""文章に、業種で使ってはいけない表現が入っていないかを点検する。

例：
  python3 geo/audit/check_expressions.py --industry 歯科医院 site_text.txt faq.html
  （HTMLはタグを外して読む。結果は目印。最終判断は人と、必要なら専門家が行う）
戻り値：NGが1つでもあれば1、無ければ0。
"""
import argparse
import csv
import html
import re
import sys
from pathlib import Path

LIST = Path(__file__).resolve().parent / "ng-expressions.csv"
INDUSTRIES = ["歯科医院", "美容室", "エステ", "美容医療クリニック", "不動産"]


def rules_for(industry):
    with open(LIST, encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f):
            target = r["対象"].split(";")
            if "全業種" in target or industry in target:
                yield re.compile(r["表現（正規表現）"]), r


def text_lines(path):
    raw = Path(path).read_text(encoding="utf-8")
    if path.endswith((".html", ".htm")):
        raw = re.sub(r"(?is)<script[^>]*application/ld\+json[^>]*>(.*?)</script>", r"\n\1\n", raw)
        raw = re.sub(r"(?is)<(script|style)[^>]*>.*?</\1>", "", raw)
        raw = re.sub(r"<br\s*/?>|</(p|li|h\d|div|dt|dd|tr)>", "\n", raw)
        raw = html.unescape(re.sub(r"<[^>]+>", "", raw))
    return raw.splitlines()


def check(industry, paths):
    rules = list(rules_for(industry))
    found = []
    for p in paths:
        for i, line in enumerate(text_lines(p), 1):
            for rx, r in rules:
                for m in rx.finditer(line):
                    found.append((p, i, m.group(0), r, line.strip()))
    return found


def main():
    ap = argparse.ArgumentParser(description="業種ごとのNG表現を点検する")
    ap.add_argument("--industry", required=True, choices=INDUSTRIES)
    ap.add_argument("files", nargs="+")
    a = ap.parse_args()
    found = check(a.industry, a.files)
    ng = [f for f in found if f[3]["強さ"] == "NG"]
    for p, i, hit, r, line in found:
        ctx = line if len(line) <= 60 else line[:60] + "…"
        print(f"[{r['強さ']}] {p}:{i}「{hit}」— {r['理由']}\n    文：{ctx}\n    言い換え：{r['言い換えの例']}")
    print(f"\nNG {len(ng)}件、要確認 {len(found) - len(ng)}件（{a.industry}）。これは目印です。最終の判断は人が行ってください")
    sys.exit(1 if ng else 0)


if __name__ == "__main__":
    main()
