from playwright.sync_api import sync_playwright, expect

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        page.set_viewport_size({"width": 1280, "height": 800})

        # Navigate to the app (port 3000)
        page.goto("http://localhost:3000")

        # Wait for the editor to load
        expect(page.get_by_role("button", name="Auto-Crop")).to_be_visible()

        # Click Auto-Crop
        page.get_by_role("button", name="Auto-Crop").click()

        # Expect error message
        error_alert = page.locator('div[role="alert"]')
        expect(error_alert).to_be_visible()
        expect(error_alert).to_contain_text("Could not detect clear icon boundaries.")

        # Take screenshot of the specific error element to be sure
        error_alert.screenshot(path="verification/error_element.png")

        # Take screenshot of the whole editor
        # The editor has classes: bg-slate-900 border border-slate-700 rounded-3xl
        # We can find it by text or structure
        editor = page.locator("div.bg-slate-900.border-slate-700.rounded-3xl").first
        editor.screenshot(path="verification/editor_full.png")

        print("Verification successful!")
        browser.close()

if __name__ == "__main__":
    run()
