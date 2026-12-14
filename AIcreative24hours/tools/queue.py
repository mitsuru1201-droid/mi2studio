"""承認キュー（queue.json → queue.md）。投稿そのものは行わない。

  python3 -I tools/queue.py show                 # queue.md を書き直して表示
  python3 -I tools/queue.py approve <n>          # ユーザーが「承認」と言った本だけに使う
  python3 -I tools/queue.py unapprove <n>        # 承認の取り消し
  python3 -I tools/queue.py video <n> <path>     # 描画済み動画を登録
  python3 -I tools/queue.py posted <n>           # ユーザーが手動で投稿した後に記録
  python3 -I tools/queue.py filled <n>           # 要記入の本の【】を埋め終えたら未承認に戻す

状態：（要記入 →）未承認 → 承認済み → 投稿済み
「投稿可」になるのは 承認済み かつ 動画が描画済み の本だけ。
台本に【】（未記入の実測値など）が残っている本は承認できない。
"""
import datetime, json, os, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
QJ = os.path.join(ROOT, "queue.json")
QM = os.path.join(ROOT, "queue.md")


def now():
    return datetime.datetime.now().strftime("%Y-%m-%d %H:%M")


def postable(it):
    return it["status"] == "承認済み" and it["video"] and os.path.exists(os.path.join(ROOT, it["video"]))


def write(q):
    json.dump(q, open(QJ, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    rows = ["# 承認キュー", "",
            "このスキルは投稿しません。ユーザーが「承認」と言った本だけを承認済みにし、",
            "**承認済み かつ 動画が描画済み** の本だけが「投稿可」になります。投稿は人が手動で行い、その後 `posted` を記録します。", "",
            "| # | 予定 | タイトル | 台本 | 動画 | 状態 | 投稿可 |", "|---|---|---|---|---|---|---|"]
    for it in q["items"]:
        vid = f"[{it['video']}]({it['video']})" if it["video"] else "未描画（台本・素材指定まで）"
        st = it["status"] + (f"（{it['approved_at']}）" if it["status"] == "承認済み" else "") + (f"（{it['posted_at']}）" if it["status"] == "投稿済み" else "")
        rows.append(f"| {it['n']} | {it['date'][5:]}（{it['dow']}）{it['time']} | {it['title']} | [台本]({it['script']}) | {vid} | {st} | {'✅ 投稿可' if postable(it) else '—'} |")
    rows += ["", "操作：`python3 -I tools/queue.py approve <番号>`（「承認」と言われた本だけ）／`posted <番号>`（手動投稿のあと）", ""]
    open(QM, "w", encoding="utf-8").write("\n".join(rows))
    print("\n".join(rows))


def get(q, n):
    for it in q["items"]:
        if it["n"] == int(n):
            return it
    sys.exit(f"#{n} はキューにありません")


def main(a):
    q = json.load(open(QJ, encoding="utf-8"))
    cmd = a[0] if a else "show"
    if cmd == "approve":
        it = get(q, a[1])
        if "【" in open(os.path.join(ROOT, it["script"]), encoding="utf-8").read():
            sys.exit(f"#{it['n']} は台本に【】の未記入があるため承認できません（実測値を入れてください）")
        if it["status"] == "投稿済み":
            sys.exit("投稿済みです")
        it["status"], it["approved_at"] = "承認済み", now()
    elif cmd == "unapprove":
        it = get(q, a[1]); it["status"], it["approved_at"] = "未承認", None
    elif cmd == "filled":  # 要記入の本の記入が終わったら未承認に戻す
        it = get(q, a[1])
        if "【" in open(os.path.join(ROOT, it["script"]), encoding="utf-8").read():
            sys.exit("まだ【】が残っています")
        it["status"] = "未承認"
    elif cmd == "video":
        it = get(q, a[1]); it["video"] = a[2]
    elif cmd == "posted":
        it = get(q, a[1])
        if not postable(it):
            sys.exit(f"#{it['n']} は投稿可ではありません（承認と描画が必要）")
        it["status"], it["posted_at"] = "投稿済み", now()
    elif cmd != "show":
        sys.exit(__doc__)
    write(q)


if __name__ == "__main__":
    main(sys.argv[1:])
