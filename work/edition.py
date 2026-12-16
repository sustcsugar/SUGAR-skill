from pathlib import Path
import re
w=Path('work')
s=(w/'original.html').read_text()
s=s.replace('content="light"','content="dark"').replace('</style>\n<body>',(w/'ink.css').read_text()+'</style>\n<body>')
s=re.sub('<svg viewBox="0 0 40 40".*?</svg>', '''<svg viewBox="0 0 40 40" fill="none" aria-hidden="true">''' + ''.join(f'<path transform="translate(0 {i*3})" d="M37 3 H13 C1 3 1 16 13 16 H27 C39 16 39 29 27 29 H3" stroke="currentColor" stroke-width="1.85"/>' for i in range(4))+'</svg>',s,count=1)
s=s.replace('<span class="dot"></span>1.1.0　/　离线版','''<button id="find" aria-label="检索手册"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>检索 <kbd>⌘ K</kbd></button>''')
s=s.replace('主线图</button>','主线流程</button>')
titles=[
('WORKFLOW','工作主线','从目标出发，走到可验证的结果。','选择工作路线，逐步推演从界定到验收的五个阶段。','LOOP','c01','快速开始'),
('SCHEDULE','排期推演','当资源延迟，哪些承诺还能兑现？','切换后仿许可情境，观察任务依赖、资源占用与时间余量。','SIGNAL','c09','排期工具实操'),
('ARCHITECTURE','技能架构','三个入口，一条贯穿始终的主线。','从交付到决策，再到方法迭代。沿着同一条证据链，查看每次交接留下了什么。','KNOT','c04','分层与设计依据')]
def hero(m):
 k=hero.i;hero.i+=1
 en,cn,tag,desc,art,dest,link=titles[k]
 return f"""<div class="hero"><div class="intro"><div class="folio"><i></i>SUGAR　/　0{k+1}　　{en}</div>
 <h1>{cn}<em>.</em></h1><h2>{tag}</h2><p>{desc}</p>
 <button class="heroLink" data-go="{dest}">{link} <span>↗</span></button></div>
 <figure class="sculpture"><div class="orbit"></div><canvas aria-label="可拖动的三维线稿"></canvas>
 <i class="cross tl">+</i><i class="cross tr">+</i><i class="cross bl">+</i><i class="cross br">+</i>
 <figcaption>FIG. 0{k+1}　/　{art}</figcaption><div class="controls"><span>拖动旋转</span><button class="reset" aria-label="重置视角">↺</button><button class="motion"></button></div></figure></div>"""
hero.i=0
s=re.sub('<div class="heading">.*?</button></div>',hero,s)
def label(no,title,info):
 return f'<div class="sectionLabel"><strong><b>{no}</b>{title}</strong><small>{info}</small></div>'
for key,name,info in [('modes','工作路线','选择路线与阶段'),('tabs','资源情境','09:30 — 15:45　/　后仿演练'),('archGrid','技能选择','选择入口，查看调用示范')]:
 a='<div class="'+key+'"'
 s=s.replace(a,label('01',name,info)+a)
idx=s.index('<section class="catalog"')
end=s.index('<div class="sectionLabel">',idx)
catalog=s[idx:end].replace('<h2>已实现技能一览</h2>',label('02','技能索引','03 SKILLS　/　06 ROUTES'))
s=s[:idx]+s[end:]
s=s.replace('<section class="trace">',catalog+'<section class="trace">')
s=s.replace('从验收条件追到证据','03　从验收条件追到证据')
s=s.replace('<aside class="rail">','<aside class="rail"><div class="folio"><i></i>04　/　HANDBOOK</div>')
s=s.replace('SUGAR　/　Scope · Understand · Gate · Act · Review','SUGAR　/　1.1.0　　PERSONAL FIELD GUIDE')
s=s.replace("let id=section?'book'", "requestAnimationFrame(()=>refresh());let id=section?'book'")
s=s.replace('go(location.hash.slice(1),false,false);', (w/'silk.js').read_text()+"""
$('find').onclick=()=>{go('book');$('query').focus()};
function sigil(k){
 let paths='';
 for(let n=0;n<10;n++)paths+=k===0?'<ellipse cx="30" cy="30" rx="25" ry="10" transform="rotate('+n*18+' 30 30)"/>':k===1?'<rect x="11" y="11" width="38" height="38" rx="9" transform="rotate('+n*10+' 30 30)"/>':'<ellipse cx="30" cy="30" rx="'+(6+n*2.1)+'" ry="24" transform="rotate('+(n*6-44)+' 30 30)"/>';
 return '<svg aria-hidden="true" viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width=".98">'+paths+'</svg>'
}
all('#archButtons button').forEach((b,i)=>b.insertAdjacentHTML('afterbegin',sigil(i)));
all('.stage').forEach((b,i)=>b.insertAdjacentHTML('beforeend','<i>0'+(i+1)+'</i>'));
go(location.hash.slice(1),false,false);""")
(w/'ui.html').write_text(s)
