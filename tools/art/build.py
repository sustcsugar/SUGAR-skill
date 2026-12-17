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
        if i==4:
            cat=str(doc.table.parent)
        if title:
            title.name='h2'
            title.extract()
        else:
            title=f'<h2>第 {i} 章</h2>'
        chapters.append(f'<section class="chapter" id="{key}"><div class="cap">{i:02}</div>{title}{doc}</section>')
    records=''.join(f'<div id="{k}">{v}</div>' for k,v in bodies.items() if not re.fullmatch('c[0-9]+',k))
    chapters.append('<section class="chapter" id="c17"><div class="cap">17</div><h2>项目记录与术语</h2>'+records+'</section>')
    return compose(''.join(chapters).replace('table-wrap','tableWrap'),cat.replace('table-wrap','tableWrap'),version).replace('<!--REPORTS-->',schedule)

def compose(book, cat, version):
    js=read('../ui.js')
    js=js.replace("function render(){","function render(){\nrefresh(step);")
    js=js[:js.index("buttons('stages'")]+"""
    buttons('stages',stages,(x,i)=>figureIcon(i)+'<span class="stageText"><span><em>0'+(i+1)+'</em>'+x[1]+'</span><b>'+x[2]+'</b></span>',i=>{if(i===step)focusWork();else{step=i;render()}},'stage');
    buttons('steps',stages,x=>'<em>'+x[0]+'</em><span>'+x[2]+'</span>',i=>{step=i;render()});
    """+js[js.index("$('next').onclick"):]
    js=js.replace('function showBack(v){',"""function showBack(v){
     $('backLink').setAttribute('aria-expanded',String(v));
     if(v)requestAnimationFrame(()=>$('recovery').scrollIntoView({block:'nearest'}));
     """).replace("step=n;showBack(false);render()", "step=n;showBack(false);render();focusWork()")
    js=js.replace("go('book');$('query').focus()", "searchBook()")
    js=js.replace("'<div class=\"serial\">'","'<div class=\"serial\">'")
    js=js.replace("if(!keep&&$('query').value)","if(section&&section.hidden)keep=false; if(!keep&&$('query').value)")
    js=js.replace("if(section)(section.querySelector","document.title=(section?section.querySelector('h2').textContent:({home:'个人工作方法论',book:'完整手册',schedule:'排期推演',architecture:'技能架构'})[id])+' — SUGAR'; if(section)(section.querySelector")
    js=js.replace('function render(){',read('geometry.js')+read('paper.js')+read('motion.js')+'\nfunction render(){')
    html=read('page.html').replace('<span>展开工作主线','<span id="enterLabel">展开工作主线')
    for what,value in [('CSS',''.join(read(css+'.css') for css in ('base','inside','book','mobile','exhibit'))),('BOOK',book),('JS',js),('CAT',cat)]:html=html.replace('<!--'+what+'-->',value)
    html=re.sub(r'<div class="cap">SUGAR　/　(\d+)　</div><h2>([^<]*)</h2>',lambda m:'<div class="cap">'+m[1]+'</div><h2>'+ (m[2].replace(' · ','<small> · ',1)+'</small>' if ' · ' in m[2] else m[2])+'</h2>',html)
    html=html.replace('<small> · ','<small><span hidden> · </span>')
    return html.replace('{{VERSION}}',version)
