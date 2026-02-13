# Implementation Plan: 添削UI (AI SDK UI + FastAPI)

## Overview
Next.js 側に「添削」画面を新設し、Vercel AI SDK UI のストリーミング対応 UI でフィードバックを表示する。FastAPI は AI 応答を生成し、AI SDK UI のストリームプロトコルに沿った形式で返すか、Next.js がプロキシして UI へ配信する。

## Requirements
- 添削画面で入力 -> ストリーミング出力ができる
- 8観点評価を構造化表示できる (スコア/コメント)
- 既存デザインガイドライン/ミントグリーンテーマに整合
- FastAPI を AI 実行主体として維持

## Architecture Changes
- Next.js に「添削」ルート追加
- AI SDK UI の導入 (UI hook + stream protocol)
- FastAPI にストリーム応答エンドポイント追加 (or Next.js でプロキシ)

## Implementation Steps

### Phase 1: UI/Route Skeleton
1. **添削ページの新設** (File: frontend-next/app/scoring/page.tsx)
   - Action: 添削フォーム (本文入力、設問選択) と出力エリアを配置
   - Why: 画面骨格を確定し、UI/UX設計を固定
   - Dependencies: None
   - Risk: Low

2. **入力状態と送信フローの定義** (File: frontend-next/app/scoring/components/ScoringForm.tsx)
   - Action: 入力バリデーション、送信ボタン、文字数カウント
   - Why: UXガイドラインの「入力保護」「即時フィードバック」を担保
   - Dependencies: Step 1
   - Risk: Low

### Phase 2: AI SDK UI Integration
3. **AI SDK UI の導入** (File: frontend-next/package.json)
   - Action: AI SDK UI 公式ドキュメントに沿って依存追加
   - Why: UI hook とストリーミング表示を利用
   - Dependencies: Step 1
   - Risk: Low

4. **AI SDK UI のストリーム接続** (File: frontend-next/app/scoring/hooks/useScoringStream.ts)
   - Action: 添削リクエスト送信とストリーミング受信を実装
   - Why: ストリームプロトコルで UI を更新するため
   - Dependencies: Step 3
   - Risk: Medium

### Phase 3: FastAPI Integration
5. **FastAPI にストリーム対応エンドポイント追加** (File: app/routers/scoring.py)
   - Action: 添削リクエストを受け、AI SDK UI の stream protocol 形式で返す
   - Why: Next.js UI が直接ストリームを消費できるようにする
   - Dependencies: Step 4
   - Risk: High

6. **(代替案) Next.js プロキシ経由** (File: frontend-next/app/api/scoring/route.ts)
   - Action: Next.js 側で FastAPI を呼び出し、AI SDK UI の形式に変換
   - Why: FastAPI の実装負荷を下げたい場合の選択肢
   - Dependencies: Step 4
   - Risk: Medium

### Phase 4: Scoring Result UI
7. **8観点の結果表示 UI** (File: frontend-next/app/scoring/components/ScoringResult.tsx)
   - Action: スコア、観点別コメント、改善提案を段階表示
   - Why: UX「労働の錯覚」「段階的開示」を実現
   - Dependencies: Step 4
   - Risk: Medium

8. **デザインシステム統合** (File: frontend-next/app/globals.css)
   - Action: Mint Green トークンと sc-* を Next.js へ適用
   - Why: 既存デザインとの一貫性確保
   - Dependencies: Step 1
   - Risk: Low

## Testing Strategy
- Unit tests: 入力バリデーション、ストリームパーサ
- Integration tests: FastAPI -> ストリーム -> UI 描画
- E2E tests: 入力 -> 添削 -> スコア表示の一連フロー

## Risks & Mitigations
- **Risk**: FastAPI 側で AI SDK UI のストリーム仕様を満たせない
  - Mitigation: Next.js 側のプロキシ変換に切替
- **Risk**: ストリーム中断で UI が不整合
  - Mitigation: リカバリ表示と再試行ボタンを用意

## Success Criteria
- [ ] 添削結果がストリーミングで表示される
- [ ] 8観点の評価が UI で読める
- [ ] 既存デザインと視覚整合が取れる
- [ ] エラー時のリカバリが可能

## References
- https://ai-sdk.dev/docs/ai-sdk-ui
- https://ai-sdk.dev/docs/getting-started
