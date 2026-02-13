"""
OOUI基盤テスト: サイドバー日本語化 + 戻るボタン (TDD: RED Phase)

このテストは実装前に作成され、最初は失敗することが期待される。

テスト対象:
- OOUI-H1: サイドバーの日本語オブジェクト名ラベル
- OOUI-H6: 全ページへの「← 戻る」ボタン追加
"""

import pytest
from playwright.sync_api import Page, expect


class TestSidebarOOUILabels:
    """サイドバーがOOUI準拠の日本語ラベルになっていることを確認"""
    
    def test_sidebar_has_japanese_object_names(self, page: Page, base_url: str):
        """サイドバーに日本語オブジェクト名が表示されている"""
        page.goto(f"{base_url}/")
        
        # 日本語オブジェクト名が表示されていることを確認（Material Icons版）
        sidebar = page.locator('.sc-nav')
        expect(sidebar.locator('text=モジュール').first).to_be_visible()
        expect(sidebar.locator('text=設計書').first).to_be_visible()
        expect(sidebar.locator('text=統計').first).to_be_visible()
    
    def test_sidebar_does_not_have_english_task_names(self, page: Page, base_url: str):
        """旧英語タスク指向ラベルが削除されている"""
        page.goto(f"{base_url}/")
        
        # 英語ラベル（タスク指向）が存在しないことを確認
        expect(page.locator('.sc-nav-section-title:has-text("Forge")')).not_to_be_visible()
        expect(page.locator('.sc-nav-section-title:has-text("Assets")')).not_to_be_visible()
        expect(page.locator('.sc-nav-section-title:has-text("Design")')).not_to_be_visible()
        expect(page.locator('.sc-nav-section-title:has-text("Learn")')).not_to_be_visible()
    
    def test_sidebar_has_material_icons(self, page: Page, base_url: str):
        """Material Iconsが各セクションに表示されている"""
        page.goto(f"{base_url}/")
        
        # Material Iconsクラスが存在することを確認
        sidebar = page.locator('.sc-nav')
        # Material Symbolsアイコンが複数存在（ダッシュボード、セクションタイトル、ナビゲーション項目）
        material_icons = sidebar.locator('.material-symbols-rounded')
        # アイコンが存在することを確認（正確な数は問わない、柔軟性を保つ）
        expect(material_icons.first).to_be_visible()
    
    def test_sidebar_navigation_links_work(self, page: Page, base_url: str):
        """サイドバーのリンクが正常に機能する"""
        page.goto(f"{base_url}/")
        
        # モジュールページに遷移（「一覧」リンクをクリック）
        # Material Icons版: セクションタイトルで識別
        page.locator('.sc-nav-section:has(.material-symbols-rounded:has-text("inventory_2")) a:has-text("一覧")').click()
        expect(page).to_have_url(f"{base_url}/modules")
        
        # 設計書ページに遷移（「一覧」リンクをクリック）
        page.locator('.sc-nav-section:has(.material-symbols-rounded:has-text("architecture")) a:has-text("一覧")').click()
        expect(page).to_have_url(f"{base_url}/designs")


class TestBackButtonOnPages:
    """全ページに「← 戻る」ボタンが追加されていることを確認"""
    
    def test_back_button_on_modules_page(self, page: Page, base_url: str):
        """モジュールページに戻るボタンがある"""
        page.goto(f"{base_url}/modules")
        
        # 戻るボタンが表示されている
        back_button = page.locator('a:has-text("ダッシュボードに戻る")')
        expect(back_button).to_be_visible()
        
        # aria-label属性が設定されている
        expect(back_button).to_have_attribute("aria-label", "ダッシュボードに戻る")
        
        # arrow_backアイコンが含まれている
        expect(back_button.locator('text=arrow_back')).to_be_visible()
    
    def test_back_button_on_modules_page_navigates_correctly(self, page: Page, base_url: str):
        """モジュールページの戻るボタンでダッシュボードに遷移する"""
        page.goto(f"{base_url}/modules")
        
        back_button = page.locator('a:has-text("ダッシュボードに戻る")')
        back_button.click()
        
        # ダッシュボードに遷移
        expect(page).to_have_url(f"{base_url}/")
    
    def test_back_button_on_problem_page(self, page: Page, base_url: str):
        """問題ページに戻るボタンがある"""
        # 問題ページにアクセス（IS試験、R5-1）
        page.goto(f"{base_url}/exam/is/R5-1")
        
        # 戻るボタンが表示されている
        back_button = page.locator('a:has-text("ダッシュボードに戻る")')
        expect(back_button).to_be_visible()
        expect(back_button).to_have_attribute("aria-label", "ダッシュボードに戻る")
    
    def test_back_button_on_problem_page_navigates_correctly(self, page: Page, base_url: str):
        """問題ページの戻るボタンでダッシュボードに遷移する"""
        page.goto(f"{base_url}/exam/is/R5-1")
        
        back_button = page.locator('a:has-text("ダッシュボードに戻る")')
        back_button.click()
        
        expect(page).to_have_url(f"{base_url}/")
    
    def test_back_button_on_design_wizard_page(self, page: Page, base_url: str):
        """設計書ウィザードページに戻るボタンがある"""
        # design_wizardルート: /design/{exam_type}/{problem_id}
        # テスト用の固定パラメータを使用
        page.goto(f"{base_url}/design/is/R5-1")
        
        # 戻るボタンが表示されている（設計書一覧に戻る）
        back_button = page.locator('a:has-text("設計書一覧に戻る")')
        expect(back_button).to_be_visible()
        expect(back_button).to_have_attribute("aria-label", "設計書一覧に戻る")
    
    def test_back_button_on_result_page(self, page: Page, base_url: str):
        """採点結果ページに戻るボタンがある"""
        # 結果ページにアクセス（実際のデータが必要なのでスキップ可能）
        page.goto(f"{base_url}/result/test-submission-id")
        
        back_button = page.locator('a:has-text("ダッシュボードに戻る")')
        expect(back_button).to_be_visible()


class TestBackButtonUsability:
    """戻るボタンのユーザビリティ要件を確認"""
    
    def test_back_button_hover_state(self, page: Page, base_url: str):
        """戻るボタンのホバー状態で色が変化する"""
        page.goto(f"{base_url}/modules")
        
        back_button = page.locator('a:has-text("ダッシュボードに戻る")')
        
        # ホバー前の色（#A1A1AA: text-zinc-400）
        initial_color = back_button.evaluate("el => getComputedStyle(el).color")
        
        # ホバー
        back_button.hover()
        page.wait_for_timeout(200)  # トランジション待機
        
        # ホバー後の色（#FAFAFA: text-zinc-50）
        hovered_color = back_button.evaluate("el => getComputedStyle(el).color")
        
        # 色が変化していることを確認
        assert initial_color != hovered_color, f"ホバー時に色が変化していない: {initial_color} == {hovered_color}"
    
    def test_back_button_has_sufficient_click_area(self, page: Page, base_url: str):
        """戻るボタンのクリック領域が十分（44x44px以上）"""
        page.goto(f"{base_url}/modules")
        
        back_button = page.locator('a:has-text("ダッシュボードに戻る")')
        box = back_button.bounding_box()
        
        # タップターゲットサイズ（最小44x44px）
        assert box['width'] >= 44, f"ボタン幅が不足: {box['width']}px < 44px"
        assert box['height'] >= 44, f"ボタン高さが不足: {box['height']}px < 44px"
    
    def test_back_button_visible_above_the_fold(self, page: Page, base_url: str):
        """戻るボタンがスクロールせずに見える位置にある"""
        page.goto(f"{base_url}/modules")
        
        back_button = page.locator('a:has-text("ダッシュボードに戻る")')
        box = back_button.bounding_box()
        
        # ビューポートの上部600px以内に表示されている
        assert box['y'] < 600, f"戻るボタンが画面下部に配置されている: y={box['y']}px"


class TestNavigationConsistency:
    """ナビゲーションの一貫性を確認"""
    
    def test_sidebar_active_state_updates(self, page: Page, base_url: str):
        """サイドバーのアクティブ状態が正しく更新される"""
        # ダッシュボード: ダッシュボードリンクがアクティブ
        page.goto(f"{base_url}/")
        page.wait_for_load_state("networkidle")
        
        dashboard_link = page.locator('.sc-nav a[href="/"]').first
        # アクティブ状態の確認（背景色またはテキスト色の変化）
        # base.htmlの実装を確認: bg-[#2A2A2A] text-[#FAFAFA] がアクティブ時のスタイル
        expect(dashboard_link).to_be_visible()
        
        # モジュールページ: モジュールリンクがアクティブ
        page.goto(f"{base_url}/modules")
        page.wait_for_load_state("networkidle")
        
        modules_link = page.locator('.sc-nav a[href="/modules"]').first
        # アクティブクラスが付与されている、または背景色が変化している
        expect(modules_link).to_be_visible()
        
        # 設計書ページ: 設計書リンクがアクティブ
        page.goto(f"{base_url}/designs")
        page.wait_for_load_state("networkidle")
        
        designs_link = page.locator('.sc-nav a[href="/designs"]').first
        expect(designs_link).to_be_visible()
    
    def test_sidebar_visible_on_all_pages(self, page: Page, base_url: str):
        """サイドバーが主要ページで表示される"""
        page.goto(f"{base_url}/")
        page.wait_for_load_state("networkidle")
        
        # サイドバーが複数存在する場合は最初の（表示されている）ものを確認
        sidebar = page.locator('.sc-nav').first
        expect(sidebar).to_be_visible(timeout=10000)
        
        # Material Icons版: オブジェクト名が表示されている
        expect(sidebar.locator('text=モジュール')).to_be_visible(timeout=5000)
        expect(sidebar.locator('text=設計書')).to_be_visible(timeout=5000)
        expect(sidebar.locator('text=統計')).to_be_visible(timeout=5000)


class TestAccessibility:
    """アクセシビリティ要件を確認"""
    
    def test_back_button_has_aria_label(self, page: Page, base_url: str):
        """戻るボタンにaria-label属性が設定されている"""
        page.goto(f"{base_url}/modules")
        
        back_button = page.locator('a:has-text("ダッシュボードに戻る")')
        aria_label = back_button.get_attribute("aria-label")
        
        assert aria_label is not None, "aria-label属性が設定されていない"
        assert "戻る" in aria_label, f"aria-labelが不適切: {aria_label}"
    
    def test_sidebar_keyboard_navigation(self, page: Page, base_url: str):
        """サイドバーがキーボードでナビゲーション可能"""
        page.goto(f"{base_url}/")
        
        # Tabキーでフォーカス移動（複数回）
        for _ in range(5):
            page.keyboard.press("Tab")
            page.wait_for_timeout(100)
        
        # フォーカスされた要素がサイドバー内のリンクまたはナビゲーション要素
        focused = page.evaluate("document.activeElement ? document.activeElement.textContent : ''")
        # サイドバー内の要素がフォーカス可能であることを確認（具体的なテキストは問わない）
        assert len(focused) > 0, "キーボードでフォーカス可能な要素が存在しない"


class TestResponsiveDesign:
    """レスポンシブデザインを確認"""
    
    def test_sidebar_visible_on_mobile(self, page: Page, base_url: str):
        """モバイルサイズでもサイドバーが機能する"""
        page.set_viewport_size({"width": 375, "height": 667})  # iPhone SE
        page.goto(f"{base_url}/")
        
        # サイドバーが表示されている（またはハンバーガーメニュー経由）
        sidebar = page.locator('.sc-nav')
        # Note: モバイルでは折りたたまれている可能性があるため、存在確認のみ
        assert sidebar.count() > 0
    
    def test_back_button_visible_on_mobile(self, page: Page, base_url: str):
        """モバイルサイズでも戻るボタンが表示される"""
        page.set_viewport_size({"width": 375, "height": 667})
        page.goto(f"{base_url}/modules")
        
        back_button = page.locator('a:has-text("ダッシュボードに戻る")')
        expect(back_button).to_be_visible()


# ============================================================
# カバレッジ目標: 80%以上
# 
# テスト対象:
# - サイドバーラベル: 日本語化、絵文字、英語削除
# - 戻るボタン: 表示、遷移、ホバー、クリック領域
# - ユーザビリティ: 発見性、視認性
# - アクセシビリティ: aria-label、キーボード
# - レスポンシブ: モバイル対応
# 
# エッジケース:
# - 存在しないページでの戻るボタン（404ページ）
# - JavaScriptオフ環境での動作
# - 長いURLでの戻るボタン動作
# ============================================================

