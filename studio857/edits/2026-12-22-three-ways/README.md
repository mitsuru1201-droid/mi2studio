# 同じ夜を3回（台本C）の編集 v1

18.75秒、1080x1920、24fps。追加の映像生成なし。素材・色・フォントは `../2026-12-22-shuuden/` と同じ。
`snd_c.py` は同じフォルダに置いた `snd.py` のベルを読み込んで `reelc/assets/mix.wav` を作る。
2回目と3回目は映像と長さが同じで、違いは電話のベルだけ（その後に答えの電話が続く）。
書き出しは `render --fps 24 -q delivery` → ffmpeg-skill `loudness.py -I -14 --tp -1.5`。
