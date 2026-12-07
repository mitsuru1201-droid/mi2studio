# assets/

| フォルダ | 置くもの | 使うショット定義 |
|---|---|---|
| `person/` | 参照画像（`ref_front.png` など）と、自動リグ済みGLB `character_rigged.glb`（walk / dance のモーション入り） | `shots/test1_person.json` |
| `car/` | 実車写真（`photo_*.jpg`）、3Dモデル `car.glb`、実写背景にする場合のロケ写真 `plate_*.jpg` | `shots/test2_car.json` |
| `product/` | 実物の複数アングル写真、3Dモデル `watch.glb`（服なら `garment.glb` にして json を書き換え） | `shots/test3_product.json` |
| `_smoke/` | パイプライン自己診断用の仮モデル（`pipeline/build_smoke_assets.py` が生成）。テスト題材ではない | `shots/smoke.json` |

- 形式：GLB 推奨（glTF / FBX / OBJ / .blend も読める）。
- **Draco 圧縮のGLBは読めない**（PyPI版 bpy に Draco ライブラリが入っていない）。3D化ツール側で圧縮オフにして書き出す。
- モーション名の確認：`python pipeline/render_shot.py shots/test1_person.json --list-actions`
- `convert_log.jsonl`：`pipeline/convert_3d.py` が、どの生成タスクからどのファイルができたかを記録する。report.md の根拠に使う。
- 大きいファイル（目安 50MB 超）は GitHub に上げず、置き場所だけここに書く。
