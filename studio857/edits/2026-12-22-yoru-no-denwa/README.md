# 夜の電話（台本A）の編集 v1

15.875秒、1080x1920、24fps、-14.5 LUFS。`grade.sh` と `snd.py`（ベル）は `../2026-12-22-shuuden/` のものを使う。
書き出しは `render --fps 24 -q delivery` → ffmpeg-skill `loudness.py -I -14 --tp -1.5`。

| 出力 | 元（Higgsfield、minimax_h3） | 開始 | 長さ | 色合わせ |
|---|---|---|---|---|
| alley | v1 `b1396d2d-eaf4-409c-a15c-2a512895683a` | 0.2 | 6.2 | `crop=iw*0.94:ih*0.94,eq=gamma=1.3` |
| phone | v2 `8a5a805e-c617-4aa7-9eff-55d894bfcc8d` | 0.1 | 5.0 | `crop=iw*0.94:ih*0.94,eq=gamma=1.15` |
| back | v3 `6f065d02-f3e9-41e7-b3a3-0be7b5e7798f` | 0.1 | 5.0 | `crop=iw*0.94:ih*0.94,hue=h=5:s=0.78,eq=gamma=1.1` |
