from pathlib import Path as P
import os
os.chdir(P(__file__).parent)
def read(p):return P(p).read_text()
out=P('../../outputs/SUGAR-1.1.0/SUGAR.html')
old=read('previous.html')
book=old.split('<article id="chapters">')[1].split('</article>')[0]
cat=old.split('<section class="catalog">')[1].split('</section>')[0].split('</div>',1)[1]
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
for what,value in [('CSS',read('style.css')),('BOOK',book),('JS',js),('CAT',cat)]:html=html.replace('<!--'+what+'-->',value)
import re
html=re.sub(r'<div class="cap">SUGAR　/　(\d+)　</div><h2>([^<]*)</h2>',lambda m:'<div class="cap">'+m[1]+'</div><h2>'+ (m[2].replace(' · ','<small> · ',1)+'</small>' if ' · ' in m[2] else m[2])+'</h2>',html)
html=html.replace('<small> · ','<small><span hidden> · </span>')
out.write_text(html)
