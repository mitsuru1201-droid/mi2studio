"""GEO定点観測スクリプトの共通部品（標準ライブラリのみ）。"""
import csv
import re
import sys
from pathlib import Path
from urllib.parse import urlparse

GEO = Path(__file__).resolve().parent.parent
QUESTIONS = GEO / "questions" / "question-sets-v1.csv"
TEMPLATE = GEO / "report" / "report-template.html"
MODELS = ["ChatGPT", "Gemini", "Perplexity", "Claude"]

COLUMNS = ["顧客", "業種", "地域", "日付", "区分", "版", "質問ID", "計測", "質問文",
           "モデル", "回", "検索", "自店順位", "自店言及", "推薦店", "引用元", "判定", "メモ", "回答全文"]

HONORIFIC = {"歯科医院": "貴院", "美容医療クリニック": "貴院", "不動産": "貴社", "ファッションブランド": "貴社"}


def die(msg):
    sys.exit(f"エラー：{msg}")


def warn(msg):
    print(f"注意：{msg}", file=sys.stderr)


def read_csv(path):
    with open(path, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def write_csv(path, rows, columns):
    with open(path, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=columns)
        w.writeheader()
        w.writerows(rows)


def split_list(cell):
    """「A歯科; B歯科」を ['A歯科','B歯科'] に。全角の；も受け付ける。"""
    return [x.strip() for x in re.split(r"[;；]", cell or "") if x.strip()]


def norm_domain(s):
    """URLでもドメインでも受け取り、比較しやすい形にそろえる。"""
    s = s.strip()
    if not s:
        return ""
    u = urlparse(s if "://" in s else "https://" + s)
    host = (u.hostname or "").lower()
    if host.startswith("www."):
        host = host[4:]
    if host in ("maps.app.goo.gl", "goo.gl") or (re.match(r"^(maps\.)?google\.[a-z.]+$", host) and (host.startswith("maps.") or u.path.startswith("/maps"))):
        return "google.com/maps"
    return host


def parse_rank(cell, where):
    cell = (cell or "").strip()
    if cell in ("", "-", "—", "なし"):
        return None
    if not re.fullmatch(r"\d+", cell) or int(cell) < 1:
        die(f"{where}：自店順位は1以上の数字か空欄にしてください（入っていた値：{cell}）")
    return int(cell)


def parse_yesno(cell, where):
    cell = (cell or "").strip()
    if cell in ("はい", "○", "1", "yes", "y"):
        return True
    if cell in ("いいえ", "×", "0", "no", "n", ""):
        return False
    die(f"{where}：自店言及は「はい」か「いいえ」にしてください（入っていた値：{cell}）")


def points(rank, mentioned):
    """1位=3、2〜5位=2、推薦外で言及のみ=1、なし=0（questions/README.md と同じ）。"""
    if rank == 1:
        return 3
    if rank is not None and 2 <= rank <= 5:
        return 2
    if mentioned or rank is not None:
        return 1
    return 0


def pct(got, full):
    """レポートのJS（Math.round）と同じ四捨五入で0〜100にする。"""
    return int(got / full * 100 + 0.5) if full else 0
