---
name: waviboy
description: HP・LP・動画・画像などビジュアル制作の前に、waviboy/waviboy.md のテイスト基準を読み込んで適用する。HP、LP、キービジュアル、動画・画像生成プロンプト、サムネイル、カルーセルを作る・指定するときに使う。
---

# waviboy

ビジュアル制作（HP、LP、動画、画像生成プロンプト、サムネイル、カルーセル）を行う前に、必ずリポジトリ直下の `waviboy/waviboy.md` を読み、そのルール（ルック、カラー、タイポグラフィ、素材、フレーミング、Never do）に従って制作すること。

- **使わない場面**：お店・在庫・商品の紹介リールなど、情報を伝える派手めな動画。そこでは video-shotcraft を主役にし、このファイルからは禁止事項（Never do）だけを守る。昼の素材を暗く沈めて Waviboy に寄せることもしない（2026-12-07 の Jeep リールで不採用）。使い分けは `MENU.md` の「使い分け」。
- 生成プロンプトには waviboy.md のルールを1文ずつ反映すること。
- リファレンス画像が必要な場合は `waviboy/references/` を参照すること。
- `waviboy/anti/` の画像は禁止事例として扱い、良いリファレンスと混同しないこと。
- リファレンスからルールを作り直すときは `waviboy/prompts.md` の4プロンプトを順に使い、結果で `waviboy/waviboy.md` を更新する。収集先は `waviboy/sources.md`。

※ PC側のグローバル版（`~/.claude/skills/waviboy/`）では、パスを `~/waviboy/` に読み替える。
