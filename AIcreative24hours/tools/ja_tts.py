"""日本語ナレーション合成（ローカル Kokoro-82M / 声: jf_alpha）

Kokoro 標準の espeak 日本語読みは漢字を正しく読めないため、
pyopenjtalk（辞書つき）で読み（発音カナ）を出し、misaki の日本語ローマ字→IPA 変換で
Kokoro 用の音素列を作ってから kokoro-onnx に音素で渡す。

使い方:
  python3 -I tools/ja_tts.py <lines.json> <outdir>
  lines.json = [{"id": "s01", "text": "…"}, …]
出力: <outdir>/<id>.wav と <outdir>/durations.json
必要: pip install kokoro-onnx soundfile pyopenjtalk-plus misaki jaconv mojimoji
モデル: ~/.cache/hyperframes/tts/models/ の kokoro-v1.0.onnx / voices-v1.0.bin
（`hyperframes tts` を一度実行すると自動で入る）
"""
import json, os, re, sys, glob
import jaconv, pyopenjtalk, soundfile as sf
import numpy as np

# misaki.ja は import 時に fugashi Tagger を作らないので、変換表だけ借りる
from misaki import ja as mja

VOICE = os.environ.get("JA_VOICE", "jf_alpha")
SPEED = float(os.environ.get("JA_SPEED", "1.0"))


class _G2P(mja.JAG2P):
    def __init__(self):  # Tagger を使わない
        self.table = dict(mja.HEPBURN)
        self.exceptions = {}


_g2p = _G2P()
PUNCT = "、。，．！？!?…「」『』・"


def phonemize(text: str) -> str:
    # 小数点は句点扱いされるので「点」に置き換える（1.4倍 → イッテンヨンバイ）
    text = re.sub(r"(\d)\.(\d)", r"\1点\2", text)
    words = []
    for n in pyopenjtalk.run_frontend(text):
        s = n["string"]
        pron = n["pron"].replace("’", "")
        if s in PUNCT or n["pos"] == "記号":
            mapped = {"、": ",", "，": ",", "。": ".", "．": ".", "！": "!", "？": "?", "…": "…"}.get(s, "")
            if mapped:
                words.append(mja.Word(mapped, mapped, 3))
            continue
        hira = jaconv.kata2hira(pron)
        words.append(mja.Word(hira, hira, 6))
    toks = _g2p._romaji_tokens(words)
    out = "".join(str(t) for t in toks)
    ps = re.sub(r"\s+", " ", out.strip())
    ps = re.sub(r'(?<![!",.:;?»—…”]) (?=ʔ)|(?<=ʔ) (?!["«“])', "", ps)
    return ps


def find_model():
    base = os.path.expanduser("~/.cache/hyperframes")
    onnx = glob.glob(base + "/**/kokoro-v1.0*.onnx", recursive=True)
    voices = glob.glob(base + "/**/voices-v1.0.bin", recursive=True)
    if not onnx or not voices:
        sys.exit("Kokoro model not found: run `hyperframes tts 'test' --voice jf_alpha` once")
    return onnx[0], voices[0]


def main():
    from kokoro_onnx import Kokoro
    lines = json.load(open(sys.argv[1], encoding="utf-8"))
    outdir = sys.argv[2]
    os.makedirs(outdir, exist_ok=True)
    k = Kokoro(*find_model())
    durs = {}
    for ln in lines:
        ps = phonemize(ln["text"])
        audio, sr = k.create(ps, voice=VOICE, speed=SPEED, lang="ja", is_phonemes=True)
        path = os.path.join(outdir, f"{ln['id']}.wav")
        sf.write(path, audio, sr)
        durs[ln["id"]] = round(len(audio) / sr, 3)
        print(f"{ln['id']}: {durs[ln['id']]}s  {ps}")
    json.dump(durs, open(os.path.join(outdir, "durations.json"), "w"), indent=1)


if __name__ == "__main__":
    if len(sys.argv) == 2 and not sys.argv[1].endswith(".json"):
        print(phonemize(sys.argv[1]))
    else:
        main()
