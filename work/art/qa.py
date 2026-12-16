"""Offline SUGAR browser checks. Run work/venv/bin/python -B work/art/qa.py."""
from argparse import ArgumentParser
from pathlib import Path
import json
import sys
from playwright.sync_api import sync_playwright

ART = Path(__file__).resolve().parent
HTML = ART.parents[1] / 'outputs/SUGAR-1.1.0/SUGAR.html'
SIZES = {1440: 960, 1024: 800, 390: 844, 340: 780}
SCREEN = ART / 'qa'


def check(ok, message):
    if not ok:
        raise AssertionError(message)


def inspect_page(browser, width, height, url, fast, motion):
    page = browser.new_page(viewport={'width': width, 'height': height}, offline=True,
                            reduced_motion=motion, has_touch=width <= 390)
    page.set_default_timeout(3600)
    page.set_default_navigation_timeout(12000)
    record = dict(width=width, height=height, errors=[], warnings=[], shots={}, passed=[])
    errors = record['errors']
    warnings = record['warnings']
    page.on('pageerror', lambda e: errors.append('JS ' + str(e)))
    page.on('console', lambda m: errors.append('Console ' + m.text[:300]) if m.type == 'error' else None)
    page.on('request', lambda r: errors.append('External ' + r.url[:120]) if r.url.startswith(('http:', 'https:')) else None)
    page.on('dialog', lambda d: (warnings.append('Dialog ' + d.message[:120]), d.dismiss()))
    page.add_init_script("""Object.defineProperty(navigator, 'clipboard', {
      configurable:true,value:{writeText:async s=>window.__sugarQACopy=String(s)}})""")
    loc = page.locator

    def count(sel, n):
        got = loc(sel).count()
        check(got == n, f'{sel} expected {n}, found {got}')

    def settled():
        page.evaluate('() => document.fonts.ready.then(()=>true)')
        page.wait_for_timeout(350)

    def overflow(name):
        dx = page.evaluate('document.documentElement.scrollWidth - innerWidth')
        if dx > 1:
            sample = page.evaluate("""() => [...document.querySelectorAll('body *')].filter(n=>{
              let r=n.getBoundingClientRect();
              return r.width && (r.left < -2 || r.right>innerWidth+2);
            }).slice(0,6).map(n=>n.tagName+'#'+n.id+'.'+n.className)""")
            errors.append(f'{name} overflow {dx}px {sample}')

    def pic(name, top=False, full=False):
        if top:
            page.evaluate("scrollTo({top:0,behavior:'instant'})")
        settled()
        overflow(name)
        img = f'{width}-{name}.png'
        page.screenshot(path=str(SCREEN/img), full_page=full)
        record['shots'][name] = img

    def click(sel, i=0):
        el = loc(sel).nth(i)
        el.click()
        return el

    def chosen(sel, i):
        el = loc(sel).nth(i)
        for attr in ('aria-pressed', 'aria-selected', 'aria-current'):
            if el.get_attribute(attr) is not None:
                page.wait_for_function("""([s,i,k])=>{
                    const el=document.querySelectorAll(s)[i];
                    return el && ['true','step','page','location'].includes(el.getAttribute(k));
                }""", arg=[sel,i,attr])
                return
        note = f'No selected-state ARIA on {sel}'
        if note not in warnings:
            warnings.append(note)

    def tab(key):
        page.evaluate("scrollTo({top:0,behavior:'instant'})")
        sel = f'[data-tab="{key}"]:visible'
        if not loc(sel).count():
            toggler = loc('button[aria-label*="菜单"]:visible,button[aria-label*="Menu"]:visible,#menuBtn:visible')
            if toggler.count():
                toggler.first.click()
        click(sel)
        loc('#'+key).wait_for(state='visible')
        pic(key,top=True)

    def workflow():
        count('#routes button', 6)
        count('#stages button', 5)
        if not fast:
            pic('home-full', top=True, full=True)
        observed = set()
        for r in range(6):
            click('#routes button',r)
            chosen('#routes button',r)
            for j in (range(5) if not fast else [r%5]):
                click('#stages button',j)
                chosen('#stages button',j)
                if loc('#example').count():
                    v = loc('#example').inner_text().strip()
                    check(v, f'Empty example {r}/{j}')
                    observed.add(v)
            overflow(f'route {r}')
        if observed:
            check(len(observed) >= 6, f'Only {len(observed)} distinct examples')
        click('#routes button',0)
        click('#stages button',0)
        click('#copy')
        page.wait_for_function("String(window.__sugarQACopy || '').toLowerCase().includes('sugar')")
        if loc('#prompt').count():
            check(page.evaluate('window.__sugarQACopy').strip() == loc('#prompt').text_content().strip(), 'Copy differs from visible prompt')

    def recovery():
        for idx, dest in enumerate([1,0,2,3,4,1]):
            click('#backLink')
            loc('#error').wait_for(state='visible')
            if idx == 0:
                count('#error option',6)
            loc('#error').select_option(index=idx)
            if idx == 0:
                pic('recovery')
            click('#returnBtn')
            chosen('#stages button',dest)
            overflow('recovery '+str(idx))

    def timeline():
        count('#situations button',4)
        for i, end in enumerate(['14:35','11:35','15:05','14:35']):
            click('#situations button', i)
            chosen('#situations button',i)
            page.wait_for_function("v=>document.querySelector('#schedule').innerText.includes(v)",arg=end)
            tix = loc('[data-ticket]:visible')
            check(tix.count() > 0, 'No visible tasks')
            first = tix.first
            tid = first.get_attribute('data-ticket')
            first.click()
            if first.get_attribute('aria-pressed') is not None:
                check(first.get_attribute('aria-pressed')=='true', f'did not select task {tid}')
            overflow(f'schedule {i}')
            if i==2:
                pic('delayed', top=True, full=True)

    def skills():
        for sel,n,out in [('#archButtons button',3,'#archPrompt'),('#traceGrid button',5,'#traceText')]:
            count(sel,n)
            observed=set()
            for i in range(n):
                click(sel,i)
                chosen(sel,i)
                if loc(out).count():
                    observed.add(loc(out).inner_text().strip())
                overflow(f'{sel}:{i}')
            if observed:
                check(len(observed)==n and '' not in observed,f'{sel} distinct output count {len(observed)}/{n}')
        pic('skills-full', top=True, full=True)

    def handbook():
        count('#index a',16)
        count('.chapter',16)
        for q in ('a[b','<img','许可','ADR','后仿',''):
            loc('#query').fill(q)
            if q in ('许可','ADR','后仿'):
                page.wait_for_function("""q => [...document.querySelectorAll('#index a')].some(
                  e=>e.getClientRects().length) && [...document.querySelectorAll('.chapter')].some(
                  e=>e.getClientRects().length && e.innerText.includes(q))""",arg=q)
            elif q:
                page.wait_for_function("!document.querySelector('#index a:not([hidden])') || !Array.from(document.querySelectorAll('#index a')).some(e=>e.getClientRects().length)")
            overflow('query '+q)
        page.wait_for_function("Array.from(document.querySelectorAll('#index a')).filter(e=>e.getClientRects().length).length===16")
        href=loc('#index a').nth(11).get_attribute('href')
        click('#index a',11)
        page.wait_for_function("""hash=>{
            const c=document.querySelector(hash);
            return c && c.getBoundingClientRect().top<innerHeight*.65 && c.getBoundingClientRect().bottom>0;
        }""",arg=href)
        pic('chapter')
        page.goto(url+href)
        page.reload()
        loc('#book').wait_for(state='visible')
        page.wait_for_function("""hash=>{
           const c=document.querySelector(hash);
           return c && c.getBoundingClientRect().top<innerHeight*.75 && c.getBoundingClientRect().bottom>0;
        }""",arg=href)
        overflow('deep link '+href)

    page.goto(url+'#home')
    loc('#home').wait_for(state='visible')
    pic('home',top=True)
    for name,fn in [('workflow',workflow),('recovery',recovery),('schedule',timeline),
                    ('architecture',skills),('book',handbook)]:
        try:
            if name in ('schedule','architecture','book'):
                tab(name)
            fn()
            record['passed'].append(name)
        except Exception as exc:
            errors.append(f'{name}: {str(exc)[:650]}')
            try:
                page.screenshot(path=str(SCREEN/f'{width}-{name}-error.png'))
            except Exception:
                pass
        print(width,name, 'PASS' if name in record['passed'] else errors[-1], flush=True)
    page.close()
    return record


def run():
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('--widths',type=int,nargs='+',default=list(SIZES),choices=SIZES)
    parser.add_argument('--fast',action='store_true',help='Sample one stage on each route')
    parser.add_argument('--motion',action='store_true',help='Keep default browser motion preference')
    parser.add_argument('--html',type=Path,default=HTML)
    args=parser.parse_args()
    SCREEN.mkdir(exist_ok=True)
    url=args.html.resolve(strict=True).as_uri()
    reports=[]
    with sync_playwright() as p:
        browser=p.chromium.launch(channel='chrome',headless=True)
        for width in args.widths:
            try:
                report=inspect_page(browser,width,SIZES[width],url,args.fast,
                                    'no-preference' if args.motion else 'reduce')
            except Exception as exc:
                report={'width':width,'errors':[str(exc)],'warnings':[]}
            reports.append(report)
            for k in ('errors','warnings'):
                for msg in report[k]:
                    print(width,k,msg,flush=True)
            (SCREEN/'results.json').write_text(json.dumps(reports,ensure_ascii=False,indent=2),encoding='utf-8')
        browser.close()
    sys.exit(int(any(r['errors'] for r in reports)))


if __name__=='__main__':
    run()
