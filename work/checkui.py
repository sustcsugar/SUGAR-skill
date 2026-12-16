from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).resolve().parent
url=(root.parent/'outputs/SUGAR-1.1.0/SUGAR.html').as_uri()
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True)
 for width,h in [(1380,925),(390,844),(820,1000),(340,780)]:
    page=b.new_page(viewport={'width':width,'height':h},offline=True)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    def pic(s):
        page.wait_for_timeout(200)
        print(width,s,'height',page.evaluate('document.body.offsetHeight'),'overflow',page.evaluate('document.documentElement.scrollWidth - innerWidth'),errors)
        page.screenshot(path=str(root/f'{s}{width}.png'))
        assert not errors
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    def ck(selector,i=0): page.locator(selector).nth(i).click(timeout=3000)
    page.goto(url+'#architecture')
    page.wait_for_timeout(450)
    pic('knot')
    ck('#architecture .motion')
    page.wait_for_timeout(180)
    def digest():
        return page.evaluate("document.querySelector('#architecture canvas').toDataURL()")
    start=digest()
    page.wait_for_timeout(200)
    assert start==digest()
    box=page.locator('#architecture canvas').bounding_box()
    x,y=box['x']+box['width']/2,box['y']+box['height']/2
    page.mouse.move(x,y)
    page.mouse.down()
    page.mouse.move(x+100,y+55,steps=4)
    page.mouse.up()
    page.wait_for_timeout(160)
    assert start!=digest()
    ck('#architecture .reset')
    page.wait_for_timeout(180)
    assert start==digest()
    if width==1380:
        ck('#find')
        assert page.locator('#query').evaluate('e=>e===document.activeElement')
    ck('nav button',0)
    pic('home')
    for i in range(6):
        ck('#routes button',i)
        for j in range(5):
            ck('.stage',j)
            assert page.locator('#example').inner_text().strip()
    ck('#backLink')
    for i,ret in enumerate([1,0,2,3,4,1]):
        if i: ck('#backLink')
        page.select_option('#error',index=i)
        ck('#returnBtn')
        assert page.locator('.stage').nth(ret).get_attribute('aria-pressed')=='true'
    ck('nav button',1)
    for k in [0,1,3,2]:
        ck('#situations button',k)
        ck('.bar:visible,.timeButton:visible')
    pic('schedule')
    ck('nav button',2)
    for k in (0,2,1): ck('#archButtons button',k)
    for k in (0,1,2,4,3): ck('#traceGrid button',k)
    page.evaluate('window.scrollTo(0,0)')
    pic('arch')
    ck('nav button',3)
    page.wait_for_timeout(200)
    pic('book')
    assert page.locator('#index a').count()==16
    for s in ['a[b','许可','ADR','T-3','<img','后仿','']:
        page.fill('#query',s)
        if s=='许可': assert page.locator('mark').count()>4
    ck('#index a',11)
    page.wait_for_timeout(200)
    print('chapter at',page.locator('#c12').bounding_box()['y'])
    assert page.locator('#c12').bounding_box()['y']<120
    pic('lab')
    page.fill('#query','SDF')
    ck('#index a:visible')
    page.wait_for_timeout(200)
    print('marks',page.locator('mark').count())
    print('tables, code',page.locator('table').count(),page.locator('pre').count())
    ck('nav button',0)
    assert not errors
    ck('.stage',0)
    page.on('dialog',lambda d: d.dismiss())
    ck('#copy')
    page.wait_for_timeout(350)
    print('copy result after click',page.locator('#copy').inner_text())
    page.close()
 b.close()
