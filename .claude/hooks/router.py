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
    ("waviboy-drama", r"ドラマ|絵コンテ|カット割"),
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
    ("video-shotcraft",      r"紹介動画|宣伝動画|プロモ|PV|モーション|文字アニメ|画面の動き|効果音|shotcraft"),
    ("product-marketing",    r"事業ファイル|ポジショニング|ターゲット顧客"),
    ("prospecting",          r"営業先|営業リスト|見込み客|新規開拓"),
    ("cold-email",           r"営業文|営業メール|新規の営業|コールドメール"),
    ("offers",               r"オファー|無料診断|特典|保証"),
    ("lead-magnets",         r"無料特典|リードマグネット|資料請求"),
    ("sales-enablement",     r"営業資料|提案書|一枚資料|1枚資料|断り文句|反論"),
    ("pricing",              r"料金|価格|値段|プラン"),
    ("competitor-profiling", r"競合"),
    ("marketing-council",    r"マーケ会議|評議会"),
    ("marketing-plan",       r"マーケの計画|マーケティング計画|集客計画"),
    ("cro",                  r"問い合わせが来ない|成約率|コンバージョン"),
    ("ads",                  r"広告を出|広告運用|広告予算"),
]
VISUAL = r"ドラマ|HP|ホームページ|LP|ランディング|サイト|キービジュアル|バナー|サムネ|動画|映像|画像|写真|プロンプト|生成|Higgsfield|カルーセル|リール|デザイン|配色|書体|フォント|ルック|857|ロゴ|ポスター|チラシ"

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
