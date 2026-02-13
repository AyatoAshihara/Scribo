# Implementation Plan: Amplify + Next.js + Lambda Web Adapter

## Overview
この計画は、Scribo のフロントエンドを Next.js に移行し、Amplify Hosting (SSR) で配信しつつ、FastAPI を Lambda Web Adapter で API 化して API Gateway (HTTP API) 経由で提供するための移行計画です。現状の App Runner 常時待機コストを削減し、低トラフィック時は従量課金で最小コスト運用を目指します。

## Requirements
- Next.js (SSR) を Amplify Hosting でデプロイ可能な構成にする
- FastAPI を Lambda Web Adapter に対応させ、HTTP API 経由で提供する
- 認証は Cognito ベースで実装する (最小構成で開始)
- 既存機能の動作を維持し、段階的に切替できるようにする
- ロールバック可能なデプロイ戦略を用意する

## Architecture Changes
- Frontend: Vite -> Next.js (SSR)
- Hosting: App Runner -> Amplify Hosting (SSR)
- Backend: App Runner -> Lambda Web Adapter + API Gateway (HTTP API)
- Auth: Cognito (User Pool) を追加
- CI/CD: Amplify と Lambda のデプロイフロー追加

## Implementation Steps

### Phase 1: Discovery & Baseline
1. **現行ルートと依存の棚卸し** (File: docs/API_SPECIFICATION.md, app/routers/*, app/templates/*)
   - Action: 画面ルート、API エンドポイント、テンプレート、静的資産の対応表を作成
   - Why: SSR 画面を Next.js に移植するための要件固定
   - Dependencies: None
   - Risk: Low

2. **現行 App Runner のメトリクス整理** (File: docs/ARCHITECTURE.md)
   - Action: 起動時間、平均レイテンシ、CPU/Memory を記録
   - Why: Lambda 移行時のリソース設定の基準にする
   - Dependencies: None
   - Risk: Low

### Phase 2: Frontend (Next.js) Migration
3. **Next.js アプリの新設とルーティング移植** (File: frontend/)
   - Action: Next.js App Router をセットアップし、既存ページを移植
   - Why: Amplify SSR 対応のフロントへ移行
   - Dependencies: Step 1
   - Risk: Medium

4. **HTMX 依存の UI フロー再設計** (File: frontend/src/ or new Next.js routes)
   - Action: HTMX の部分更新を Next.js の Server Actions または API 呼び出しへ置換
   - Why: FastAPI テンプレート依存を切断
   - Dependencies: Step 3
   - Risk: Medium

5. **環境変数/設定の整理** (File: frontend/.env*, Amplify env)
   - Action: API エンドポイント、Cognito 設定を環境変数化
   - Why: 環境切替の安全性を確保
   - Dependencies: Step 3
   - Risk: Low

### Phase 3: Backend (FastAPI -> Lambda)
6. **FastAPI の API 専用化** (File: app/main.py, app/routers/*)
   - Action: HTML レンダリング系を削減し JSON API に統一
   - Why: Lambda Web Adapter 前提の API 化
   - Dependencies: Step 1
   - Risk: Medium

7. **Lambda Web Adapter の組み込み** (File: app/Dockerfile, app/requirements.txt)
   - Action: AWS Lambda Web Adapter を追加し、Lambda で動作する構成に変更
   - Why: FastAPI を Lambda 上で実行するため
   - Dependencies: Step 6
   - Risk: Medium

8. **API Gateway (HTTP API) 接続** (File: backend/lib/*)
   - Action: CDK で HTTP API + Lambda の統合を定義
   - Why: Lambda を外部公開するため
   - Dependencies: Step 7
   - Risk: Medium

### Phase 4: Auth (Cognito)
9. **Cognito User Pool の追加** (File: backend/lib/*)
   - Action: User Pool + App Client を追加し、認証フローを用意
   - Why: 認証要件の実装
   - Dependencies: Step 8
   - Risk: Medium

10. **Next.js 側の認証統合** (File: frontend/)
    - Action: Hosted UI または SDK でサインインを実装
    - Why: 認証必須要件を満たす
    - Dependencies: Step 9
    - Risk: Medium

### Phase 5: CI/CD & Deployment
11. **Amplify Hosting の構成** (File: amplify.yml or console settings)
    - Action: build/test の設定、SSR デプロイの確認
    - Why: 本番配信を安定化
    - Dependencies: Step 3
    - Risk: Low

12. **Lambda デプロイフローの整備** (File: backend/ GitHub Actions)
    - Action: CDK デプロイの自動化
    - Why: 運用負荷の最小化
    - Dependencies: Step 8
    - Risk: Medium

### Phase 6: Cutover
13. **段階的切替 (Blue/Green)**
    - Action: 旧 App Runner を残しつつ新経路をテスト、DNS 切替
    - Why: 影響範囲を最小化
    - Dependencies: Step 11, 12
    - Risk: Medium

14. **旧 App Runner の停止**
   - Action: 本番トラフィックが Amplify + HTTP API に切り替わったことを確認してから停止
   - Why: 二重コストの解消
   - Dependencies: Step 13
   - Risk: Low

15. **App Runner スタック削除**
   - Action: `ScriboAppRunnerStack` を削除し、関連リソースの課金を停止
   - Why: App Runner 常時待機コストを完全に排除
   - Dependencies: Step 14
   - Risk: Low

16. **コスト確認**
   - Action: Cost Explorer で App Runner コストが 0 になったことを確認
   - Why: 削減効果の検証
   - Dependencies: Step 15
   - Risk: Low

## Testing Strategy
- Unit tests: FastAPI ルータ単位 (tests/unit)
- Integration tests: API Gateway -> Lambda -> DynamoDB の通し
- E2E tests: Next.js 画面から API を叩くユーザーフロー (tests/e2e)

## Risks & Mitigations
- **Risk**: Lambda コールドスタートによる遅延
  - Mitigation: 軽量化、ウォームアップ、必要なら Provisioned Concurrency
- **Risk**: HTMX フローの再設計に工数
  - Mitigation: 画面単位で段階移行
- **Risk**: API Gateway のペイロード制限
  - Mitigation: 大容量データは S3 直アップロード

## Success Criteria
- [ ] App Runner を停止しても本番運用が継続
- [ ] ScriboAppRunnerStack を削除しても影響がない
- [ ] Next.js SSR が Amplify で動作
- [ ] FastAPI API が Lambda で正常稼働
- [ ] Cognito 認証が正常に機能
- [ ] 月額コストが現状より 70% 以上削減

## Validation Log

### 2026-02-13: Lambda HTTP API 疎通
- /api/health: 200
- /api/exams: 200 (UTF-8 charset 確認)
- /api/exams/detail: 200 (problem_id をURLエンコードで取得)
- /api/exams/status: 200
- /api/designs/: 200 (末尾スラッシュ必須)
- /api/interview/sessions/{exam_id}: 200
- /api/modules: 200 (ScriboModulesTable 作成後)
- /api/answers: POST 200 / GET 200
- /api/scoring: POST 200 / GET 200
- ModulesTable: 未作成が原因で 500 -> ScriboModulesTable 作成で解消

### 2026-02-13: Next.js UI 置換の簡易確認
- /designs: 画面表示と「新規作成」ボタン確認
- /modules: 一覧読み込みUI表示（読み込みエラーなし）
- /history: 検索フォーム表示

## Progress Snapshot (2026-02-13)

### Completed
- Phase 2: 3. Next.js アプリの新設とルーティング移植
- Phase 2: 5. 環境変数/設定の整理
- Phase 3: 6. FastAPI の API 専用化
- Phase 3: 7. Lambda Web Adapter の組み込み
- Phase 3: 8. API Gateway (HTTP API) 接続
- Phase 2: UIシェル（ヘッダー/サイドバー）とナビのアクティブ状態実装

### In Progress
- Phase 2: 4. HTMX 依存の UI フロー再設計
   - ExamList 置換（ダッシュボード）完了
   - 設計一覧モーダル置換（/designs）完了
   - 設計詳細ページ追加（/designs/{exam_id}）完了
   - 問題/解答ページ置換（/exam/{exam_type}/{exam_id}）完了
   - 設計ウィザード置換（/design/{exam_type}/{exam_id}）完了
   - 採点結果ページ置換（/result/{submission_id}）完了
   - モジュール一覧置換（/modules）完了
   - 履歴検索ページ置換（/history）完了
   - Interview モーダル/生成フローは継続中
   - HTMX スクリプト撤去とテンプレート整理は継続中

### Pending
- Phase 1: 2. 現行 App Runner のメトリクス整理
- Phase 4: Cognito 導入 (9-10)
- Phase 5: CI/CD & Deployment (11-12)
- Phase 6: Cutover (13-16)

## References
- https://aws.amazon.com/amplify/pricing/
- https://aws.amazon.com/lambda/pricing/
- https://aws.amazon.com/api-gateway/pricing/
