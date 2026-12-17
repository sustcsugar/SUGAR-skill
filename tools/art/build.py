from pathlib import Path
import re

ART = Path(__file__).resolve().parent


def read(path):
    return (ART / path).read_text(encoding='utf8')


from bs4 import BeautifulSoup

def render(version, bodies, schedule):
    chapters=[]
    for i in range(1,17):
        key=f'c{i:02}'
        doc=BeautifulSoup(bodies[key],'html.parser')
        title=doc.find(['h2','h3'])
        if title:
            title.name='h2'
            title.extract()
        else:
            title=f'<h2>第 {i} 章</h2>'
        chapters.append(f'<section class="chapter" id="{key}"><div class="cap">{i:02}</div>{title}{doc}</section>')
    records=''.join(f'<div id="{k}">{v}</div>' for k,v in bodies.items() if not re.fullmatch('c[0-9]+',k))
    chapters.append('<section class="chapter" id="c17"><div class="cap">17</div><h2>项目记录与术语</h2>'+records+'</section>')
    return compose(''.join(chapters).replace('table-wrap','tableWrap'),version).replace('<!--REPORTS-->',schedule)

def compose(book, version):
    import json
    manifest=json.loads(read('../../skills.json'))
    registry=manifest['skills']
    js=read('../ui.js').replace('/*FLOW*/',read('flow.js')).replace('/*PAPER*/',read('geometry.js')+read('paper.js')+read('motion.js')).replace('/*REGISTRY*/',json.dumps(registry))
    # An optional widget failing at startup must not prevent other panels from loading.
    js=js.replace('/*SECTION*/', '</script>\n<script>')
    html=read('page.html').replace('{{SKILL_COUNT}}',str(len(registry))).replace('{{BUNDLE_COUNT}}',str(len(manifest['bundles'])))
    for what,value in [('CSS',''.join(read(css+'.css') for css in ('base','inside','book','mobile','exhibit','finder','flow'))),('BOOK',book),('JS',js)]:html=html.replace('<!--'+what+'-->',value)
    html=re.sub(r'<div class="cap">SUGAR　/　(\d+)　</div><h2>([^<]*)</h2>',lambda m:'<div class="cap">'+m[1]+'</div><h2>'+ (m[2].replace(' · ','<small> · ',1)+'</small>' if ' · ' in m[2] else m[2])+'</h2>',html)
    html=html.replace('<small> · ','<small><span hidden> · </span>')
    return html.replace('{{VERSION}}',version)
