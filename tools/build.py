from pathlib import Path
import markdown, re
from hashlib import sha256
from art.build import render
from release import package_files
from bs4 import BeautifulSoup
w=Path(__file__).resolve().parent
b=w.parent
docs=b/'docs'
out=b/'outputs'
out.mkdir(exist_ok=True)
version=(b/'VERSION').read_text(encoding='ascii').strip()
if not re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+',version):
    raise ValueError('VERSION 应为 主版本.次版本.修订号')
r=b/'skills/sugar/references'
def rd(path): return path.read_text(encoding='utf8').strip().replace('{{VERSION}}',version)
def op(name,level):
    s=rd(r/(name+'.md'))
    s=re.sub(r'\[([^]]+)\]\([^)]+\.((?:md)|json|py)\)',r'**\1**',s)
    s=re.sub(r'^(#+) ',lambda m:'#'*level+m[1]+' ',s,flags=re.M)
    return s
chap={int(f.stem):rd(f) for f in (docs/'guide').glob('*.md')}
chap[7]='## 六条路线 · 逐阶段操作卡\n\n这六张卡和主技能实际读取的操作文件来自相同文本。可以把任意一张单独给执行者，另附任务边界和验收。阅读时先看 R 再回 S，确认你需要的终点。\n\n'+'\n\n'.join(op(m,2) for m in ('debug','build','research','review','learn','operate'))
chap[9]=rd(docs/'schedule/plan-guide.md')
chap[10]+='\n\n'+op('recovery',2)
chap[11]+='\n\n'+op('personal',2)
chap[12]=rd(docs/'lab/lab-guide.md')
chap[14]+='\n\n'+rd(b/'skills/sugar-evolve/references/scenarios.md').replace('# 公开回归题','### 公开回归题')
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
    if i == 4:
        heading = doc.find('h3', string='已实现技能一览')
        catalog = []
        for node in heading.next_siblings:
            if node.name == 'h3':
                break
            catalog.append(str(node))
    sections.append(f'<section id="{key}" class="chapter"><div class="cap">SUGAR　/　{key[1:]}　</div><h2>{title}</h2>{doc}</section>')
intro=f'# SUGAR · 个人工作方法与技能手册\n\n**{version}　｜　2026.12.15　｜　数字 IC · 工具开发 · 调研 · 学习 · 事务**\n\n先把完成条件写清，再决定下一步值不值得做。遇到反例，退到最早失效的前提。\n\n'
def write(path, text):
    path.write_bytes(text.encode('utf8'))

write(out/'README.md',rd(docs/'package-readme.md')+'\n')
write(out/'SUGAR.md', intro+'\n'.join(toc)+'\n\n'+'\n\n'.join(content)+'\n')
html = render('\n'.join(sections), ''.join(catalog).strip(), version)
write(out/'SUGAR.html', html)
write(b/'SUGAR-site/index.html', html)

files = package_files()
write(out/'CHECKSUMS.sha256', ''.join(
    f'{sha256(path.read_bytes()).hexdigest()}  {name}\n' for name,path in sorted(files.items())))
print('SUGAR', version, 'chapters', len(chap), 'files', len(files))
