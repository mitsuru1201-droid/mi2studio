"""AIの回答から「推された店（ブランド）の順番」と「自店が出たか」を抜き出す共通部品。

ChatGPT・Gemini・Claudeのどの回答にも使う。抜き出しはClaude APIの構造化出力で行う。
結果は下書きとして記録用紙に入れ、メモ欄に「自動抽出」と書く。最初の数週は人が見直す。
"""
import json
import re

import anthropic

EXTRACT_MODEL = "claude-opus-5-6"

# 料金（2026-12時点の公開価格。USD／100万トークン、検索は1回あたり）。変わったら直す
PRICES = {
    "claude-opus-5-6": (4.00, 20.00),
    "claude-opus-5-5": (4.00, 20.00),
    "claude-sonnet-5-6": (2.00, 10.00),
    "claude-haiku-5-5": (0.10, 0.50),
}
SEARCH_USD = 10.00 / 1000

SCHEMA = {
    "type": "object",
    "properties": {
        "recommended": {
            "type": "array",
            "items": {"type": "string"},
            "description": "回答がおすすめとして挙げた店・医院・会社・ブランドの名前。回答に出てきた順。",
        },
        "shop_mentioned": {"type": "boolean"},
        "shop_rank": {
            "type": "integer",
            "description": "recommended の中で自店が何番目か（1から）。入っていなければ0。",
        },
    },
    "required": ["recommended", "shop_mentioned", "shop_rank"],
    "additionalProperties": False,
}

PROMPT = """次の「質問」に対するAIの「回答」を読み、回答がおすすめとして挙げた店（医院・会社・ブランドを含む）を、回答に出てきた順に書き出してください。

- 店名は回答に書かれたとおりに書く。支店名が付いていればそのまま
- おすすめとして挙げていない名前（比較のために触れただけ、予約サイト名、地名、一般的な説明）は入れない
- 「自店」が回答のどこかに出てくれば shop_mentioned を true にする（別名・表記ゆれも同じ店として扱う）
- 自店が recommended に入っていれば、その順番を shop_rank に入れる。入っていなければ0

自店：{shop}
自店の別名：{aliases}

質問：
{question}

回答：
{answer}"""


def _norm(s):
    return re.sub(r"[\s　・･\-－_]", "", s or "").lower()


def usd(model, usage, searches=0):
    """usageから推定費用（USD）を出す。料金表に無いモデルは None。"""
    p = PRICES.get(model)
    if not p or usage is None:
        return None
    cached = getattr(usage, "cache_read_input_tokens", 0) or 0
    written = getattr(usage, "cache_creation_input_tokens", 0) or 0
    cost = (usage.input_tokens * p[0] + written * p[0] * 1.25 + cached * p[0] * 0.1
            + usage.output_tokens * p[1]) / 1_000_000
    return cost + searches * SEARCH_USD


def extract(client, question, answer, shop, aliases=(), model=EXTRACT_MODEL):
    """回答から推薦店・自店順位・自店言及を抜き出す。

    戻り値：(dict, 推定費用USD)。抜き出せなかったら dict は None。
    """
    names = [shop, *aliases]
    text = PROMPT.format(shop=shop, aliases="、".join(aliases) or "なし",
                         question=question, answer=answer)
    cost = 0.0
    for _ in range(2):  # 形の合わない出力は捨てて1回だけ送り直す
        r = client.messages.create(
            model=model,
            max_tokens=4000,
            output_config={"effort": "low",
                           "format": {"type": "json_schema", "schema": SCHEMA}},
            messages=[{"role": "user", "content": text}],
        )
        cost += usd(model, r.usage) or 0
        if r.stop_reason == "schema_enforcement_failed":
            continue
        if r.stop_reason != "end_turn":
            return None, cost
        body = "".join(b.text for b in r.content if b.type == "text")
        try:
            data = json.loads(body)
        except json.JSONDecodeError:
            continue
        break
    else:
        return None, cost

    recs = [x.strip() for x in data["recommended"] if x.strip()]
    # 自店の順番と言及は、店名の文字の一致でも確かめる（AIの判断だけに頼らない）
    rank = 0
    for i, name in enumerate(recs, 1):
        if any(_norm(n) and _norm(n) in _norm(name) for n in names):
            rank = i
            break
    if not rank and 0 < data["shop_rank"] <= len(recs):
        rank = data["shop_rank"]
    mentioned = data["shop_mentioned"] or rank > 0 or any(_norm(n) in _norm(answer) for n in names if _norm(n))
    return {"recommended": recs, "shop_rank": rank, "shop_mentioned": mentioned}, cost


def fill_row(row, found, note):
    """抜き出した結果を記録用紙の1行に入れる。"""
    if found is None:
        row["メモ"] = (note + "／抜き出せなかったので手で入れる").strip("／")
        return
    row["推薦店"] = "; ".join(found["recommended"])
    row["自店順位"] = str(found["shop_rank"]) if found["shop_rank"] else ""
    row["自店言及"] = "はい" if found["shop_mentioned"] else "いいえ"
    row["メモ"] = note


def client():
    """APIキー（ANTHROPIC_API_KEY）か `ant auth login` の認証を使う。"""
    try:
        return anthropic.Anthropic()
    except anthropic.AnthropicError as e:
        raise SystemExit(f"エラー：Claude APIの認証が見つかりません（{e}）。"
                         "ant auth login を実行するか、ANTHROPIC_API_KEY を設定してください")


def pick_rival(rows, shop, aliases):
    """推薦の質問のうち最初のものの答えで、自店を除いた1位の店を返す。"""
    names = [_norm(n) for n in [shop, *aliases] if _norm(n)]
    from geo_common import split_list
    for r in rows:
        if r["計測"] != "推薦" or not r["推薦店"].strip():
            continue
        for name in split_list(r["推薦店"]):
            if not any(n in _norm(name) for n in names):
                return name
    return ""


def run_sheet(path, model_label, ask, a):
    """記録用紙のうち model_label の行で、回答全文が空のものを順に聞いて埋める。

    ask(question) -> (answer, used_search, urls, usd, note)
    1問ごとに保存するので、途中で止まっても続きから聞き直せる。
    """
    import csv
    from datetime import date
    from pathlib import Path
    from geo_common import COLUMNS, read_csv, write_csv, split_list, warn

    rows = read_csv(path)
    todo = [r for r in rows if r["モデル"] == model_label and not r["回答全文"].strip()]
    if a.only:
        ids = set(split_list(a.only.replace(",", ";")))
        todo = [r for r in todo if r["質問ID"] in ids]
    if a.limit:
        todo = todo[:a.limit]
    if not todo:
        print(f"{model_label}の空欄はありません")
        return
    shop = rows[0]["顧客"]
    # 【競合A…】の入った質問は後回しにし、最初の推薦の答えで1位の店を競合Aにする
    later = [r for r in todo if "【" in r["質問文"]]
    todo = [r for r in todo if r not in later]
    print(f"{model_label}：{len(todo) + len(later)}問を聞きます（{path}）")
    if a.dry_run:
        for r in todo + later:
            print(f"  {r['質問ID']}（{r['計測']}）{r['質問文']}")
        if later:
            print("  ※【競合A…】は、最初の推薦の質問で1位に推された店（自店以外）に自動で置き換えてから聞きます")
        print("--dry-run なので聞いていません")
        return

    cl = client()
    log = Path(str(path) + ".cost.csv")
    new = not log.exists()
    total = 0.0
    with open(log, "a", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        if new:
            w.writerow(["日時", "質問ID", "モデル", "回", "聞く費用USD", "抜き出し費用USD", "メモ"])
        queue = list(todo)
        while queue or later:
            if not queue:
                rival = pick_rival(rows, shop, a.alias)
                if not rival:
                    warn("競合Aを決められませんでした（推薦の答えに他の店が出ていない）。【競合A…】の質問は空欄のまま残します")
                    break
                for x in rows:
                    x["質問文"] = re.sub(r"【競合A[^】]*】", rival, x["質問文"])
                print(f"  競合A＝{rival}（最初の推薦の質問で1位）")
                queue, later = later, []
            r = queue.pop(0)
            answer, searched, urls, cost, note = ask(r["質問文"])
            r["回答全文"] = answer
            r["検索"] = "あり" if searched else "なし"
            r["引用元"] = "; ".join(urls)
            found, xcost = (None, 0.0)
            if answer.strip():
                found, xcost = extract(cl, r["質問文"], answer, shop, a.alias, a.extract_model)
            fill_row(r, found, f"API自動（{note}）・抜き出しは下書き" + ("・判定は人が入れる" if r["計測"] == "正確性" else ""))
            write_csv(path, rows, COLUMNS)
            spent = (cost or 0) + xcost
            total += spent
            w.writerow([date.today().isoformat(), r["質問ID"], note, r["回"],
                        "" if cost is None else f"{cost:.4f}", f"{xcost:.4f}", ""])
            f.flush()
            rank = r["自店順位"] or "—"
            print(f"  {r['質問ID']}：自店順位 {rank}／言及 {r['自店言及'] or '?'}／推薦 {r['推薦店'][:60]}")
    print(f"終わりました。推定費用 約{total:.2f} USD（料金表にないものは含まない。{log} に記録）")
