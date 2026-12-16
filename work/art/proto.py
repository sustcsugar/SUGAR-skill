from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(channel="chrome",headless=True)
 p=b.new_page(viewport={'width':1350,'height':900})
 p.set_content('<style>body{background:#f4f3ec;margin:0;display:grid;grid-template-columns:repeat(3,1fr)}canvas{width:450px;height:450px}</style>')
 p.add_script_tag(content=Path('sheets.js').read_text())
 p.evaluate('''()=>{for(let k=0;k<6;k++){let cv=document.createElement('canvas');cv.width=900;cv.height=900;document.body.append(cv);draw(cv,k,'''+sys.argv[1]+''')}}''')
 p.screenshot(path='test.png')
 b.close()
