#!/usr/bin/env python3
"""UserPromptSubmit hook: 依頼の言葉から合うスキルを Claude に知らせる。
ユーザーがコマンド名を覚えていなくても、テイストと道具が使われるようにするためのもの。"""
import json, re, sys

try:
    prompt = json.load(sys.stdin).get("prompt", "")
except Exception:
    sys.exit(0)

# (スキル名, 反応する言葉)
RULES = [
    ("menu",         r"メニュー|何ができ|なにができ|コマンド一覧|使い方|どのテイスト|テイスト一覧"),
    ("857-post",     r"857"),
    ("ig-reel",      r"リール|台本|フック|ナレーション|reel"),
    ("ig-carousel",  r"カルーセル|スライド投稿|スワイプ"),
    ("ig-caption",   r"キャプション|説明文|概要欄|ハッシュタグ"),
    ("ig-story",     r"ストーリーズ|ストーリー"),
    ("ig-repurpose", r"使い回|切り抜|文字起こし|ポッドキャスト|YouTube"),
    ("ig-plan",      r"投稿計画|今週の計画|投稿カレンダー|投稿ネタ|投稿スケジュール"),
    ("ig-viral",     r"バズ|伸びてる|伸びている|流行"),
    ("ig-audit",     r"インサイト|振り返|何が当たって"),
    ("ig-profile",   r"プロフィール|自己紹介"),
    ("ig-reply",     r"返信"),
    ("ig-comment",   r"コメントしたい|コメントを作|コメント回り"),
    ("ig-dm",        r"DM|ＤＭ|営業メッセージ|追いメッセージ"),
    ("ig-human",     r"AIっぽ|ＡＩっぽ|人間っぽ|ChatGPTっぽ"),
]
VISUAL = r"HP|ホームページ|LP|ランディング|サイト|キービジュアル|バナー|サムネ|動画|映像|画像|写真|プロンプト|生成|Higgsfield|カルーセル|リール|デザイン|配色|書体|フォント|ルック|857|ロゴ|ポスター|チラシ"

hits = [name for name, pat in RULES if re.search(pat, prompt, re.I)]
if re.search(VISUAL, prompt, re.I) and "waviboy" not in hits:
    hits.insert(0, "waviboy")
if not hits:
    sys.exit(0)

lines = [f"この依頼に合うスキル: {', '.join(hits)}。ユーザーはスキル名を指定しないので、該当するものを自分で Skill ツールで呼び出して使うこと。"]
if "waviboy" in hits:
    lines.append("ビジュアル制作なので、作る前に必ず waviboy スキルを使い waviboy/waviboy.md を読むこと。")
if "menu" in hits:
    lines.append("一覧を求められているので menu スキルで MENU.md を表示すること。")
print(json.dumps({"hookSpecificOutput": {"hookEventName": "UserPromptSubmit", "additionalContext": "\n".join(lines)}}, ensure_ascii=False))
