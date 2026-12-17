"""Offline browser checks for the handbook. Requires Playwright and Chrome."""
from argparse import ArgumentParser
from pathlib import Path

from playwright.sync_api import sync_playwright

ART = Path(__file__).resolve().parent
HTML = ART.parents[1] / 'outputs/SUGAR.html'
SIZES = {1440: 960, 1024: 800, 754: 817, 390: 844, 340: 780, 320: 817}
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
        assert page.locator('#work #stages .stage').count()==6
        assert not page.locator('#materials, #work .pageTitle').count()
        assert page.locator('header .edition').is_visible()
        assert len({b.bounding_box()['y'] for b in page.locator('#stages button').all()}) == 1
        assert page.locator('#pickName').bounding_box()['x'] > page.locator('#intents').bounding_box()['x']
        assert page.locator('#pickName').evaluate("e=>parseFloat(getComputedStyle(e).fontSize)>parseFloat(getComputedStyle(document.querySelector('#pickTitle')).fontSize)")
        assert page.locator('.chapter').count()==17
        assert page.locator('#forms .stageText span').all_text_contents()==['Situate','Understand','Ground','Act','Refine']
        for button in page.locator('#forms button').all():
            button.click()
            assert button.get_attribute('aria-pressed')=='true'
        page.locator('#stages button').first.click()
        page.locator('#brief').fill('保留我的草稿')
        page.locator('#intents button').nth(1).click()
        page.locator('#intents button').first.click()
        page.locator('#copy').click()
        assert page.evaluate('window.copiedText') == '$sugar-go 保留我的草稿'
        page.locator('#stages button').last.click()
        assert page.locator('#pickName').inner_text() == '$sugar-architecture-ic'
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.locator('[data-tab=schedule]').click()
        cases = page.locator('.chapterReports details')
        assert cases.count()==4
        for case in cases.all()[:1 if fast else 4]:
            case.locator('summary').click()
            assert case.locator('table').is_visible()
            assert 'skills/sugar-implement/scripts/plan.py' in case.locator('pre').inner_text()
        page.locator('[data-tab=architecture]').click()
        columns = page.locator('#directory section').evaluate_all('''groups => groups.map(group => {
            const buttons = [...group.querySelectorAll('button')]
            return [group.offsetLeft, new Set(buttons.map(b => b.offsetLeft)).size]
        })''')
        assert len(columns) == 5 and all(count == 1 for _, count in columns)
        assert len({left for left, _ in columns}) == (5 if width > 680 else 2)
        page.locator('#journeys button').last.click()
        page.locator('#nextStep').click()
        assert 'domain-modeling' in page.locator('#stepSkill').inner_text()
        page.locator('#stepSkill').click()
        assert page.locator('#archId').inner_text() == '$sugar-domain-modeling'
        page.keyboard.press('Escape')
        page.locator('#directory [data-key="spec"]').hover()
        assert page.locator('#mapWires path').count() > 0
        page.locator('#directory [data-key="spec"]').click()
        page.locator('#archDoc').click()
        assert page.locator('#book').is_visible()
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


def check_navigation_fallback(browser, url):
    page = browser.new_page(viewport={'width': 754, 'height': 817}, offline=True,
                            reduced_motion='no-preference')
    page.set_default_timeout(4000)
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.add_init_script("""Element.prototype.animate = undefined
        history.pushState = () => { throw new DOMException('Unavailable', 'SecurityError') }""")
    try:
        page.goto(url)
        for tab, content in [('schedule', '#situations button'), ('architecture', '#directory button'),
                             ('book', '#chapters h2'), ('home', '#forms button')]:
            link = page.locator(f'[data-tab="{tab}"]')
            link.click()
            page.wait_for_url(url + '#' + tab)
            assert link.get_attribute('aria-current') == 'page'
            assert page.locator(content).first.is_visible(), tab
        assert not errors, errors
        print('Navigation fallback passed')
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
        check_navigation_fallback(browser, url)
        for width in args.widths:
            inspect_page(browser, width, url, args.fast, args.motion)
        browser.close()


if __name__ == '__main__':
    run()
