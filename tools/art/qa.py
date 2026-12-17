"""Offline browser checks for the handbook. Requires Playwright and Chrome."""
from argparse import ArgumentParser
from pathlib import Path

from playwright.sync_api import sync_playwright

ART = Path(__file__).resolve().parent
HTML = ART.parents[1] / 'outputs/SUGAR.html'
SIZES = {1440: 960, 1024: 800, 390: 844, 340: 780}
SCREEN = ART / 'qa'


def inspect_page(browser, width, url, fast, motion):
    page = browser.new_page(viewport={'width': width, 'height': SIZES[width]}, offline=True,
                            reduced_motion='no-preference' if motion else 'reduce')
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request', lambda req: errors.append(req.url) if req.url.startswith(('https:', 'http:')) else None)
    page.add_init_script("""Object.defineProperty(navigator, 'clipboard', {configurable:true,
        value:{writeText:async s=>{window.copiedText=s}}})""")
    try:
        page.goto(url)
        assert page.locator('#sculpture').is_visible()
        assert page.locator('.stage').count()==5
        assert page.locator('.chapter').count()==17
        page.locator('#enter').click()
        page.locator('[data-tab=schedule]').click()
        cases = page.locator('.chapterReports details')
        assert cases.count()==4
        for case in cases.all()[:1 if fast else 4]:
            case.locator('summary').click()
            assert case.locator('table').is_visible()
            assert 'skills/sugar-implement/scripts/plan.py' in case.locator('pre').inner_text()
        page.locator('[data-tab=architecture]').click()
        page.keyboard.press('Control+k')
        page.fill('#query','sugar-architecture-ic')
        assert page.locator('#chapters mark').count()
        page.fill('#query','')
        page.goto(url+'#specs-workflow-req-1')
        page.reload()
        assert page.locator('#specs-workflow-req-1').is_visible()
        assert not errors, errors
        print('Handbook passed',width)
    finally:
        page.close()


def run():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--widths', nargs='+', type=int, choices=SIZES, default=list(SIZES))
    parser.add_argument('--html', type=Path, default=HTML)
    parser.add_argument('--fast', action='store_true', help='Check one schedule scenario per width')
    parser.add_argument('--motion', action='store_true')
    args = parser.parse_args()
    url = args.html.resolve(strict=True).as_uri()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chrome', headless=True)
        for width in args.widths:
            inspect_page(browser, width, url, args.fast, args.motion)
        browser.close()


if __name__ == '__main__':
    run()
