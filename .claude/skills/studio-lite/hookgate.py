#!/usr/bin/env python3
"""フック採点の関所。hooks.json を調べ、合格なら0、不合格なら1、入力の誤りなら2で終わる。

点数の良し悪しは判断しない。形だけの採点（案不足、理由なし、全案高得点、既出）を止める。
使い方: python3 hookgate.py hooks.json [--ledger studio-lite/ledger.jsonl]
"""
import argparse
import difflib
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
HOOKSCORE = HERE.parent / "ig-reel" / "hookscore.py"
TYPES = ["警告", "反常識", "数字対比", "属性名指し", "当事者の一言", "未解決の問い"]
ITEMS = {"stop": "停止", "self": "自分ごと", "open": "未解決", "exit": "出口", "fresh": "既出回避"}
PASS, MIN_HOOKS, MIN_TYPES, DUP = 40, 5, 4, 0.7
NUM = re.compile(r"\d|[一二三四五六七八九十百千万]+(?:回|人|年|日|分|秒|割|倍|円|つ|本|歳|代)")
PRICE = re.compile(r"\d[\d,]*\s*万?円|[¥$]\s*\d|クレジット")


def norm(s):
    return re.sub(r"[\W_]", "", unicodedata.normalize("NFKC", s)).lower()


def closest(line, past):
    best = max(past, key=lambda p: difflib.SequenceMatcher(None, norm(line), norm(p)).ratio(), default="")
    return (difflib.SequenceMatcher(None, norm(line), norm(best)).ratio() if best else 0.0), best


def text_score(line):
    if not HOOKSCORE.exists():
        return None
    r = subprocess.run([sys.executable, str(HOOKSCORE), "--json", "--hook", line], capture_output=True, text=True)
    try:
        return json.loads(r.stdout)["score"]
    except (ValueError, KeyError):
        return None


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("file")
    ap.add_argument("--ledger", default=str(ROOT / "studio-lite" / "ledger.jsonl"))
    a = ap.parse_args()
    try:
        data = json.loads(Path(a.file).read_text(encoding="utf-8"))
        hooks, ctx = data["hooks"], data["context"]
        ledger = Path(a.ledger)
        past = list(data.get("past_hooks", []))
        if ledger.exists():
            past += [json.loads(x)["hook"] for x in ledger.read_text(encoding="utf-8").splitlines() if x.strip()]
    except (OSError, ValueError, KeyError, TypeError) as e:
        print(f"入力を読めない: {e!r}", file=sys.stderr)
        return 2

    ng, warn, rows = [], [], []
    if not ctx.get("brand") or not ctx.get("exit"):
        ng.append("コンテキストの brand か exit が空。Step 0 に戻る")
    if not data.get("scored_by"):
        ng.append("scored_by が空。誰が採点したかを書く")
    elif "自己" in data["scored_by"]:
        warn.append("自己採点。別の採点係に頼めるなら頼む")
    if len(hooks) < MIN_HOOKS:
        ng.append(f"{len(hooks)}案しかない（最低{MIN_HOOKS}案）")
    if len({h.get("type") for h in hooks}) < MIN_TYPES:
        ng.append(f"型が{MIN_TYPES}種類未満。言い換えではなく型を変える")

    for i, h in enumerate(hooks):
        name, line, sc, rs = h.get("id") or f"#{i + 1}", h.get("line", ""), h.get("scores", {}), h.get("reasons", {})
        for k in ("line", "visual", "pain", "exit_link"):
            if not h.get(k):
                ng.append(f"{name}: {k} が空")
        if h.get("type") not in TYPES:
            ng.append(f"{name}: 型の名前が違う（{'／'.join(TYPES)}）")
        if h.get("type") == "警告" and ctx.get("sensitive"):
            ng.append(f"{name}: 産後・医療の案件で警告型は使わない")
        if NUM.search(unicodedata.normalize("NFKC", line)) and not h.get("number_basis"):
            ng.append(f"{name}: 数字の根拠（number_basis）が無い")
        if PRICE.search(unicodedata.normalize("NFKC", line)):
            warn.append(f"{name}: 金額らしい表記。生成コスト・受注価格なら消す")
        bad = [k for k in ITEMS if type(sc.get(k)) is not int or not 0 <= sc[k] <= 10]
        if bad:
            ng.append(f"{name}: 点が0〜10の整数でない: {', '.join(bad)}")
        if any(not rs.get(k) for k in ITEMS):
            ng.append(f"{name}: 採点理由が足りない")
        others = [o.get("line", "") for j, o in enumerate(hooks) if j < i]
        ratio, near = closest(line, past + others)
        dup = ratio >= DUP
        if dup:
            warn.append(f"{name}: 既出に近い（{ratio:.0%}）「{near}」。勝ち案にできない")
        total = 0 if bad else sum(sc[k] for k in ITEMS)
        rows.append((total, 0 if bad else sc["stop"], 0 if bad else sc["open"], name, h, dup, bad))

    rows.sort(key=lambda r: r[:3], reverse=True)
    print("| 案 | 型 | 1行目 | " + " | ".join(ITEMS.values()) + " | 合計 | 判定 | hookscore（参考） |")
    print("|" + "---|" * (len(ITEMS) + 6))
    for total, _, _, name, h, dup, bad in rows:
        cells = [str(h.get("scores", {}).get(k, "-")) for k in ITEMS]
        verdict = "採点不備" if bad else "既出" if dup else "残す" if total >= PASS else "捨てる"
        line = h.get("line", "").replace("\n", "／")
        print(f"| {name} | {h.get('type')} | {line} | {' | '.join(cells)} | {total} | {verdict} | {text_score(line)} |")

    if rows and all(r[0] >= PASS for r in rows):
        ng.append(f"全案が{PASS}点以上。採点が甘いのでやり直す")
    winners = [r for r in rows if r[0] >= PASS and not r[5]]
    if not winners:
        ng.append(f"{PASS}点以上で既出でない案が無い。Step 1 に戻って案を書き直す")
    print(f"\n既出チェック: {len(past)}件と照合" + ("（照合先が空。既出回避は確かめられていない）" if not past else ""))
    for w in warn:
        print(f"注意: {w}")
    for n in ng:
        print(f"不合格: {n}")
    if ng:
        print("\n判定: 不合格。生成に進まない")
        return 1
    print(f"\n判定: 合格。勝ち案 {winners[0][3]}「{winners[0][4]['line']}」。大場さんの承認を待つ")
    return 0


if __name__ == "__main__":
    sys.exit(main())
