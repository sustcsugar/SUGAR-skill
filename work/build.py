from pathlib import Path
import markdown,re,json,html,shutil
from bs4 import BeautifulSoup
w=Path(__file__).resolve().parent
b=w.parent/'outputs/SUGAR-1.1.0'
r=b/'skills/sugar/references'
def rd(path): return path.read_text().strip()
def op(name,level):
    s=rd(r/(name+'.md'))
    s=re.sub(r'\[([^]]+)\]\([^)]+\.((?:md)|json|py)\)',r'**\1**',s)
    s=re.sub(r'^(#+) ',lambda m:'#'*level+m[1]+' ',s,flags=re.M)
    return s
chap={int(f.stem):rd(f) for f in (w/'guide').glob('*.md')}
chap[7]='## 六条路线 · 逐阶段操作卡\n\n这六张卡和主技能实际读取的操作文件来自相同文本。可以把任意一张单独给执行者，另附任务边界和验收。阅读时先看 R 再回 S，确认你需要的终点。\n\n'+'\n\n'.join(op(m,2) for m in ('debug','build','research','review','learn','operate'))
chap[9]=rd(w/'schedule/plan-guide.md')
chap[10]+='\n\n'+op('recovery',2)
chap[11]+='\n\n'+op('personal',2)
chap[12]=rd(w/'lab/lab-guide.md')
chap[14]+='\n\n'+op('unused',2) if False else '\n\n'+rd(b/'skills/sugar-evolve/references/scenarios.md').replace('# 公开回归题','### 公开回归题')
toc=[];content=[];sections=[]
for i in sorted(chap):
    title,body=chap[i].split('\n',1)
    key=f'c{i:02}'
    title=title.lstrip('# ')
    toc.append(f'{i}. [{title}](#{key})')
    content.append(f'<a id="{key}"></a>\n\n## {i:02}　{title}\n\n'+body.strip())
    doc=BeautifulSoup(markdown.markdown(body,extensions=['tables','fenced_code','sane_lists']),"html.parser")
    for t in doc.find_all('table'):
        t.wrap(doc.new_tag('div',attrs={'class':'tableWrap','tabindex':'0'}))
    for a in doc.find_all('a'):
        a['rel']='noopener noreferrer';a['target']='_blank'
    for pre in doc.find_all('pre'):
        if 'language-text' in str(pre) or 'language-bash' in str(pre):
            pre.wrap(doc.new_tag('div',attrs={'class':'codeWrap'}))
    sections.append(f'<section id="{key}" class="chapter"><div class="cap">SUGAR　/　{key[1:]}　</div><h2>{title}</h2>{doc}</section>')
intro='# SUGAR · 个人工作方法与技能手册\n\n**1.1.0　｜　2026.12.15　｜　数字 IC · 工具开发 · 调研 · 学习 · 事务**\n\n先把完成条件写清，再决定下一步值不值得做。遇到反例，退到最早失效的前提。\n\n'
(b/'SUGAR.md').write_text(intro+'\n'.join(toc)+'\n\n'+'\n\n'.join(content)+'\n')
if (w/'ui.html').exists():
    page=rd(w/'ui.html').replace('<!--DOCUMENT-->','\n'.join(sections))
    (b/'SUGAR.html').write_text(page)
print('chapters',len(chap),'characters',len(rd(b/'SUGAR.md')),'tables',rd(b/'SUGAR.md').count('|---') )
