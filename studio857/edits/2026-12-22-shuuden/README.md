# 終電（台本B）の編集 v1

16.625秒、1080x1920、24fps、-13.7 LUFS。完成MP4は容量が大きいのでリポジトリには入れていない。

- 素材（Higgsfield、minimax_h3）：v1＝車内 `da19d899-7364-4f84-8524-65419af7d6c8`、v2＝ホーム `373d0ccd-8fcd-410e-bb68-e45f50d9453d`、v3＝電話 `cd69a474-5972-4995-a0b7-9c4bdf5c4303`
- `grade.sh`：`looks.sh drive`（FINISH=1、GRAIN_FINISH=8。`claude/cool-curie-q2nvy6` ブランチの studio857/looks/）を使う
- `snd.py`：動画に付いてきた音の音量調整と、電話のベルの自作
- `index.html`：HyperFramesの構成。フォントは Shippori Mincho 800（npm `@fontsource/shippori-mincho`、OFL）、GSAPは npm `gsap@3.14.2`
- 書き出し：`render --fps 24 -q delivery` → ffmpeg-skill `loudness.py -I -14 --tp -1.5`

| 出力 | 元 | 開始 | 長さ | 色合わせ（grade.sh の4番目の引数） |
|---|---|---|---|---|
| a_doors | v2 | 2.30 | 2.85 | `eq=gamma=1.15:saturation=1.08,colorbalance=rm=0.13:gm=-0.06:bm=-0.03:rs=0.03:gs=-0.02` |
| b_train | v1 | 0.20 | 7.05 | `crop=iw*0.95:ih*0.95:0:ih*0.02,hue=h=-7:s=0.72,eq=gamma=1.12` |
| c_step | v2 | 0 | 3.60 | a_doorsと同じ |
| d_phone | v3 | 0.60 | 4.50 | `crop=iw*0.94:ih*0.94,colorbalance=gm=-0.02,eq=gamma=1.1` |
