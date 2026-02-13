from playwright.sync_api import Page, expect
import pytest

def test_sidebar_visibility(page: Page):
    page.goto("/")
    
    # Check if sidebar exists
    sidebar = page.locator(".drawer-side aside")
    expect(sidebar).to_be_visible()
    
    # Check if "Scribo" title is visible
    expect(sidebar.get_by_text("Scribo", exact=True)).to_be_visible()
    
    # Check if menu items are visible
    dashboard_link = sidebar.get_by_role("link", name="ダッシュボード")
    expect(dashboard_link).to_be_visible()
    
    # Check computed style for color
    color = dashboard_link.evaluate("element => getComputedStyle(element).color")
    print(f"Dashboard link color: {color}")
    
    # Check background color of sidebar
    bg_color = sidebar.evaluate("element => getComputedStyle(element).backgroundColor")
    print(f"Sidebar background color: {bg_color}")
    
    # --- Dark Mode Test ---
    
    # Find the dark mode toggle
    # The toggle is a checkbox with class 'theme-controller' inside a label
    # We click the label because the input itself might be hidden by DaisyUI
    toggle_label = page.locator("label:has(input.theme-controller)")
    
    # Click to enable dark mode
    toggle_label.click()
    
    # Wait for a bit for theme to apply (Alpine.js watcher)
    page.wait_for_timeout(1000)
    
    # Check data-theme attribute
    theme = page.locator("html").get_attribute("data-theme")
    print(f"Current theme: {theme}")

    # Check CSS variable --bc on html element
    bc_var = page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--bc')")
    print(f"CSS variable --bc: {bc_var}")

    # Check computed style for color in dark mode
    dark_color = dashboard_link.evaluate("element => getComputedStyle(element).color")
    print(f"Dashboard link color (Dark): {dark_color}")
    
    # Check background color of sidebar in dark mode
    dark_bg_color = sidebar.evaluate("element => getComputedStyle(element).backgroundColor")
    print(f"Sidebar background color (Dark): {dark_bg_color}")
    
    # Assert that colors changed
    assert color != dark_color, "Link color should change in dark mode"
    assert bg_color != dark_bg_color, "Background color should change in dark mode"

