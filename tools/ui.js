const $=id=>document.getElementById(id),all=q=>[...document.querySelectorAll(q)],put=(k,v)=>$(k).textContent=v;
const on=(el,v)=>el.setAttribute('aria-pressed',String(v));
function buttons(id,data,html,cb,cls=''){data.forEach((d,i)=>{let el=document.createElement('button');el.innerHTML=html(d,i);if(cls)el.className=cls;el.onclick=()=>cb(i);$(id).appendChild(el)})}
async function copy(el,s){let ok=false;try{await navigator.clipboard.writeText(s);ok=true}catch{const t=document.createElement('textarea');t.value=s;document.body.appendChild(t);t.select();try{ok=document.execCommand('copy')}catch{}t.remove()}if(!ok){window.prompt('请选择并复制',s);return}let orig=el.dataset.label||el.textContent;el.dataset.label=orig;el.textContent='已复制 ✓';setTimeout(()=>el.textContent=orig,1500)}
const stages=[['','Fold','折页','','纸面沿中轴转折，形成连续的 S 形。'],['','Orbit','环绕','','从侧面观察纸页之间的空隙。'],['','Fan','扇面','','绕中心展开的页片。'],['','Tower','叠塔','','旋转视角，观察边缘的错位。'],['','Twist','扭转','','纸页围绕轴线逐层转动。']]
let step=0,sit=0
/*PAPER*/
refresh(0)
const registry=/*REGISTRY*/
const skills={
 go:['选择下一步','目标与已有进展','我需要比较两个方案，已有测试记录。请推荐下一步技能，说明原因并给出一条可用指令。',1,['decide','check']],
 check:['盘点项目记录','项目目录和既有文档','检查当前项目中 TODO、ISSUE、ADR 的位置。先列出冲突，让我确认后再调整。',11,['go','decide']],
 decide:['做出关键取舍','一个具体例子和未决问题','同步时同一编号改了标题，应更新还是新增？请先和我讨论判据，暂不实施。',6,['spec','grilling']],
 sharpen:['改写任务请求','原始想法和预期结果','把“提高同步可靠性”改写为可验证的开发请求，保留原有范围。',1,['decide','spec']],
 reframe:['找到准确的术语','原话和使用情境','帮我准确表达“重复发送后仍然只有一条记录”，给出术语和反例。',15,['domain-modeling','decide']],
 grilling:['分轮追问','方案和仍有争议的假设','逐轮追问离线同步方案中尚未解决的选择，每题给出推荐理由。',7,['decide','spec']],
 'grill-with-docs':['访谈并记录决定','问题、项目上下文与已有文档','与我讨论双向同步的冲突处理规则，边讨论边记录术语，必要时提议建立 ADR。',7,['spec']],
 'domain-modeling':['整理领域模型','领域概念、业务规则和边界案例','核对“来源编号”和“记录身份”的区别，将已确认的定义写入项目术语表。',15,['spec','decide']],
 spec:['形成可验收的规格','已确认的行为、范围和分歧','把已确定的同步行为收成一份规格，给需求编号并列出可观察的验收条件。',5,['implement-spec','implement']],
 implement:['实施单项改动','一张工作票或明确的局部改动','按工作票修复重复创建记录的问题，验证原始失败能否重现及修复。',5,['review','tdd']],
 'implement-spec':['集成交付完整规格','需求规格、多张工作票和依赖','根据现有 spec 拆解依赖，安排实施与集成，逐条核对验收证据。',8,['review']],
 tdd:['从失败测试开始','一个可以观察的行为','用失败测试复现同一请求重试两次后重复创建的问题，再做最小修复。',5,['implement','review']],
 review:['审查一次变更','代码差异和验收依据','审查这次改动在回执丢失时是否会产生重复记录，标出证据和风险。',12,['implement','evolve']],
 architecture:['分析软件架构','代码库、模块边界和变更场景','分析同步模块与存储层的耦合，指出值得拆分的边界及验证方式。',4,['spec','review']],
 'architecture-ic':['绘制硬件架构图','RTL、模块清单或硬件设计说明','根据模块例化和端口定义绘制微架构图。先汇总模块清单，等我确认后再建拓扑。',7,['grill-with-docs','review']],
 evolve:['复盘与改进方法','可重放的失败和对照案例','复盘一次漏验收问题，用对照案例判断哪些改进值得长期保留。',14,['create-skill','spec']],
 'create-skill':['创建与改进技能','重复流程、目标范围与验收案例','把刚才核对版本号的流程做成项目技能，检查已有技能并回放正例和反例。',14,['evolve','go']]
}
const groups=[
 ['还没想清','Explore','go decide sharpen reframe','M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0M9 15l2-5 5-2-2 5z'],
 ['已有项目','Project','check architecture domain-modeling go','M2 7h8l2-3h9v15H2zM2 10h19'],
 ['讨论记录','Notes','spec grill-with-docs grilling domain-modeling','M3 4h18v13H9l-5 4v-4H3zM7 9h10M7 12h6'],
 ['规格与工单','Build','implement implement-spec tdd spec','M5 3h14v18H5zM8 8h8M8 12h8M8 16h5'],
 ['代码与变更','Code','review architecture tdd evolve create-skill','M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18'],
 ['硬件设计','Hardware','architecture-ic grill-with-docs decide','M5 5h14v14H5zM9 9h6v6H9zM9 1v4M15 1v4M9 19v4M15 19v4M1 9h4M1 15h4M19 9h4M19 15h4']
]
const ids=Object.keys(skills),nameOf=k=>'$sugar-'+k
let selected,active
const drafts=new Map()
function pick(k){
 if(selected)drafts.set(selected,$('brief').value)
 selected=k
 const [title,input,example]=skills[k]
 put('pickName',nameOf(k));put('pickTitle',title);put('pickBody','准备材料　'+input)
 $('brief').value=drafts.get(k)??example
 all('#intents button').forEach(el=>on(el,el.dataset.skill===k))
}
function choose(i,scroll=true){
 for(const id of ['stages','materials'])all('#'+id+' button').forEach((e,j)=>on(e,i===j))
 $('intents').replaceChildren()
 groups[i][2].split(' ').forEach(k=>{
 const b=document.createElement('button');b.dataset.skill=k;b.textContent=skills[k][0];b.onclick=()=>pick(k);$('intents').append(b)
 })
 pick(groups[i][2].split(' ')[0])
 if(scroll)focusWork()
}
buttons('stages',groups,g=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+g[3]+'"/></svg><span class="stageText"><span>'+g[1]+'</span><b>'+g[0]+'</b></span>',choose,'stage')
buttons('materials',groups,g=>g[0],i=>choose(i,false))
choose(0,false)
$('copy').onclick=()=>copy($('copy'),nameOf(selected)+' '+$('brief').value.trim())
function arch(k){
 active=k
 const [title,input,example,doc,next]=skills[k]
 put('archId',nameOf(k));put('archHead',title);put('archIn',input);put('archPrompt',nameOf(k)+' '+example)
 const row=all('#architecture table tbody tr').find(r=>r.cells[1].textContent.trim().split(/[（ ]/)[0]===nameOf(k))
 put('archBody',row?.cells[0].textContent||title)
 $('archDoc').onclick=()=>go('c'+String(doc).padStart(2,'0'))
 all('#directory button').forEach((b,i)=>on(b,ids[i]===k))
 const info=registry['sugar-'+k]
 $('deps').replaceChildren();$('links').replaceChildren()
 function link(id,key,label){
 const b=document.createElement('button');b.className='link';b.textContent=label+' ↗';b.onclick=()=>arch(key);$(id).append(b)
 }
 for(const [field,prefix] of [['required','必需'],['optional','可选']])for(const dep of info[field]||[])link('deps',dep.slice(6),prefix+' · '+dep)
 if(!$('deps').children.length)put('deps','可独立使用')
 next.forEach(key=>link('links',key,skills[key][0]))
}
buttons('directory',ids,(k,i)=>'<em>'+String(i+1).padStart(2,'0')+'</em>'+skills[k][0],i=>{arch(ids[i]);if(innerWidth<760)$('passport').scrollIntoView({block:'start'})})
arch('go')
$('inspect').onclick=()=>{go('architecture');arch(selected);$('passport').scrollIntoView({block:'start'})}
$('copyArch').onclick=()=>copy($('copyArch'),$('archPrompt').textContent)

const trail=[['AC-2','重放不重复','可观察条件','同一来源已经写入，第一次回执丢失。第二次请求后，接收端仍应只有一条，客户端拿到原来的编号。'],['D-1','稳定身份','取舍与边界','使用来源库与任务编号共同标识对象。只有接收端能按键复用记录时，才认为自动重放可以安全进行。'],['T-2','只换本地索引','先隔离一个变量','保留接收端逻辑。局部修改能消除同名碰撞，却可能仍有重复写入。去看接收端实际行数。'],['E-2','仍创建两条','反例 · 退回 U','本地只缓存了 R2，接收端却同时有 R1 和 R2。证据见 observed.txt 第 24–25 行。回 U 查写入和回执的顺序，再回 G 核对接收端能力。'],['T-3 → E-3','接收端复用','回到 R 核验','重试返回 R1。最终组十个用例通过，接收端只留一条。本例未验证真实接口、并发和去重键过期。']];
function trace(i){all('#traceGrid button').forEach((b,j)=>on(b,i===j));put('traceText',trail[i][3])}
buttons('traceGrid',trail,x=>'<b>'+x[0]+'</b><strong>'+x[1]+'</strong><small>'+x[2]+'</small>',trace);trace(3);

const jobs=[
['许可占位','仅用于模拟 09:30 至 11:00 仿真器不可用。复查时刻不能保证获得许可。'],
['固定复现条件','工程师先锁定版本、角点、种子、检查器和命令。缺少输入就标记依赖受阻。'],
['原种子重放','依赖 T-1 与可用许可。仿真器独占连续 95 分钟，留下运行标识、日志与波形。'],
['核对时延标注','依赖 T-1。分析代理检查约束、标注报告和未覆盖的实例，记录定位符。'],
['比对历史日志','依赖 T-1。与 T-3 共享分析代理，需串行。记录两次运行差异和比较边界。'],
['对齐首处分歧','依赖 T-2、T-3、T-4。工程师与分析代理共同核验，午休前后各 25 分钟。'],
['复核并交接','依赖 T-5。复核原始证据，区分已知、待证和下一次实验。'],
['离线比对','依赖 T-3、T-4。工程师和分析代理一起定位现有资料能支持到哪一步。原重放仍未完成。'],
['离线简报','依赖 T-7。核对缺口与重放请求，交一份阶段性简报。资料不全就只交缺口。']];
const fixed=[[1,0,0,20],[3,2,20,75],[4,2,75,125]],finals=n=>[[n,0,125,150],[n,2,125,150],[n,0,240,265],[n,2,240,265],[n+1,0,265,305]];
const situations=[
['正常可用','14:35','0 项','40 分钟','计划可排','上午仿真和资料核对并行。分析代理先后占用 105 分钟，比重放多 10 分钟。整轮经过 215 个工作分钟，结果仍需实际验证。','schedule/plan',[...fixed,[2,1,20,115],...finals(5)],5,'原计划六项均排入'],
['许可待查','11:35','3 项','待定','保留阻塞','T-2 无法启动，T-5 和 T-6 随之等待。11:35 只是当前已排入部分的结束时刻。可查约束和旧日志，不能承诺定位。','post-sim/blocked',fixed,4,'未排入　T-2、T-5、T-6'],
['假设 11:00 获证','15:05','2 项','缺 80 分钟','午前放不下连续重放','11:00 到午休只有 60 分钟，95 分钟重放最早下午 15:05 结束。后续复核还要 90 分钟，距硬截止仍缺 50 分钟。','post-sim/at-1100',[...fixed,[0,1,0,90],[2,1,240,335]],2,'未排入　T-5、T-6'],
['改交离线简报','14:35','0 项','40 分钟','切换交付范围','离线分支新增 T-7 和 T-8。资料齐全才交离线比对，资料不足则交缺口。原重放、技术验收没有被关闭，变更承诺需由负责人确认。','post-sim/offline',[...fixed,...finals(7)],7,'仅统计离线分支']];
function chooseTicket(id){all('[data-ticket]').forEach(b=>on(b,+b.dataset.ticket===id));$('ticket').innerHTML='<div class="cap">T-'+id+'　/　任务</div><h3>'+jobs[id][0]+'</h3><p>'+jobs[id][1]+'</p>'}
function schedule(i){sit=i;
const [skill,title,text]=[
 ['implement-spec','按规格安排集成','资源可用，核对任务依赖和验收条件后再安排实施。'],
 ['decide','先确认许可边界','许可恢复时间未定，先判断是否等待、并行核验或调整承诺。'],
 ['decide','重新协商截止时间','许可恢复后仍有工时缺口。比较延期和缩小范围的影响。'],
 ['spec','明确离线简报的交付范围','将可交付的证据与仍待重放的技术结论分开记录。']
][i]
put('scenarioTitle',title);put('scenarioText',text);put('scenarioSkill',nameOf(skill)+' ↗')
$('scenarioSkill').onclick=()=>{go('architecture');arch(skill);$('passport').scrollIntoView({block:'start'})}
const z=situations[i];all('#situations button').forEach((b,j)=>on(b,i===j));$('metrics').innerHTML=['排入部分结束','未排入','距计划收工线'].map((t,n)=>'<div><span class="small muted">'+t+'</span><b>'+z[n+1]+'</b></div>').join('');
$('plot').innerHTML='<div class="lane"><div></div><div class="axis">'+['09:30','12:00','13:30','15:15','15:45'].map((a,n)=>'<span style="left:'+ [0,40,64,92,100][n]+'%">'+a+'</span>').join('')+'</div></div>'+['工程师','仿真器','分析代理'].map((n,j)=>'<div class="lane"><b>'+n+'</b><div class="track">'+z[7].filter(y=>y[1]===j).map(([k,_,a,b])=>'<button class="bar" title="'+jobs[k][0]+'" data-row="'+j+'" data-ticket="'+k+'" style="left:'+a/3.75+'%;width:'+(b-a)/3.75+'%">T-'+k+'</button>').join('')+'</div></div>').join('');
const at=t=>String(Math.floor((570+t)/60)).padStart(2,'0')+':'+String((570+t)%60).padStart(2,'0');
$('mobileChart').innerHTML=['工程师','仿真器','分析代理'].map((n,j)=>{
const x=z[7].filter(y=>y[1]===j).sort((a,b)=>a[2]-b[2]);
return '<h4>'+n+'</h4>'+(x.length?x.map(([k,_,a,b])=>'<button class="timeButton" data-ticket="'+k+'"><b>'+at(a)+'–'+at(b)+'</b><span>T-'+k+'　'+jobs[k][0]+'</span></button>').join(''):'<p class="small muted">未排入</p>')}).join('')+'<p class="small muted">12:00–13:30 午休　15:15–15:45 缓冲</p>';
all('[data-ticket]').forEach(b=>b.onclick=()=>chooseTicket(+b.dataset.ticket));put('missing',z[9]);$('explain').innerHTML='<div class="cap">G　/　排期判断</div><h3>'+z[4]+'</h3><p>'+z[5]+'</p>';chooseTicket(z[8])}
buttons('situations',situations,x=>x[0],schedule);schedule(0);
$('planCmd').onclick=()=>copy($('planCmd'),'python3 skills/sugar-implement/scripts/plan.py examples/'+situations[sit][6]+'.json');
const chapters=all('.chapter');
chapters.forEach(c=>{let a=document.createElement('a');a.href='#'+c.id;a.innerHTML='<span class="num">'+c.id.slice(1)+'</span>'+c.querySelector('h2').textContent.split(' · ')[0];a.onclick=e=>{e.preventDefault();go(c.id,true)};$('index').appendChild(a)});
all('.codeWrap').forEach(w=>{const btn=document.createElement('button');btn.textContent='复制';btn.onclick=()=>copy(btn,w.querySelector('code').textContent);w.appendChild(btn)});
const shelves=['全部','入门','实践','复盘','记录']
let shelf=0
buttons('shelves',shelves,x=>x,i=>{shelf=i;$('query').value='';filter();window.scrollTo(0,0)})
for(const code of all('.chapter :not(pre)>code, .catalog td code')){
 const key=code.textContent.slice(7)
 if(!ids.includes(key)||code.textContent!==nameOf(key)||code.closest('a,pre'))continue
 const b=document.createElement('button')
 b.className='skillRef';b.textContent=code.textContent
 b.onclick=()=>{go('architecture');arch(key);$('passport').scrollIntoView({block:'start'})}
 code.replaceWith(b)
}
function filter(){
 all('#shelves button').forEach((b,i)=>on(b,shelf===i))

 let q=$('query').value.trim().toLowerCase(),count=0;
 chapters.forEach((c,i)=>{
 c.querySelectorAll('mark').forEach(m=>m.replaceWith(document.createTextNode(m.textContent)));c.normalize();
 let ok=(!shelf||shelf===(i<5?1:i<13?2:i<16?3:4))&&(!q||c.textContent.toLowerCase().includes(q));c.hidden=!ok;all('#index a')[i].hidden=!ok;
 if(ok){count++;if(q){let it=document.createTreeWalker(c,NodeFilter.SHOW_TEXT);let nodes=[];while(it.nextNode())if(it.currentNode.parentNode.tagName!=='BUTTON'||it.currentNode.parentNode.classList.contains('skillRef'))nodes.push(it.currentNode);
 for(let t of nodes){let p=t.nodeValue.toLowerCase().indexOf(q);if(p<0)continue;let f=document.createDocumentFragment(),s=t.nodeValue;
 while(p>=0){f.appendChild(document.createTextNode(s.slice(0,p)));let m=document.createElement('mark');m.textContent=s.slice(p,p+q.length);f.appendChild(m);s=s.slice(p+q.length);p=s.toLowerCase().indexOf(q)}f.appendChild(document.createTextNode(s));t.replaceWith(f)}}}
 });put('found',count+' / 17 章');$('none').hidden=count>0;
}
$('query').oninput=()=>{shelf=0;filter();window.scrollTo(0,0)};
function go(key,keep=false,push=true){
 let target=$(key),section=target?.closest('.chapter')||null;
 let id=section?'book':(['home','schedule','architecture','book'].includes(key)?key:'home');
 for(let a of ['home','schedule','architecture','book'])$(a).hidden=(a!==id);
 all('nav button').forEach(b=>on(b,b.dataset.tab===id));
 if(section&&section.hidden)keep=false;
 if(!keep&&($('query').value||shelf)){shelf=0;$('query').value='';filter()}
 document.title=(section?section.querySelector('h2').textContent:({home:'技能导航',schedule:'排期推演',architecture:'技能架构',book:'完整手册'})[id])+' — SUGAR';
 if(push&&location.hash!=='#'+key)history.pushState(null,'','#'+key);
 if(section)(section.querySelector('mark')||target||section).scrollIntoView({block:'start'});else window.scrollTo(0,0);highlight()
}
function highlight(){if($('book').hidden)return;const vis=chapters.filter(c=>!c.hidden),c=vis.filter(n=>n.getBoundingClientRect().top<145).pop()||vis[0];all('#index a').forEach(a=>a.classList.toggle('sel',a.hash==='#'+c?.id))}
all('[data-tab]').forEach(b=>b.onclick=()=>go(b.dataset.tab));all('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));$('toc').onclick=()=>go('book',true);$('print').onclick=()=>window.print();
window.addEventListener('scroll',highlight,{passive:true});
window.addEventListener('hashchange',()=>go(location.hash.slice(1),true,false));
window.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();searchBook()}});
filter();go(location.hash.slice(1),false,false);
