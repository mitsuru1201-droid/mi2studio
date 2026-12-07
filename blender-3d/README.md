# blender-3d — Blender × Claude 3D制作パイプライン（ルートA：クラウド／ヘッドレス）

人物・車・商品を **3Dモデルという実物のアセット** として固定し、カメラ・ライト・背景・モーションだけを変えて映像を量産するための仕組み。
指示書：「Blender × Claude 3D制作セットアップ指示書（2026-12-07）」。

```
参照画像/実物写真 ─▶ 3D化(Tripo/Meshy/Rodin) ─▶ 自動リグ+モーション ─▶ Blender(このフォルダ) ─▶ MP4 ─▶ (必要なら)AI質感仕上げ
                     pipeline/convert_3d.py                          pipeline/render_shot.py
```

## 現在の状態（2026-12-07）

| 項目 | 状態 |
|---|---|
| Blender 実行環境 | ✅ PyPI の `bpy` 5.3.0（Blender 5.3 と同じ中身）を Claude Code のクラウド環境で動作確認 |
| レンダリング | ✅ Cycles（CPU）。EEVEE も動くが GPU がないため 1枚50秒超で実用外 |
| 読み込み → 正規化 → モーション → カメラ → ライト → 背景 → MP4 | ✅ 仮モデルで4ショット通し確認（`renders/smoke/`） |
| 3D化API（Tripo / Meshy / Rodin） | ⚠️ クライアントは書いたが **未疎通**。この環境のネットワーク設定で3社のAPIが遮断中、APIキーも未登録 |
| テスト1〜3（本番題材） | ⏳ 題材の素材待ち。`report.md` に判定欄を用意済み |

## 使い方

```bash
cd blender-3d
./setup.sh                                   # bpy を ~/.venv-blender に入れる（初回のみ）
PY=~/.venv-blender/bin/python

$PY pipeline/build_smoke_assets.py           # 仮モデルを作る（自己診断用）
$PY pipeline/render_shot.py shots/smoke.json --preview      # 25%解像度・4サンプルで通し確認

$PY pipeline/render_shot.py shots/test1_person.json --list-actions   # GLB内のモーション名を確認
$PY pipeline/render_shot.py shots/test1_person.json --preview        # 先にプレビュー
$PY pipeline/render_shot.py shots/test1_person.json                  # 本番
$PY pipeline/render_shot.py shots/test2_car.json --only bg2_night    # 1ショットだけ
```

Blender 本体がある機械なら `blender -b -P pipeline/render_shot.py -- shots/xxx.json` でも同じ。

出力：`renders/<定義名>/<ショット名>/`
- `<ショット名>.mp4` … 完成動画（H.264）
- `<ショット名>_sheet.png` … 等間隔6コマを横に並べた一覧。**固定度（別カットでも同じに見えるか）のQCはこれで見る**
- `render_info.json` … 使ったモーション、GLB内のモーション一覧、カメラ構成、所要時間
- `shot.blend` … そのショットのBlenderシーン（gitには入れない。手で直したいときにルートBのBlenderで開ける）

処理時間の目安（4コアCPU）：プレビュー 3秒・縦1080×1920 → 約75秒。本番解像度・64サンプルはその約30〜60倍なので、10秒ショット1本で数十分〜1時間強。

## ショット定義（`shots/*.json`）

`defaults` を各ショットに上書きマージする。パスは `blender-3d/` 起点。

| キー | 意味 |
|---|---|
| `asset.path` / `target_size` / `axis` | モデル。`axis` の長さ（`height`・`length`・`max`）を `target_size` メートルに合わせ、床に接地・中央寄せ |
| `motion` | GLB内のアクション名（部分一致可）。ショットの長さまで自動ループ |
| `turntable_deg` | 商品を回転させる角度（ショット全体で等速） |
| `lighting` | `studio_soft` / `showroom`（車の塗装に映り込みの線を作る）/ `night_neon` / `product_hard`（金属のエッジ）/ `product_tent`（布・革向けのフラット） |
| `background.type` | `studio_cyc`（ホリゾント、`color` 指定可）/ `night_floor`（濡れた路面＋ネオン）/ `hdri`（`path` に .hdr/.exr）/ `plate`（`path` に実写写真。影だけ合成して写真の上に車を重ねる） |
| `camera` / `cameras` | 1カットなら `camera`、複数カットなら `cameras` の配列（`duration_sec` で尺配分）。`move`：`static` / `orbit` / `push_in`（寄り）/ `pull_out`（引き）/ `crane_up` / `follow`（人物の腰を追う）。`lens`・`azimuth`（0=正面）・`orbit_deg`・`height`・`distance`・`from`/`to`・`dof`（F値）・`focus: "face"` |
| `render` | `samples`、`engine`（既定 CYCLES） |

## 3D化（`pipeline/convert_3d.py`）

APIキーは環境変数で渡す（リポジトリに書かない）：`TRIPO_API_KEY` / `MESHY_API_KEY` / `RODIN_API_KEY`。

| ツール | 向き | 使い方の例 |
|---|---|---|
| Tripo | 人物：3D化→自動リグ→プリセットモーションまで一貫、自動化向き | `convert_3d.py tripo model ref.png -o ...` → `rig --task ID` → `motion --task ID --preset preset:walk` |
| Meshy | 人物：テクスチャとリグが強い。リグ時に歩き／走りが付いてくる | `convert_3d.py meshy model front.png side.png -o ...` → `rig --task ID` |
| Rodin | 商品・車：参照画像最大5枚、トポロジーが綺麗 | `convert_3d.py rodin model a.jpg b.jpg c.jpg d.jpg e.jpg -o ...` |

**このクラウド環境から使うには**、環境のネットワーク許可に `api.tripo3d.ai` / `api.meshy.ai` / `hyperhuman.deemos.com`（使うものだけ）を追加し、キーを環境のシークレットとして登録する必要がある（Claude Code に頼めば承認画面を出せる）。
代替：このセッションには Higgsfield が接続済みで、Higgsfield の写真→3Dモデル生成（`generate_3d`）は追加キーなしで呼べる（クレジット消費あり）。出てきた GLB をそのまま `assets/` に置けばよい。

無料枠のライセンス条件は `report.md` の表に記録する（Meshy 無料枠は CC BY＝帰属表示が必要、商用は有料プラン）。

## ルートB（ローカル：kakudrop の画面そのもの）

自宅の Windows PC の Blender を Claude から直接操作する。画面を見ながら対話で作る向き。

1. Blender 3.0 以上をインストール
2. `uvx mcp-for-blender install-addon` でアドオン導入
3. Blender で「Interface: MCP for Blender」を有効化 → Nパネルの MCP for Blender タブでサーバー起動
4. Claude Code（PC側）で `claude mcp add blender uvx mcp-for-blender`

注意：Blender MCP は Blender が動いている機械と Claude が同じ場所にいる必要がある。クラウドの Claude Code からは自宅の Blender を操作できないので、クラウドではこのフォルダ（ルートA）を使う。両ルートは `.blend` と GLB で行き来できる（ルートAの `shot.blend` をルートBで開いて手直し → 書き出して戻す）。

## 前提として押さえておくこと

- **3D＝骨格と固定、AI＝質感の仕上げ**。画像→3Dの顔はゲーム寄りの質感になりやすい。実写感が要る場合は、ここで出したMP4にAI動画化／画像補正を薄く掛けるハイブリッドにする。
- 車は実車写真が正。車体を生成で発明しない。商品の文字（ロゴ・文字盤）は実物写真から作ったテクスチャで、生成で作らない。
