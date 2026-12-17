"""Run after compiling all four examples. Arguments: original sugar directory, output directory."""
from pathlib import Path
import base64, hashlib, html, json, sys, csv
import pymupdf as pdf

src, out = map(Path, sys.argv[1:3])
def read(p):
    return json.loads(p.read_text(encoding='utf-8-sig'))

def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

def inline(p):
    return 'data:image/svg+xml;base64,' + base64.b64encode(p.read_bytes()).decode()

names=['01-overview','02-pipe','03-tree','04-timing']
titles=['Streaming OSD architecture','One window engine','Ordered alpha reduction','Pipeline timing and page update']
caps=[
'The proposed RGB888 pipeline accepts one pixel per cycle. A 22-bit position and validity tuple is broadcast to eight independent window engines and the background selector. Each engine receives its own 258-bit configuration. Port counts describe logical access, without assuming a physical SRAM banking scheme.',
'Text and indexed logos share a two-read datapath. Port A returns a descriptor or an index word at T4. Port B returns a glyph row or palette entry at T5. The engine scales opacity and registers straight RGB and valid at T6. Invalid lanes emit transparent black.',
'Slot 7 has the highest priority. Each upper input is the foreground operand. The three stages reduce eight layers to one premultiplied RGBA value, with rounding and saturation at each node. T10 composites the result over opaque RGB. The output register updates at T11.',
'The proposed pipeline has a target latency of ten pixel periods. The lower panel shows event order across asynchronous domains. A separate ten-cycle drain follows page activation. The acknowledgement returns to the APB domain before the previous page is released.'
]
summary=pdf.open()
report={}
for i,n in enumerate(names):
    r=read(out/(n+'.report.json'))
    assert r['ok'] and r['crossings']==0 and r['browser']=='pass' and r['contract']=='checked'
    d=pdf.open(out/(n+'.pdf'))
    assert len(d)==1 and not d[0].get_images()
    assert all(d.extract_font(f[0])[3] for f in d[0].get_fonts())
    size=min(s['size'] for b in d[0].get_text('dict')['blocks'] for l in b['lines'] for s in l['spans'])
    assert size>=8
    report[n]=dict(minPDFpt=round(size,2),widthPt=d[0].rect.width,fontsEmbedded=True,crossings=r['crossings'],sha256=digest(out/(n+'.pdf')))
    page=summary.new_page(width=576,height=566)
    page.insert_text((30,26),'OSD    /    DVP24                                          PROPOSED MICROARCHITECTURE                                          0'+str(i+1),fontsize=9,color=(.24,.36,.45))
    page.show_pdf_page(pdf.Rect(30,44,546,44+d[0].rect.height),d,0)
    y=66+d[0].rect.height
    page.insert_text((32,y),'Fig. '+str(i+1)+'.  '+titles[i],fontsize=12,fontname='hebo')
    assert page.insert_textbox(pdf.Rect(32,y+10,544,558),caps[i],fontsize=10.5,lineheight=1.3)>=0
summary.save(out/'OSD-figures.pdf',garbage=4,deflate=True)
(out/'captions.md').write_text('\n\n'.join('**Fig. '+str(i+1)+'. '+t+'.** '+caps[i] for i,t in enumerate(titles)),encoding='utf8')

old=read(src/'top/diagram.scene.json')
new=read(out/'01-overview.scene.json')
tree=read(out/'03-tree.scene.json')
index={n['id']:n for n in new['nets']}
paths={p['id'] for p in tree['paths']}
group={m:b['id'] for b in new['blocks'] for m in b.get('members',[])}
mapping={
'apb.req':'apb3','csr.rsp':'apb3','csr.commit':'commit','cdc.status':'status','cdc.out2':'snapshot',
'cfg.out1':'ack','rx.out1':'video','csr.write':'write','coord.frame_start':'frame_start','bg.out1':'delay',
'delay.out1':'bgMix','sync.out1':'outTiming','blend2_0.out2':'fg','mix.out2':'rgb'}
rows=[]
for w in old['wires']:
    f,t=w['from'],w['to']
    a,b=f.split('.')[0],t.split('.')[0]
    ref=mapping.get(f)
    how='图 1 直连'
    if a=='din' or b=='dout':
        assert group.get(a)==b or group.get(b)==a
        ref='RX / TX';how='图 1 合并外部边界'
    elif f=='rx.out2':
        ref='video + timing';how='图 1、4 按设计文档改为 T2 起延'
    elif f=='coord.out2':
        ref='base + xy';how='图 1 拆成 RGB24 和 XYV22'
    elif a.startswith('blend') and b.startswith('blend'):
        def red(name):
            level,k=name[5:].split('_')
            return 'reduce_'+str(int(level)+1)+'_'+k
        ref=red(a)+' → '+red(b)+(' F' if t.endswith('in0') else ' B')
        assert ref in paths
        how='图 3 树内边'
    elif a.startswith('pipe') and b.startswith('blend'):
        op='Slot '+a[4:]+' → reduce_1_'+b[-1]+(' F' if t.endswith('in0') else ' B')
        assert op in paths and [a,'front'] in index['layers']['lanes']
        ref=op;how='图 1 向量 + 图 3 有序叶子'
    else:
        if a=='mem' or b=='mem':ref='read' if a!='csr' else 'write'
        if f.startswith('coord.xy'):ref='xy'
        if f.startswith('cfg.win'):ref='config'
        if f.endswith('.asset_err'):ref='asset_err'
        net=index[ref]
        assert [a,b] in net['lanes'] or net['kind']=='interface' and [b,a] in net['lanes'] or [group.get(a,a),group.get(b,b)] in net['lanes'],w
        how={'interface':'图 1 请求与返回合并','broadcast':'图 1 共享广播','named':'图 1 命名引用','bundle':'图 1 向量聚合'}.get(net['kind'],how)
    rows.append([w['key'],ref,how])
assert len(rows)==72
with (out/'trace.csv').open('w',encoding='utf-8-sig',newline='') as f:
    writer=csv.writer(f);writer.writerow(['原始 TOP 接口','新网络或树路径','处理方式']);writer.writerows(rows)
report['original']={str(p.relative_to(src)):digest(p) for p in src.rglob('*') if p.is_file() and p.suffix in ['.html','.svg','.json']}
report['projectedTopEdges']=len(rows)
(out/'verification.json').write_text(json.dumps(report,indent=2),encoding='utf8')
page="""<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>OSD 论文插图评审</title><style>
*{box-sizing:border-box}body{font:16px/1.6 "Segoe UI","Microsoft YaHei",sans-serif;margin:3vw;color:#1b3042;background:#f3f6f8}
h1{font-size:28px}h2{font-size:20px;margin:30px 0 6px}a{color:#075c88;margin-right:14px}
section{display:grid;grid-template-columns:1fr 1fr;gap:18px}article{background:white;padding:16px;border:1px solid #d4dfe7}
img{width:100%;cursor:zoom-in}b{display:block;margin:0 0 10px}table{border-collapse:collapse;width:100%;font-size:14px}
td{padding:6px;border-bottom:1px solid #d6e0e7}dialog{width:96vw;max-width:96vw;border:none}dialog img{cursor:zoom-out}
@media(max-width:900px){section{grid-template-columns:1fr}}</style>
<h1>OSD / DVP24　论文插图对照</h1>
<p>按 7.16 英寸双栏宽度比较。原 TOP 的 328 处交叉降至 0，最小字号从 2.51 pt 提升至 PDF 实测 8.97 pt。新图按阅读任务分层，交叉降幅包含抽象层级变化。单击图像放大。</p>
<a href="OSD-figures.pdf">四图合订 PDF</a><a href="trace.csv">72 条连接对照</a><a href="verification.json">核验数据</a>
<p>时序目标为 1 PPC、10 个像素周期，尚未做 RTL 等价性或 STA。坐标是共享广播，窗口配置为独立向量。G_CFG、frame_start 和错误状态用命名引用，补入 timing_err；同步从 T2 起延。存储体只描述逻辑读口。</p>"""
for i,(folder,desc) in enumerate([('top','系统总览'),('pipe','单窗口微架构'),(None,'有序合成树'),(None,'像素与提交时序')]):
    if i==2:page+='<h2>从原始总览中独立展开的两张专项图</h2><section>'
    if folder:
        r=read(src/folder/'diagram.report.json')
        page+=f'<h2>{desc}</h2><section><article><b>原图　{r["blocks"]} 个模块 · {r["wires"]} 条连接 · {r["crossings"]} 处交叉</b><img src="{inline(src/folder/"diagram.svg")}"></article>'
    n=names[i]
    page+=f'<article><b>Fig. {i+1}　{desc} · 0 处交叉</b><img src="{inline(out/(n+".svg"))}"><p>{caps[i]}</p>'
    page+=''.join(f'<a href="{n}.{x}">{x}</a>' for x in ['pdf','svg','gray.png','ir.json','html'])+'</article>'
    if i!=2:page+='</section>'
page+='<h2>原始 TOP 逐线追溯</h2><table>'+''.join('<tr>'+''.join('<td>'+html.escape(x)+'</td>' for x in row)+'</tr>' for row in rows)+'</table>'
page+='<dialog><img></dialog><script>const d=document.querySelector("dialog");d.onclick=()=>d.close();for(const img of document.querySelectorAll("article img"))img.onclick=()=>{d.firstElementChild.src=img.src;d.showModal()}</script></html>'
(out/'index.html').write_text(page,encoding='utf8')
print('Checked four PDFs and traced',len(rows),'original TOP edges.')

