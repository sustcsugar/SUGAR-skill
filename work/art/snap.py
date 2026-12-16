from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
url=(Path('../../outputs/SUGAR-1.1.0/SUGAR.html').resolve().as_uri())
with sync_playwright() as pw:
 b=pw.chromium.launch(channel="chrome",headless=True)
 p=b.new_page(reduced_motion='reduce',offline=True)
 p.on('pageerror',lambda e:print(e))
 p.on('console',lambda c:print(c.text[:120]) if c.type=='error' else None)
 for arg in sys.argv[1:]:
  w,h,k=arg.split(',')
  p.set_viewport_size({'width':int(w),'height':int(h)})
  p.goto(url+'#'+(k if k not in ['work','U','G','A','R'] else 'home'))
  if k=='work':p.locator('#enter').click()
  if k in ['U','G','A','R']:p.locator('.stage').nth("SUGAR".index(k)).click()
  p.wait_for_timeout(450)
  print(arg,p.evaluate('document.documentElement.scrollWidth-innerWidth'))
  p.screenshot(path=k+w+'.png')
 b.close()
