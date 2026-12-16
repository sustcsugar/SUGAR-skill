"""Capture a handbook section, e.g. python snap.py 1440,900,guide."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

ART = Path(__file__).resolve().parent
url = (ART.parents[1]/'outputs/SUGAR.html').as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome', headless=True)
    page = browser.new_page(reduced_motion='reduce', offline=True)
    for arg in sys.argv[1:]:
        width, height, section = arg.split(',')
        page.set_viewport_size({'width': int(width), 'height': int(height)})
        page.goto(url + '#' + section)
        page.locator(f'[id="{section}"]').wait_for(state='visible')
        page.screenshot(path=str(ART / f'{section}-{width}.png'))
    browser.close()
