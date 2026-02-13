# diagrams（draw.io）運用ルール

このディレクトリでは `draw.io`（diagrams.net）の `.drawio` ソースをリポジトリで管理し、必要に応じて PNG/SVG を出力してドキュメントへ埋め込みます。

## 使い方（推奨ワークフロー）
1. `docs/diagrams/*.drawio` に `.drawio` ファイルを追加する。
2. VS Code の拡張（`hediet.vscode-drawio`）で編集するか、https://app.diagrams.net/ で編集する。
3. 画像（PNG/SVG）が必要ならローカルでエクスポートするか、Push による自動エクスポート（GitHub Actions）を利用する。

## drawio-mcp（MCP App Server）ローカル起動
drawio-mcp はリポジトリ `jgraph/drawio-mcp` の MCP App Server を利用します。

```bash
cd app
docker-compose up drawio-mcp
```

- デフォルトのエンドポイント: `http://localhost:3001/mcp`
- MCP Apps 対応ホストであれば、上記エンドポイントを接続先として使えます。
- stdio 型の MCP ツールとして使う場合は、`npx @drawio/mcp` の利用が推奨です（Docker 不要）。

## ローカルでのエクスポート（Docker）
- 事前条件: Docker が使えること
- 実行例:

```bash
mkdir -p docs/diagrams/exports
for f in docs/diagrams/*.drawio; do
  docker run --rm -v "$(pwd):/work" jgraph/drawio --export --format png --output "/work/${f%.drawio}.png" "/work/$f"
  docker run --rm -v "$(pwd):/work" jgraph/drawio --export --format svg --output "/work/${f%.drawio}.svg" "/work/$f"
done
```

## CI 自動エクスポート（概要）
- `.github/workflows/drawio-export.yml` を追加済み。
- Push / PR 時に `.drawio` ファイルを検出して PNG/SVG を生成し、コミットします。

## 命名ルール
- ファイル: `kebab-case`（例: `system-architecture.drawio`）
- 出力: 同名の `.png` / `.svg`（例: `system-architecture.png`）

## 参照・編集ツール
- VS Code: `hediet.vscode-drawio`（推奨）
- Web: https://app.diagrams.net/

---

必要なら GitHub Actions の自動出力を無効化したり、S3 保存に変更する設定も追加できます。どうしますか？