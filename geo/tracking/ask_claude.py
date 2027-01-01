"""記録用紙の「Claude」の行を、Claude API（ウェブ検索つき）で自動で聞いて埋める。

  python ask_claude.py --in clients/sereina/2026-12-19_free.csv --dry-run
  python ask_claude.py --in clients/sereina/2026-12-19_free.csv --city 鎌倉

認証：ant auth login（ブラウザでサインイン）か、環境変数 ANTHROPIC_API_KEY。
APIの答えはclaude.aiの画面の答えと同じにはならない（検索の仕方・位置情報・版が違う）。
"""
import argparse

from geo_extract import EXTRACT_MODEL, client, run_sheet, usd

MODEL = "claude-opus-5-6"


def make_ask(cl, a):
    location = {"type": "approximate", "country": "JP", "timezone": "Asia/Tokyo"}
    if a.city:
        location["city"] = a.city
    tools = [{"type": "web_search_20260318", "name": "web_search", "max_uses": 5,
              "user_location": location}]

    def ask(question):
        messages = [{"role": "user", "content": question}]
        cost, searches, served = 0.0, 0, a.model
        for _ in range(6):  # 検索が長引いて一時停止（pause_turn）したら続きを頼む。上限5回
            r = cl.beta.messages.create(
                model=a.model,
                max_tokens=16000,
                betas=["server-side-fallback-2026-07-01"],
                fallbacks="default",
                output_config={"effort": a.effort},
                tools=tools,
                messages=messages,
            )
            served = r.model
            n = getattr(getattr(r.usage, "server_tool_use", None), "web_search_requests", 0) or 0
            searches += n
            cost += usd(served, r.usage, n) or 0
            messages.append({"role": "assistant", "content": r.content})
            if r.stop_reason != "pause_turn":
                break
        blocks = [b for m in messages[1:] for b in m["content"]]
        answer = "".join(b.text for b in blocks if b.type == "text").strip()
        urls = []
        for b in blocks:  # 回答が引用したURLを先に、検索で見たページを後に
            for c in (getattr(b, "citations", None) or []) if b.type == "text" else []:
                if getattr(c, "url", None) and c.url not in urls:
                    urls.append(c.url)
        if not urls:
            for b in blocks:
                if b.type == "web_search_tool_result" and isinstance(b.content, list):
                    urls += [x.url for x in b.content if getattr(x, "url", None) and x.url not in urls]
        note = served if r.stop_reason in ("end_turn", "max_tokens") else f"{served}・{r.stop_reason}"
        if r.stop_reason == "refusal":
            answer = answer or "（回答を断られた）"
        return answer, searches > 0, urls[:10], cost, note

    return ask


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--in", dest="path", required=True, help="make_sheet.py で作った記録用紙")
    ap.add_argument("--model", default=MODEL)
    ap.add_argument("--effort", default="medium", choices=["low", "medium", "high"],
                    help="考える深さ（既定medium。claude.aiの通常の使い方に近い）")
    ap.add_argument("--extract-model", default=EXTRACT_MODEL, help="推薦店を抜き出すモデル")
    ap.add_argument("--city", default="", help="検索の位置（例：鎌倉）。ブランドは空欄")
    ap.add_argument("--alias", action="append", default=[], help="自店の別名（例：Sereina）。何度でも")
    ap.add_argument("--only", default="", help="この質問IDだけ聞く（例：EST-01,EST-03）")
    ap.add_argument("--limit", type=int, default=0, help="最初のN問だけ聞く（試すとき）")
    ap.add_argument("--dry-run", action="store_true", help="聞く質問を表示するだけ（費用はかからない）")
    a = ap.parse_args()
    ask = None if a.dry_run else make_ask(client(), a)
    run_sheet(a.path, "Claude", ask, a)


if __name__ == "__main__":
    main()
