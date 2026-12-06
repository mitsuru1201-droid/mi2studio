---
name: waviboy
description: HP・LP・動画・画像などビジュアル制作の前に、taste/taste.md のテイスト基準を読み込んで適用する。HP、LP、キービジュアル、動画・画像生成プロンプト、サムネイル、カルーセルを作る・指定するときに使う。
---

# waviboy

ビジュアル制作（HP、LP、動画、画像生成プロンプト、サムネイル、カルーセル）を行う前に、必ずリポジトリ直下の `taste/taste.md` を読み、そのルール（ルック、カラー、タイポグラフィ、素材、フレーミング、Never do）に従って制作すること。

- 生成プロンプトには taste.md のルールを1文ずつ反映すること。
- リファレンス画像が必要な場合は `taste/references/` を参照すること。
- `taste/anti/` の画像は禁止事例として扱い、良いリファレンスと混同しないこと。
- リファレンスからルールを作り直すときは `taste/prompts.md` の4プロンプトを順に使い、結果で `taste/taste.md` を更新する。収集先は `taste/sources.md`。

※ PC側のグローバル版（`~/.claude/skills/waviboy/`）では、パスを `~/taste/` に読み替える。
