import pytest
from playwright.sync_api import Page, expect

@pytest.mark.e2e
def test_dashboard_simplification(page: Page):
    """ダッシュボードが簡素化され、試験一覧が直接表示されることを確認"""
    page.goto("/")
    
    # ウェルカムモーダルが表示されていないこと
    expect(page.locator("#welcome-modal")).not_to_be_visible()
    
    # 試験一覧が表示されていること
    expect(page.locator("#exam-section")).to_be_visible()
    expect(page.locator("text=ITストラテジスト")).to_be_visible()

@pytest.mark.e2e
def test_problem_page_elements(page: Page):
    """問題ページの要素確認"""
    # 注: 実際のデータがないと404になる可能性があるため、
    # サーバーが適切にモックされているか、データがある前提
    # URLエンコードされたIDを使用 (YEAR#2025SPRING#ESSAY#Q1 -> YEAR%232025SPRING%23ESSAY%23Q1)
    page.goto("/exam/IS/YEAR%232025SPRING%23ESSAY%23Q1")
    
    # プレビューボタンがあること (最初の1つを確認)
    expect(page.locator("button:has-text('プレビュー')").first).to_be_visible()
    
    # 保存ボタンがあること
    expect(page.locator("button:has-text('保存')")).to_be_visible()
    
    # 自動保存バッジがあること
    expect(page.locator("text=自動保存")).to_be_visible()
