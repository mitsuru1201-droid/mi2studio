"""記録用紙の「Gemini」の行を、Gemini API（Google検索つき）で自動で聞いて埋める。

  python ask_gemini.py --list-models
  python ask_gemini.py --in clients/sereina/2026-12-19_free.csv --dry-run
  python ask_gemini.py --in clients/sereina/2026-12-19_free.csv

キー：Google AI Studio で作ったAPIキーを環境変数 GEMINI_API_KEY に入れる。
推薦店の抜き出しは Claude API で行うので、Claude の認証も要る（ant auth login か ANTHROPIC_API_KEY）。
APIの答えはgemini.google.comの画面の答えと同じにはならない。
費用はトークン数だけ記録する（Geminiの料金と検索の料金は Google の料金ページで確かめる）。
"""
import argparse
import json
import os
import urllib.error
import urllib.request

from geo_extract import EXTRACT_MODEL, run_sheet

API = "https://generativelanguage.googleapis.com/v1beta"
MODEL = "gemini-flash-latest"


def key():
    k = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    if not k:
        raise SystemExit("エラー：GEMINI_API_KEY が設定されていません（Google AI Studio でAPIキーを作って入れる）")
    return k


def call(path, body=None):
    req = urllib.request.Request(f"{API}/{path}", method="POST" if body else "GET",
                                 data=json.dumps(body).encode() if body else None,
                                 headers={"x-goog-api-key": key(), "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=180) as f:
            return json.load(f)
    except urllib.error.HTTPError as e:
        detail = e.read().decode(errors="replace")[:500]
        raise SystemExit(f"エラー：Gemini API が {e.code} を返しました。{detail}")


def make_ask(a):
    def ask(question):
        r = call(f"models/{a.model}:generateContent", {
            "contents": [{"role": "user", "parts": [{"text": question}]}],
            "tools": [{"google_search": {}}],
        })
        cands = r.get("candidates") or []
        if not cands:
            why = (r.get("promptFeedback") or {}).get("blockReason", "理由不明")
            return f"（回答なし：{why}）", False, [], None, f"{a.model}・回答なし"
        c = cands[0]
        answer = "".join(p.get("text", "") for p in (c.get("content") or {}).get("parts", [])
                         if not p.get("thought")).strip()
        gm = c.get("groundingMetadata") or {}
        urls = []
        for ch in gm.get("groundingChunks", []):
            web = ch.get("web") or {}
            # uri はGoogleの転送用URLなので、ドメインが入っている title を優先する
            title, uri = web.get("title", ""), web.get("uri", "")
            u = f"https://{title}" if title and "." in title and " " not in title else uri
            if u and u not in urls:
                urls.append(u)
        used = bool(gm.get("webSearchQueries") or urls)
        served = r.get("modelVersion", a.model)
        um = r.get("usageMetadata", {})
        note = f"{served}・入力{um.get('promptTokenCount', '?')}／出力{um.get('candidatesTokenCount', '?')}トークン"
        if c.get("finishReason") not in (None, "STOP", "MAX_TOKENS"):
            note += f"・{c['finishReason']}"
        return answer, used, urls[:10], None, note

    return ask


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--in", dest="path", help="make_sheet.py で作った記録用紙")
    ap.add_argument("--model", default=MODEL, help=f"Geminiのモデル名（既定 {MODEL}。--list-models で一覧）")
    ap.add_argument("--extract-model", default=EXTRACT_MODEL, help="推薦店を抜き出すClaudeのモデル")
    ap.add_argument("--alias", action="append", default=[], help="自店の別名（例：Sereina）。何度でも")
    ap.add_argument("--only", default="", help="この質問IDだけ聞く（例：EST-01,EST-03）")
    ap.add_argument("--limit", type=int, default=0, help="最初のN問だけ聞く（試すとき）")
    ap.add_argument("--dry-run", action="store_true", help="聞く質問を表示するだけ（費用はかからない）")
    ap.add_argument("--list-models", action="store_true", help="使えるモデルの一覧を出す")
    a = ap.parse_args()
    if a.list_models:
        for m in call("models?pageSize=200").get("models", []):
            if "generateContent" in m.get("supportedGenerationMethods", []):
                print(m["name"].removeprefix("models/"), "｜", m.get("displayName", ""))
        return
    if not a.path:
        ap.error("--in を指定してください")
    run_sheet(a.path, "Gemini", None if a.dry_run else make_ask(a), a)


if __name__ == "__main__":
    main()
