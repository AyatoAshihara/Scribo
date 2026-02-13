# Scribo UIデザインガイドライン v3.0 (Material Design 3)

本ドキュメントは、Googleの **Material Design 3 (Material You)** をベースとしたScriboのデザインシステムを定義する。
「合格のための戦略的ツール」として、信頼感、機能性、そしてユーザーの集中力を高めるデザインを目指す。

## デザイン原則

### 1. Material You (Personalized & Adaptive)
- ユーザーの操作に呼応するインタラクション（Ripple Effect, State Layers）。
- 視認性が高く、アクセシブルなカラーパレット。
- デバイスサイズに適応するレスポンシブレイアウト。

### 2. Elevation & Depth (階層構造)
- 影（Shadow）と表面色（Surface Tones）を用いて情報の階層を表現する。
- 重要なアクション（FAB等）は高いエレベーションで強調する。

### 3. Focus & Clarity (集中と明瞭さ)
- 執筆・思考の妨げにならないミニマルなレイアウト。
- 重要な情報（エラー、合格判定）は明確な色とアイコンで伝える。

### 4. Object-Oriented (オブジェクト指向)
- タスクベースではなく、学習対象（論文、問題、モジュール）を起点としたUI構成を原則とする。
- 「名詞 → 動詞」の順序で操作させる（例：問題を選んでから「回答する」）。

### 5. Mode-less & Reversible (モードレスと可逆性)
- ユーザーの作業フローを固定せず、いつでも行き来可能にする。
- 確認ダイアログよりUndo（取り消し）を提供する。

---

## インタラクション・ガイドライン (SHIG準拠)

Scriboは「Sociomedia Human Interface Guidelines」を参照し、以下のルールに基づいた実装を行う。

### 1. 基本原則 (Fundamental Principles)
- **シンプルにする**: 機能や情報を厳選し、要素を極力減らす。
- **メンタルモデル**: ユーザーが想像する利用モデルに合った構成と動きにする。
- **ユーザーの主導権**: システムがユーザーをコントロールするのではなく、ユーザーがシステムをコントロールできるようにする。
- **モードレス**: 状況によって操作の意味が変わる「モード」を極力なくす。
- **ユーザーの言葉を使う**: システム用語ではなく、学習者が普段使う言葉（「論文」「設問」「添削」など）を用いる。
- **ユーザーの記憶に頼らない**: 必要な情報は必要なその場で参照できるようにする（例：問題文を見ながら回答できる画面構成）。
- **メジャーなタスクに最適化する**: 80%のユーザーが行う主要なタスク（論文作成、添削確認）を最優先に設計する。
- **即座の喜びを与える**: 使い始めてすぐに成功体験（例：最初のフィードバックが得られる等）を提供する。

### 2. インタラクション・操作 (Interaction & Operation)
- **オブジェクト指向UI (OOUI)**:
  - **名詞 → 動詞**: 「対象（論文）を選んでからアクション（添削）」という順序を守る。
  - **オブジェクトベース**: 「機能」ではなく「モノ（論文、設問、回答）」を起点にUIを構成する。
- **直接操作**: 画面上のオブジェクトに直接触れて操作している感覚を与える（htmxによる部分更新で実現）。
- **自動化**: ユーザーがとれる操作がひとつしかないなら、ユーザーに操作させずシステムが代行する。
- **ツールの配置**: ペンは紙の近くに置く。ツール類は処理対象の近くに配置する（例：編集エリアのすぐそばに保存ボタン）。
- **黙って実行する**: いちいち確認ダイアログを出さず、結果を画面の変化でフィードバックする（破壊的操作を除く）。
- **エスケープハッチ**: 迷子になった時にいつでも戻れる「避難口」（ホームボタンやキャンセル機能）を用意する。
- **UIをロックしない**: 処理中もUIがフリーズしないように非同期処理を活用する。
- **ホットスポット**: ボタンやリンクのクリック可能領域を表示よりも広く確保し、押しやすくする。

### 3. 入力・フォーム (Input & Forms)
- **入力データの保護**: ユーザーが入力したものはユーザーのもの。入力内容は自動保存し、決して失われないようにする。
- **よいデフォルト**: 妥当性の高いデフォルト値をあらかじめ入力しておく。
- **制限コントロール**: 自由入力ではなく、セレクトボックスやラジオボタンで有効な値のみ入力させる。
- **具体的動詞**: デフォルトボタンには「OK」ではなく「保存」「送信」「添削開始」など具体的な動詞にする。
- **厳密さを求めない**: 全角・半角の揺れなどはシステム側で吸収・補正する。
- **入力サジェスチョン**: 過去の入力や候補を提示し、入力を支援する。
- **建設的なエラー**: 「エラーです」だけでなく、どうすれば解決できるかを具体的に示す。
- **肯定的な選択肢**: チェックボックス等のラベルは「〜しない」という否定形を避け、「〜する」という肯定形にする。

### 4. フィードバック・表示 (Feedback & Presentation)
- **0.1秒の即応性**: ユーザーの操作に対して0.1秒以内に反応を返す（ローディング表示含む）。
- **シグニファイア**: 押せるものは押せそうに、入力できる場所は入力できそうに見せる。
- **状態の体現**: オブジェクトは自身の状態（編集中、完了、エラー等）をアイコンやスタイルでリアルタイムに示す。
- **情報 > データ**: 単なる数値（文字数）だけでなく、意味（あと何文字書けるか、合格ラインか）を伝える。
- **前提条件の提示**: 必要な情報や条件は、操作の最後ではなく最初に提示する。
- **データのバインド**: 複数の場所で同じデータを表示する場合、常に同期させる（Alpine.jsのリアクティブ性が有効）。
- **アニメーション**: 画面の変化を唐突に切り替えず、トランジションで連続性を持たせる。
- **近接フィードバック**: 操作の近くでフィードバックする（保存ボタンを押したら、そのボタンの近くで「保存しました」と表示）。

### 5. ナビゲーション (Navigation)
- **名詞のナビゲーション**: 「論文を書く」ではなく「論文一覧」のように名詞で表現する。
- **ウェイファインディング**: パンくずリストや現在地表示で、ユーザーが迷子にならないようにする。
- **プログレッシブ・ディスクロージャ**: 初心者には基本機能だけ見せ、必要に応じて高度な機能を開示する。
- **一貫した位置**: メニュー項目の位置を変化させず、空間的な記憶を助ける。
- **方向性**: 左が戻るで右が進むといった、画面遷移の方向性に一貫性を持たせる。

---

## カラーシステム (Material 3 Baseline)

Material 3のカラーロールに基づき定義する。

### Key Colors

| Role | Token | Light Mode | Dark Mode | 用途 |
|------|-------|------------|-----------|------|
| **Primary** | `primary` | `#6750A4` (Purple) | `#D0BCFF` | 主要アクション、FAB、アクティブ状態 |
| **On Primary** | `on-primary` | `#FFFFFF` | `#381E72` | Primary上のテキスト・アイコン |
| **Primary Container** | `primary-container` | `#EADDFF` | `#4F378B` | 選択状態、強調エリア背景 |
| **Secondary** | `secondary` | `#625B71` | `#CCC2DC` | 補助的アクション、チップ |
| **Tertiary** | `tertiary` | `#7D5260` | `#EFB8C8` | アクセント、グラフ、強調 |
| **Error** | `error` | `#B3261E` | `#F2B8B5` | エラー、警告、減点箇所 |

### Surface & Background

| Role | Token | Light Mode | Dark Mode | 用途 |
|------|-------|------------|-----------|------|
| **Surface** | `base-100` | `#FEF7FF` | `#141218` | カード、シートの背景 |
| **Surface Variant** | `base-200` | `#E7E0EC` | `#49454F` | 入力フィールド、区切り線 |
| **Background** | `base-300` | `#FDF8FD` | `#141218` | アプリ全体の背景 |
| **Outline** | `neutral` | `#79747E` | `#938F99` | ボーダー、非活性要素 |

### DaisyUI テーマ設定 (Material 3風)

```javascript
// tailwind.config.js
module.exports = {
  daisyui: {
    themes: [
      {
        scribo: {
          "primary": "#6750A4",          // M3 Purple 40
          "primary-content": "#FFFFFF",
          "secondary": "#625B71",        // M3 Purple Grey 40
          "accent": "#7D5260",           // M3 Pink 40
          "neutral": "#79747E",          // Outline color
          "base-100": "#FEF7FF",         // Surface
          "base-200": "#E7E0EC",         // Surface Variant
          "base-300": "#FDF8FD",         // Background
          "info": "#21005D",             // Primary Dark
          "success": "#10b981",
          "warning": "#f59e0b",
          "error": "#B3261E",            // M3 Error 40
          
          "--rounded-box": "1rem",       // M3 uses larger border radius
          "--rounded-btn": "100px",      // Pill shape buttons
          "--rounded-badge": "1.9rem",
          "--animation-btn": "0.25s",
          "--btn-focus-scale": "0.95",
          "--border-btn": "1px",
          "--tab-border": "1px",
          "--tab-radius": "0.5rem",
        },
      }
    ],
  },
}
```

---

## タイポグラフィ (Roboto / Noto Sans JP)

Material DesignのType Scaleに準拠。

| Scale | Size | Weight | Line Height | 用途 |
|-------|------|--------|-------------|------|
| **Display Large** | 57px | Regular | 64px | LPヒーロー、巨大な数字 |
| **Headline Large** | 32px | Regular | 40px | ページタイトル |
| **Title Medium** | 16px | Medium | 24px | カードタイトル、サブセクション |
| **Body Large** | 16px | Regular | 24px | 本文、論文エディタ |
| **Label Large** | 14px | Medium | 20px | ボタンテキスト |

---

## コンポーネントガイドライン

### 1. カード (Cards)
- **Elevated Card**: 影付き。ドラッグ可能な要素や、背景から浮き上がらせたいコンテンツに使用。
  - `class="card bg-base-100 shadow-md rounded-2xl"`
- **Outlined Card**: 枠線付き。情報のグルーピングに使用。
  - `class="card border border-neutral/20 rounded-2xl"`
- **Filled Card**: 色付き背景。強調したい状態や選択状態に使用。
  - `class="card bg-primary-container/30 rounded-2xl"`

### 2. ボタン (Buttons)
- **ラベルの具体性**: 「OK」「送信」は禁止。「保存する」「採点する」等の具体的動詞を使用する。
- **Filled Button (Primary)**: 主要アクション（「採点する」「保存」）。
  - `class="btn btn-primary rounded-full"`
- **Outlined Button**: 補助アクション（「キャンセル」「戻る」）。
  - `class="btn btn-outline border-neutral/50 text-primary rounded-full"`
- **Text Button**: 控えめなアクション（「詳細を見る」）。
  - `class="btn btn-ghost text-primary rounded-full"`
- **FAB (Floating Action Button)**: 画面の主要な作成アクション（「新規モジュール作成」）。
  - `class="btn btn-primary shadow-xl fixed bottom-6 right-6 rounded-2xl w-14 h-14"`

### 3. ナビゲーション (Navigation)
- **Navigation Rail**: デスクトップ向け左側固定メニュー。
- **Navigation Bar**: モバイル向け下部固定メニュー。
- **Drawer**: モバイル向けサイドメニュー。

### 4. エディタ・入力フォーム
- **よいデフォルト (Good Defaults)**: ユーザーに入力させる前に、最も可能性の高い値をプリセットする。
- **入力の保存**: 誤って閉じても入力内容が消えないよう、ローカルストレージ等での自動保存を推奨する。
- **Text Field**:
  - **Outlined**: デフォルトの入力スタイル。
    - `class="input input-bordered rounded-lg focus:border-primary focus:ring-2 focus:ring-primary/20"`
  - **Filled**: 背景色あり、下線のみ（または枠なし）。論文エディタ部分など、没入感を重視する場合。

---

## アイコン
- **Material Symbols (Rounded)** を使用する。
- Google Fontsから読み込み、`class="material-symbols-rounded"` で使用。

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@24,400,0,0" />
<span class="material-symbols-rounded">edit</span>
```

          "base-200": "#27272a",
          "base-300": "#3f3f46",
          "info": "#60a5fa",
          "success": "#34d399",
          "warning": "#fbbf24",
          "error": "#f87171",
        },
      },
    ],
  },
}
```

---

## タイポグラフィ

### フォントファミリー

```css
/* システムフォントスタック */
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 
             'Hiragino Sans', 'Noto Sans JP', sans-serif;

/* モノスペース（スコア・タイマー等） */
font-family: 'JetBrains Mono', 'SF Mono', 'Fira Code', monospace;
```

### フォントスケール

| 名称 | Tailwind | サイズ | ウェイト | 行高 | 用途 |
|------|----------|--------|---------|------|------|
| **Display** | `text-4xl font-bold` | 36px | 700 | 1.2 | ヒーロータイトル |
| **H1** | `text-2xl font-semibold` | 24px | 600 | 1.3 | ページタイトル |
| **H2** | `text-xl font-semibold` | 20px | 600 | 1.4 | セクションタイトル |
| **H3** | `text-lg font-medium` | 18px | 500 | 1.4 | カードタイトル |
| **Body** | `text-base` | 16px | 400 | 1.6 | 本文 |
| **Small** | `text-sm` | 14px | 400 | 1.5 | 補足テキスト |
| **XSmall** | `text-xs` | 12px | 400 | 1.4 | ラベル、注釈 |
| **Mono** | `font-mono text-lg` | 18px | 500 | 1.2 | スコア、タイマー |

### テキストカラー

| 用途 | Light Mode | Dark Mode | Tailwind |
|------|------------|-----------|----------|
| 主要テキスト | `#18181b` | `#fafafa` | `text-base-content` |
| 副次テキスト | `#71717a` | `#a1a1aa` | `text-base-content/70` |
| 薄いテキスト | `#a1a1aa` | `#71717a` | `text-base-content/50` |
| リンク | `#6366f1` | `#818cf8` | `text-primary` |

---

## スペーシング

### スケール

| Token | 値 | Tailwind | 用途 |
|-------|-----|----------|------|
| `space-1` | 4px | `gap-1`, `p-1` | インライン要素間 |
| `space-2` | 8px | `gap-2`, `p-2` | 密接な要素間 |
| `space-3` | 12px | `gap-3`, `p-3` | ボタン内padding |
| `space-4` | 16px | `gap-4`, `p-4` | カード内padding (小) |
| `space-5` | 20px | `gap-5`, `p-5` | カード内padding (標準) |
| `space-6` | 24px | `gap-6`, `p-6` | カード内padding (大) |
| `space-8` | 32px | `gap-8`, `p-8` | セクション間 |
| `space-12` | 48px | `gap-12`, `p-12` | 大セクション間 |

### 余白の原則

- **カード内**: `p-5` または `p-6` を標準とする
- **セクション間**: `mb-8` または `space-y-8`
- **要素グループ内**: `gap-4` または `space-y-4`
- **インライン**: `gap-2` または `gap-3`

---

## コンポーネント

### ヘッダー（ガラスモーフィズム）

```html
<header class="navbar bg-base-100/80 backdrop-blur-xl border-b border-base-200/50 
               sticky top-0 z-50 shadow-sm">
  <div class="flex-1">
    <a href="/" class="btn btn-ghost gap-2 text-xl font-bold hover:bg-transparent">
      <!-- SVGロゴ -->
      <svg class="w-8 h-8 text-primary" viewBox="0 0 24 24" fill="currentColor">
        <path d="..."/>
      </svg>
      <span class="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
        Scribo
      </span>
    </a>
  </div>
  <div class="flex-none gap-2">
    <!-- ナビゲーション項目 -->
  </div>
</header>
```

### カード

```html
<!-- 標準カード -->
<div class="card bg-base-100 border border-base-200 rounded-2xl 
            shadow-sm hover:shadow-md hover:border-primary/20 
            transition-all duration-200">
  <div class="card-body p-5">
    <!-- コンテンツ -->
  </div>
</div>

<!-- インタラクティブカード（クリック可能） -->
<div class="card bg-base-100 border border-base-200 rounded-2xl 
            shadow-sm hover:shadow-lg hover:border-primary/30 hover:-translate-y-1
            cursor-pointer transition-all duration-200">
  <div class="card-body p-5">
    <!-- コンテンツ -->
  </div>
</div>

<!-- ハイライトカード -->
<div class="card bg-gradient-to-br from-primary/5 to-secondary/5 
            border border-primary/20 rounded-2xl">
  <div class="card-body p-5">
    <!-- コンテンツ -->
  </div>
</div>
```

### ボタン

```html
<!-- プライマリボタン（CTA） -->
<button class="btn bg-gradient-to-r from-primary to-secondary 
               text-white border-0 rounded-xl px-6
               shadow-lg shadow-primary/25
               hover:shadow-xl hover:shadow-primary/30 hover:scale-[1.02]
               active:scale-[0.98] transition-all duration-200">
  アクション
</button>

<!-- セカンダリボタン -->
<button class="btn btn-ghost border border-base-300 rounded-xl
               hover:bg-base-200 hover:border-base-400
               transition-all duration-200">
  キャンセル
</button>

<!-- アウトラインボタン -->
<button class="btn btn-outline btn-primary rounded-xl
               hover:bg-primary hover:text-white
               transition-all duration-200">
  詳細を見る
</button>

<!-- ゴーストボタン（アイコン用） -->
<button class="btn btn-ghost btn-circle hover:bg-base-200
               transition-all duration-200">
  <svg class="w-5 h-5">...</svg>
</button>
```

### 入力フィールド

```html
<!-- テキスト入力 -->
<input type="text" 
       class="input bg-base-100 border-base-300 rounded-xl w-full
              focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none
              placeholder:text-base-content/40
              transition-all duration-200" 
       placeholder="入力してください..." />

<!-- テキストエリア -->
<textarea class="textarea bg-base-100 border-base-300 rounded-xl w-full
                 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none
                 placeholder:text-base-content/40
                 transition-all duration-200"
          placeholder="回答を入力..."></textarea>

<!-- 検索ボックス -->
<div class="relative">
  <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-base-content/40">...</svg>
  <input type="search" 
         class="input bg-base-200/50 border-0 rounded-xl pl-10 w-full
                focus:bg-base-100 focus:ring-2 focus:ring-primary/20
                transition-all duration-200"
         placeholder="検索..." />
</div>
```

### バッジ

```html
<!-- ステータスバッジ -->
<span class="badge bg-success/10 text-success border-0 rounded-lg px-3 py-1">合格</span>
<span class="badge bg-warning/10 text-warning border-0 rounded-lg px-3 py-1">要改善</span>
<span class="badge bg-error/10 text-error border-0 rounded-lg px-3 py-1">不合格</span>
<span class="badge bg-info/10 text-info border-0 rounded-lg px-3 py-1">情報</span>

<!-- ランクバッジ -->
<span class="badge badge-lg bg-gradient-to-r from-amber-400 to-amber-500 text-white border-0 
             rounded-lg px-4 py-2 font-bold shadow-md">A</span>
```

### アラート
- **確認ダイアログの抑制**: 破壊的操作以外では確認ダイアログを使わず、Toast通知 + Undoアクションで対応する。

```html
<!-- 情報アラート -->
<div class="alert bg-info/10 border border-info/20 rounded-xl">
  <svg class="w-5 h-5 text-info shrink-0">...</svg>
  <span class="text-info">ヒント: 問題文を最後まで読んでから回答を始めましょう。</span>
</div>

<!-- 成功アラート -->
<div class="alert bg-success/10 border border-success/20 rounded-xl">
  <svg class="w-5 h-5 text-success shrink-0">...</svg>
  <span class="text-success">回答が保存されました。</span>
</div>

<!-- 警告アラート -->
<div class="alert bg-warning/10 border border-warning/20 rounded-xl">
  <svg class="w-5 h-5 text-warning shrink-0">...</svg>
  <span class="text-warning">文字数が目安に達していません。</span>
</div>
```

### プログレスバー

```html
<!-- 標準プログレス -->
<progress class="progress progress-primary h-2 rounded-full" value="75" max="100"></progress>

<!-- グラデーションプログレス -->
<div class="w-full bg-base-200 rounded-full h-2 overflow-hidden">
  <div class="h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all duration-500"
       style="width: 75%"></div>
</div>

<!-- ステップインジケーター -->
<div class="flex gap-1">
  <div class="flex-1 h-2 rounded-full bg-success"></div>
  <div class="flex-1 h-2 rounded-full bg-success"></div>
  <div class="flex-1 h-2 rounded-full bg-base-300"></div>
</div>
```

### モーダル

```html
<dialog class="modal modal-bottom sm:modal-middle">
  <div class="modal-box bg-base-100 rounded-2xl border border-base-200 shadow-2xl max-w-lg">
    <button class="btn btn-sm btn-circle btn-ghost absolute right-4 top-4">✕</button>
    <h3 class="font-semibold text-xl mb-4">タイトル</h3>
    <p class="text-base-content/70">コンテンツ</p>
    <div class="modal-action">
      <button class="btn btn-ghost rounded-xl">キャンセル</button>
      <button class="btn btn-primary rounded-xl">確認</button>
    </div>
  </div>
  <form method="dialog" class="modal-backdrop bg-black/50 backdrop-blur-sm">
    <button>close</button>
  </form>
</dialog>
```

### ツールチップ

```html
<div class="tooltip tooltip-bottom" data-tip="説明テキスト">
  <button class="btn btn-ghost btn-circle btn-sm">
    <svg class="w-4 h-4 text-base-content/60">...</svg>
  </button>
</div>
```

---

## アイコン

### 推奨ライブラリ
[Heroicons](https://heroicons.com/) を標準アイコンセットとして使用する。

### 使用方法

```html
<!-- インラインSVG（推奨） -->
<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" 
     stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
  <path stroke-linecap="round" stroke-linejoin="round" d="M..."/>
</svg>
```

### サイズ規則

| サイズ | Tailwind | 用途 |
|--------|----------|------|
| 16px | `w-4 h-4` | インラインアイコン、バッジ内 |
| 20px | `w-5 h-5` | ボタン内、リスト項目 |
| 24px | `w-6 h-6` | ナビゲーション、アクション |
| 32px | `w-8 h-8` | 特徴アイコン、空状態 |
| 48px | `w-12 h-12` | 大型アイコン、イラスト |

### 絵文字の使用

❌ **避けるべき:**
```html
<span>📝 Scribo</span>
```

✅ **推奨:**
```html
<svg class="w-6 h-6 text-primary">...</svg>
<span>Scribo</span>
```

**例外:** 装飾的な用途（励ましメッセージ等）では絵文字を許可する。

---

## アニメーション・トランジション

### トランジション設定

| 用途 | Duration | Easing | Tailwind |
|------|----------|--------|----------|
| ホバー | 200ms | ease-out | `duration-200` |
| フォーカス | 150ms | ease-out | `duration-150` |
| モーダル | 300ms | ease-out | `duration-300` |
| ページ遷移 | 500ms | ease-in-out | `duration-500` |

### 標準トランジションクラス

```html
<!-- 全プロパティ -->
<div class="transition-all duration-200 ease-out">

<!-- 色のみ -->
<div class="transition-colors duration-200">

<!-- 変形のみ -->
<div class="transition-transform duration-200">

<!-- シャドウ + ボーダー -->
<div class="transition-shadow duration-200">
```

### ホバーエフェクト

```html
<!-- カードのホバー -->
<div class="hover:shadow-lg hover:-translate-y-1 hover:border-primary/20 
            transition-all duration-200">

<!-- ボタンのホバー -->
<button class="hover:scale-[1.02] active:scale-[0.98] transition-transform duration-200">

<!-- リンクのホバー -->
<a class="hover:text-primary hover:underline underline-offset-4 transition-colors duration-200">
```

### ローディングアニメーション

```html
<!-- スピナー -->
<span class="loading loading-spinner loading-md text-primary"></span>

<!-- パルス -->
<div class="animate-pulse bg-base-300 rounded-lg h-4 w-32"></div>

<!-- スケルトン -->
<div class="flex flex-col gap-4">
  <div class="skeleton h-4 w-full"></div>
  <div class="skeleton h-4 w-3/4"></div>
</div>
```

---

## レイアウト

### コンテナ

```html
<!-- 標準コンテナ -->
<div class="container mx-auto px-4 max-w-5xl">

<!-- 狭いコンテナ（フォーム等） -->
<div class="container mx-auto px-4 max-w-2xl">

<!-- 広いコンテナ（ダッシュボード） -->
<div class="container mx-auto px-4 max-w-7xl">
```

### グリッド

```html
<!-- 2カラム（レスポンシブ） -->
<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">

<!-- 3カラム（レスポンシブ） -->
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

<!-- 統計カード（4カラム） -->
<div class="grid grid-cols-2 md:grid-cols-4 gap-4">
```

### フレックス

```html
<!-- 中央寄せ -->
<div class="flex items-center justify-center">

<!-- 両端揃え -->
<div class="flex items-center justify-between">

<!-- スタック（縦積み） -->
<div class="flex flex-col gap-4">
```

---

## ダークモード

### 実装方法

```html
<!-- HTML要素にテーマ属性を設定 -->
<html data-theme="scribo">      <!-- ライトモード -->
<html data-theme="scribo-dark"> <!-- ダークモード -->
```

### 切り替えコンポーネント

```html
<label class="swap swap-rotate">
  <input type="checkbox" class="theme-controller" value="scribo-dark" />
  <!-- 太陽アイコン（ライト時表示） -->
  <svg class="swap-off w-6 h-6 fill-current">...</svg>
  <!-- 月アイコン（ダーク時表示） -->
  <svg class="swap-on w-6 h-6 fill-current">...</svg>
</label>
```

### Alpine.jsでの制御

```javascript
// ダークモード状態管理
Alpine.store('theme', {
  dark: localStorage.getItem('theme') === 'dark',
  
  toggle() {
    this.dark = !this.dark;
    localStorage.setItem('theme', this.dark ? 'dark' : 'light');
    document.documentElement.setAttribute(
      'data-theme', 
      this.dark ? 'scribo-dark' : 'scribo'
    );
  },
  
  init() {
    // システム設定を検出
    if (localStorage.getItem('theme') === null) {
      this.dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    document.documentElement.setAttribute(
      'data-theme', 
      this.dark ? 'scribo-dark' : 'scribo'
    );
  }
});
```

---

## レスポンシブ対応

### ブレークポイント

| 名称 | 幅 | 用途 |
|------|-----|------|
| `sm` | 640px | スマートフォン（横） |
| `md` | 768px | タブレット |
| `lg` | 1024px | 小型デスクトップ |
| `xl` | 1280px | デスクトップ |

### モバイルファースト原則

```html
<!-- モバイルをベースに、大画面で拡張 -->
<div class="text-base md:text-lg lg:text-xl">
<div class="grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
<div class="p-4 md:p-6 lg:p-8">
```

### タッチターゲット

モバイルでのタッチ操作を考慮し、最小44x44pxのタップ領域を確保する。

```html
<!-- 小さいボタンでもタップ領域は確保 -->
<button class="btn btn-sm min-h-[44px] min-w-[44px]">
```

---

## 実装チェックリスト

### 新規コンポーネント作成時

- [ ] カラーはテーマ変数を使用しているか
- [ ] スペーシングは規定のスケールを使用しているか
- [ ] トランジションは統一されているか
- [ ] ダークモードで正しく表示されるか
- [ ] モバイルでの表示を確認したか
- [ ] フォーカス状態が適切か
- [ ] アイコンはHeroiconsを使用しているか

### デザインレビュー時

- [ ] 視覚的階層は明確か
- [ ] 余白は十分か
- [ ] インタラクションは直感的か
- [ ] ローディング状態があるか
- [ ] エラー状態の表示があるか
- [ ] 空状態の表示があるか
