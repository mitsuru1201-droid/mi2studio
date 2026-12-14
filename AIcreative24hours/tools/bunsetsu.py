"""日本語の文を文節（「/」区切り）に分ける簡易ツール（pyopenjtalk の品詞を使う）。
使い方: python3 -I tools/bunsetsu.py "文"  → 「文節/文節/…」
"""
import re, sys, pyopenjtalk

CONTENT = ("名詞", "動詞", "形容詞", "副詞", "連体詞", "接頭詞", "感動詞", "接続詞", "フィラー")


def split(text: str) -> str:
    # 数字は漢数字に変わるので「甲」に置き換えてから戻す
    nums = re.findall(r"\d+(?:\.\d+)?", text)
    work = re.sub(r"\d+(?:\.\d+)?", "甲", text)
    out, prev_pos, prev_s = "", None, ""
    for n in pyopenjtalk.run_frontend(work):
        pos, s = n["pos"], n["string"]
        start_new = (
            pos in CONTENT and out
            and prev_pos not in ("接頭詞",)
            and not (pos == "名詞" and prev_pos == "名詞")
            and not (pos == "動詞" and n.get("pos_group1") in ("非自立", "接尾"))
            and not (pos == "名詞" and n.get("pos_group1") in ("非自立", "接尾"))
            and prev_s not in ("「", "（", "【")
        )
        if start_new or (s in ("「", "（", "【") and out and not out.endswith("/")):
            out += "/"
        out += s
        if pos != "記号":
            prev_pos = pos
        prev_s = s
    for v in nums:
        out = out.replace("甲", v, 1)
    # 全角英数（ＡＩ など）を元の半角に戻す
    out = out.translate({c: c - 0xFEE0 for c in range(0xFF01, 0xFF5F) if chr(c) not in "（）！？：、"})
    return out


if __name__ == "__main__":
    print(split(sys.argv[1]))
