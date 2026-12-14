# code-to-video-cpp（cpp-3d-styles）

C++で3Dシーンを書いてレンダリングし、MP4にするスキル。630の見た目（スタイル）ごとに、6秒の見本・レシピ・C++のソースがある。

## 出どころ
- リポジトリ: https://github.com/petergpt/cpp-3d-styles
- 入れた部分: `skills/code-to-video-cpp/` のみ（films、viewer、docs、tools、Parkourの比較用素材は入れていない）
- コミット: 839fc738a85513fc7bd14fb36076029e3d6ac89f（2026-12-12）
- ライセンス: MIT（`LICENSE` はリポジトリ直下から写した。著作権表示を消さない）。Appleの映像と音は対象外で、このフォルダには入っていない
- 入れた日: 2026-12-14（Notion Run「cpp-3d-styles導入（petergpt）」）
- 中身は書き換えていない。足したのはこの `VENDOR.md` と `LICENSE` だけ

## 必要なもの
- Python 3.9以上（標準ライブラリのみ）、clang++（C++20）、ffmpeg と ffprobe（libx264）
- 外への通信・APIキー・課金なし（2026-12-14にスクリプトと全 `build.sh` を確認）

## 動作確認（2026-12-14、クラウド環境）
- `python3 scripts/styles.py show 503` と `find "rain soaked neon reflections"` が手元だけで動いた
- `extract 503 <作業フォルダ>` → `./run.sh --preview 76` で、コンパイルから1フレーム描くまで約10秒

## このリポジトリでの決まり
- `extract` の書き出し先は、作業フォルダ（スクラッチパッドなど）にする。このフォルダの中にビルド結果やMP4を作らない
- 最終検品は、スキルの指定どおりならGPT-6.3-Astra＋Video Toolプラグインで行う。この環境では使えないので、qc-skill と ffmpeg-skill の `look.py` で検品し、「スキル指定の検品は未実施」と報告に書く
- 文字（テロップ・字幕）は扱わない。必要なら書き出したMP4を subtitle-skill／ffmpeg-skill に回す

## 更新するとき
元のリポジトリの `skills/code-to-video-cpp/` を丸ごと入れ直し、上のコミットを書き換える。
