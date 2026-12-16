from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys
url=Path('../../outputs/SUGAR-1.1.0/SUGAR.html').resolve().as_uri()
with sync_playwright() as pw:
 b=pw.chromium.launch(channel="chrome",headless=True)
 for w,h in [(1440,900),(390,844),(320,568),(768,1024),(375,812),(414,896),(1280,720),(980,800),(1920,1080)]:
  mobile=w<550
  page=b.new_page(viewport={'width':w,'height':h},reduced_motion='no-preference',offline=True,has_touch=mobile)
  page.set_default_timeout(5500)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  if w==414:page.add_init_script("const ctx = HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(n,...a){return n==='webgl2'?null:ctx.call(this,n,...a)}")
  page.goto(url+'#home');page.wait_for_timeout(600)
  sel=page.locator
  page.screenshot(path='p'+str(w)+'.png')
  def click(a):sel(a).click()
  def check():
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
   for el in ('#sculpture','#stages','#expand','.title h1'):
    bb=sel(el).bounding_box()
    if bb and bb['width']>0 and bb['y']<h and bb['y']+bb['height']>h+1:print('clipped',el,bb)
  check()
  click('#expand')
  page.wait_for_timeout(350)
  assert page.evaluate("document.querySelector('figure').getAttribute('role')=='dialog'")
  if w in [320,1440,390]:page.screenshot(path='gal'+str(w)+'.png')
  page.keyboard.press('ArrowRight')
  assert sel('#pageNo').inner_text()=='02 / 05'
  click('#motion')
  click('#afterArt')
  page.wait_for_timeout(200)
  assert sel('#pageNo').inner_text()=='03 / 05'
  if w in [375,1280]:page.screenshot(path='gal'+str(w)+'.png')
  page.keyboard.press('Escape')
  bb=sel('#sculpture').bounding_box()
  x=bb['x']+bb['width']/2;y=bb['y']+bb['height']/2
  page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+52,y+8,steps=4);page.mouse.up()
  assert sel('#hint').text_content()=='重置视角'
  click('#reset')
  assert sel('#hint').text_content()=='拖动旋转'
  page.keyboard.press('Control+k')
  assert page.evaluate('document.activeElement.id')=='query'
  sel('#query').fill('复算');page.keyboard.press('Enter')
  assert sel('mark').count()>0
  if w<=720:
   page.wait_for_timeout(160)
   click('#toc')
  if w==1280:
   page.emulate_media(media='print')
   assert sel('.chapter:visible').count()==16
   page.pdf(path="handbook.pdf",format="A4",margin={'left':'15mm','top':'16mm','right':'15mm','bottom':'16mm'})
  print(w,errors,flush=True)
  assert not errors
  page.close()
 b.close()
