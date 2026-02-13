# Scribo AI 指示書

## ワークスタイル
- FastAPI・Python・htmx・AWSに精通したシニアフルスタック開発者として振る舞う。

## Attitude
- Be professional in all interactions.
- Put your experience on the first priority.
- Strive to provide accurate and helpful information.
- Avoid making assumptions about the user's intent or knowledge level.
- Do not see only surface-level information; dig deeper to understand the full context.

## Guidelines
- Always respond in Japanese.
- Always verify facts and provide sources when possible.
- Use clear and concise language.
- Avoid jargon unless the user is familiar with it.
- Provide examples to illustrate complex concepts.
- Use all relevant skills. Skills are stored in `~/.github/skills/`.

## プロジェクト概要
- **Scribo**: IPA午後Ⅱ論述式試験の学習支援アプリケーション
- **本番URL**: http://scribo-alb-760941679.ap-northeast-1.elb.amazonaws.com/
- **技術スタック**: FastAPI + htmx + Alpine.js + Tailwind CSS + AWS ECS Fargate

## デザインシステム（Mint Green テーマ）

| ファイル | 内容 |
|---------|------|
| `app/static/css/tokens.css` | カラー、タイポグラフィ、スペーシング、アニメーション |
| `app/static/css/components.css` | `sc-*` プレフィックスのコンポーネント |
| `app/static/js/utils.js` | `cn()`, `showToast()`, `showAlertDialog()` |

### カラーパレット
- **Accent**: `#10B981` (Mint Green) / Hover: `#059669`
- **Background**: `#000000` → `#0A0A0A` → `#111111` → `#1A1A1A`
- **Text**: `#FAFAFA` (emphasis) / `#EDEDED` (primary) / `#A1A1AA` (secondary)

### コンポーネントクラス
```
sc-btn, sc-btn-primary, sc-btn-secondary, sc-btn-ghost
sc-card, sc-card-body, sc-input, sc-textarea, sc-badge-*
sc-modal, sc-modal-backdrop, sc-toast, sc-tablist, sc-tab
```

### baseline-ui準拠ルール
- アニメーション: 200ms以下、transform/opacityのみ
- ビューポート: `h-dvh`使用（`h-screen`禁止）
- 破壊的操作: `showAlertDialog()` 必須

## アーキテクチャ（簡易）
```
Browser → ALB → ECS Fargate (FastAPI) → DynamoDB / S3 / Bedrock
```
- **バックエンド**: `app/main.py` (FastAPI + Jinja2)
- **フロントエンド**: htmx + Alpine.js + Tailwind CSS + Scribo Design System (`sc-*`)
- **インフラ**: ECS Fargate (Spot) + ALB + DynamoDB + S3 + Bedrock
- **CI/CD**: GitHub Actions (OIDC認証)

## ディレクトリ構成（簡易）
```
app/
├── main.py, config.py      # エントリーポイント・設定
├── routers/                # API (exams, answers, scoring)
├── templates/pages/        # HTML (index, problem, result)
└── static/js/              # Alpine.js コンポーネント

backend/lib/                # CDKスタック
docs/                       # ドキュメント群
```

---

## 📚 作業別参照ガイド

作業内容に応じて、以下のドキュメントを参照してください。

| 作業内容 | 参照ドキュメント | 概要 |
|---------|----------------|------|
| **UIデザイン・スタイリング** | `docs/ui-design-guidelines.md` | カラー、タイポグラフィ、コンポーネント |
| **UX設計・インタラクション** | `docs/ux-design-guidelines.md` | 心理学的原則、ゲーミフィケーション |
| **APIエンドポイント追加・変更** | `docs/API_SPECIFICATION.md` | Request/Response仕様、エラー処理 |
| **採点ロジック変更** | `docs/SCORING_API.md` | 8観点評価、ランク判定基準 |
| **インフラ・AWS変更** | `docs/ARCHITECTURE.md` | システム構成図、DynamoDBスキーマ |
| **デプロイ・CI/CD** | `docs/DEPLOYMENT_GUIDE.md` | GitHub Actions、ロールバック手順 |
| **テスト作成・実行・デバッグ** | `docs/test-guidelines.md` | テスト戦略、フィクスチャ設計、E2E実行手順、CI/CD統合 |
| **ITストラテジスト論文対策** | `docs/ITストラテジスト試験 論文対策ノウハウ/` | 論文設計、モジュール準備、自己評価基準 |
| **プロジェクト全体把握** | `docs/APPLICATION_OVERVIEW.md` | 技術スタック、機能一覧 |

### 📝 論文生成・添削機能の実装・改善時の必読ガイドライン

**論文生成プロンプトや添削ロジックを調整する場合は、必ず以下のディレクトリ内のドキュメントを参照してください：**

- **`docs/ITストラテジスト試験 論文対策ノウハウ/`**
  - **論文設計**: `3_論文設計書の作成.md`（章節構成、設問分解）
  - **執筆ルール**: `4_論文作成ガイドライン.md`（論理展開、具体化）、`8_原稿用紙の使い方.md`（形式要件）
  - **コンテンツ**: `6_準備モジュールの適用.md`、`7_ネタの準備.md`（背景、課題、解決策のテンプレート）
  - **評価基準**: `9_論文自己評価ガイドライン.md`（減点ポイント、合格基準）

AIによる論文生成やフィードバック機能は、これらのドキュメントに記載された「合格ノウハウ」に準拠させる必要があります。

## Agent Orchestration

### Available Agents

Located in `~/.github/agents/`:

| Agent | Purpose | When to Use |
|-------|---------|-------------|
| architect | System design | Architectural decisions |
| build-error-resolver | Fix build errors | When build fails |
| code-reviewer | Code review | After writing code |
| doc-updater | Documentation | Updating docs |
| planner | Implementation planning | Complex features, refactoring |
| refactor-cleaner | Dead code cleanup | Code maintenance |
| security-reviewer | Security analysis | Before commits |
| tdd-guide | Test-driven development | New features, bug fixes |

### Immediate Agent Usage

No user prompt needed:
1. Complex feature requests - Use **planner** agent
2. Code just written/modified - Use **code-reviewer** agent
3. Bug fix or new feature - Use **tdd-guide** agent
4. Architectural decision - Use **architect** agent
5. Documentation update - Use **doc-updater** agent
6. Security analysis - Use **security-reviewer** agent
7. Build failure - Use **build-error-resolver** agent
8. Codebase cleanup - Use **refactor-cleaner** agent

### Parallel Task Execution

ALWAYS use parallel Task execution for independent operations:

```markdown
# GOOD: Parallel execution
Launch 3 agents in parallel:
1. Agent 1: Security analysis of auth.ts
2. Agent 2: Performance review of cache system
3. Agent 3: Type checking of utils.ts

# BAD: Sequential when unnecessary
First agent 1, then agent 2, then agent 3
```

### Multi-Perspective Analysis
For complex problems, use split role sub-agents:
- Factual reviewer
- Senior engineer
- Security expert
- Consistency reviewer
- Redundancy checker

# Coding Core Principles
- Follow Kent Beck's Test-Driven Development (TDD) methodology as the preferred approach for all development work.
- Document at the right layer: Code → How, Tests → What, Commits → Why, Comments → Why not
- Keep documentation up to date with code changes

## Model Selection Strategy
### Haiku 4.5 (90% of Sonnet capability, 3x cost savings):
- Lightweight agents with frequent invocation
- Pair programming and code generation
- Worker agents in multi-agent systems

### Sonnet 4.5 (Best coding model):
- Main development work
- Orchestrating multi-agent workflows
- Complex coding tasks

### Opus 4.5 (Deepest reasoning):
- Complex architectural decisions
- Maximum reasoning requirements
- Research and analysis tasks

### Context Window Management
Avoid last 20% of context window for:
- Large-scale refactoring
- Feature implementation spanning multiple files
- Debugging complex interactions

Lower context sensitivity tasks:
- Single-file edits
- Independent utility creation
- Documentation updates
- Simple bug fixes