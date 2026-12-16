const $=id=>document.getElementById(id),all=q=>[...document.querySelectorAll(q)],put=(k,v)=>$(k).textContent=v;
const stages=[
['S','Scope','界定','定义可交付结果','要交给谁，怎样才算完成？','先把完成条件、不能触碰的范围和时间写清楚。自己能查到的事实先查，只把会改变目标或风险承担的取舍留给用户。','目标、非目标、验收条件 AC','能说出一个可观察的结果和操作边界。'],
['U','Understand','求证','查事实与反例','哪个事实会改变判断？','固定当前版本，对照原始材料，拆开已知、推测与未知。给最可能的解释找一个竞争解释，优先做能区分两者的检查。','基线、原件定位、两个预测','能选择下一动作，或能描述一个有判别力的实验。'],
['G','Gate','决策','做、试、等或停','现在值得承诺哪一步？','先排除不满足硬条件的选项，把待证项单列。比较现状和最小替代，核对时间、资源、权限与恢复成本，决定做、试、等或停。','决定 D、任务 T、前置与排期','有一项能开始的任务，或写明等待对象、复查时点和停止理由。'],
['A','Act','执行','做最小验证单元','最小动作能检验哪个预期？','限定一张票的写入范围，先留下基线，再做一次可观察的变更或实验。只并行安排输入明确、互不覆盖的工作，保留失败证据。','当前产物、观察结果、异常记录','实际结果能和预期比较。失败也应留下可复查的位置。'],
['R','Review','验收','逐项核对与学习','哪些结论经得起复核？','先按验收条件核对集成结果，再检查质量与反例。分别报告通过、失败和未验证。交代适用边界，值得复用的经验留作改进候选。','AC 与证据 E 的对照、剩余风险','必要验收已通过才称完成。否则转回最早失效的阶段，或交接阻塞。']
];
const routes=[
['调试','debug','后仿换种子就通过了',13,'对照后仿日志找首处分歧，只读定位，15:45 前给出证据与未决项。',[
'先把交付定为定位报告。原始失败必须保留，禁止改工程。只知道更换随机种子后通过，还不能确认根因。',
'对齐网表、时延标注、工况、种子和采样时标。要区分接口先偏离，还是检查器在不合适的时刻取值。',
'如果仿真许可 11:00 才确认，连续 95 分钟的作业午前放不下。重放保持待办，另排离线资料核对。',
'固定原失败输入，在获准环境重放。若暂时不能跑，先比较历史日志与约束，留下最小重放请求。',
'把首次异常时间、信号与预测逐条对照。若只有换种子后通过，结论停在相关线索，不能报告已修复。']],
['构建','build','插件的同步预览',12,'给插件设计并实现只读同步预览。用隔离数据验证同名、改名和取消，不访问真实库。',[
'目标是用户能在同步前看到差异。取消后外部写请求数必须为零。同名不同源的任务应分列。',
'先查真实导出是否包含稳定身份。项目和标题都能改名时，不能仅按显示名称连接记录。',
'先做只读差异列表，无法定位身份的行标待核。计算和界面分开，先定数据合同，再并行推进。',
'用两条同名记录、一次改名和一次取消检查状态转换，给写入入口加计数器，在隔离环境运行。',
'在集成版本核对可见列表和外部写计数。合成模型通过，只能支持对应机制，真实插件单独验收。']],
['调研','research','两种计算平台怎么选',6,'比较两个候选平台和现状。先统一模型、精度与延迟口径，给出一手证据和翻转条件。',[
'交付一个受工作负载约束的选型建议。先问清 20 毫秒指平均延迟还是第 99 百分位。',
'回到手册与原始报告。厂商峰值和实测延迟分列，记录版本、输入、批量与测量边界。',
'若乙的延迟未知却可能显著降低迁移成本，优先试乙。预算不够就写条件建议，不能把未知当达标。',
'按同一输入、预热方式和测量区间做对照。无硬件时，交付可执行的测量设计和资料局限。',
'给建议和最有力的反对理由。若成本权重或尾部延迟改变会导致翻案，把这个条件写入决定。']],
['审查','review','一次同步改动能合入吗',7,'只审查同步变更是否会丢任务或重复创建，给触发路径、严重度、证据和复验方法。',[
'锁定改动版本和比较基线。终点为合并意见，不直接改动代码。',
'追踪远端写入、本地缓存和回执的顺序。若回执丢失，局部成功是否会使下一次同步重复创建？',
'先验同名、改名和丢回执，再查并发、历史兼容与恢复路径。让只读调查者独立找反例。',
'隔离重放超时场景，同时检查两端记录数。将原有问题和当前改动引入的问题分开。',
'列阻塞、建议和待核项。审查已完成仍可建议暂缓合并，标明未覆盖的并发条件。']],
['学习','learn','读懂四拍握手时序',7,'用四拍时序解释反压，演示一次，给一道变式和答案，不保存笔记。',[
'目标是从一张新时序图读出发生传输的拍数。讲解完成与读者掌握分开判断。',
'先固定本例的采样约定。双方在上升沿同时为 1 才成交，单看有效信号不能确定传输。',
'选一个等待拍、两个连续成交拍和一个空闲拍。再变动一拍就绪信号，检验能否迁移。',
'有效信号 1110，就绪信号 0111。第 2、3 拍成交。若第 3 拍就绪变为 0，会怎样？',
'变式仅第 2 拍成交。解释为何等待拍不能计入。未观察到用户作答时，不宣称其已经掌握。']],
['事务','operate','任务创建后加入清单超时',11,'请只拟飞书部分成功后的恢复步骤，说明如何确认成员关系，不执行真实写入。',[
'先区分拟定恢复方案和授权实际操作。本例只要方案，不发起任何写入。',
'保留创建返回的任务标识。核对目标清单成员关系与身份，必要时检查分页和可见性延迟。',
'任务存在且不在目标清单才需补加。若无法判断，保留待核状态并指定下一次检查。',
'若另有执行授权，仅补加原任务到指定清单。不得因加清单超时重新创建任务。',
'同时回读任务和清单成员关系。分开报告创建、入单和实际工作是否办妥。']]
];
const back=[
[1,'冻结依赖旧解释的工作。固定输入，找一个能让两种解释产生不同预测的最小检查。'],
[0,'重写目标、非目标和验收版本，核对新范围的权限。保留不受影响的工作。'],
[2,'保留事实，重排依赖和资源。不能按时交付时给出缩小范围或改期的代价。'],
[3,'保留失败输入，在隔离范围修正当前单元，再跑原例和相邻路径。'],
[4,'在集成版本补采证据。若真实结果失败，再按原因退回，不能复用旧版通过记录。'],
[1,'先暂停写入。查回执与目标系统，确认哪些步骤已完成。未能判断时禁止盲目重放。']
];
let route=0,step=0,sit=0;
const on=(el,v)=>el.setAttribute('aria-pressed',String(v));
function render(){
const st=stages[step],rt=routes[route];
all('#routes button').forEach((b,i)=>on(b,i==route));all('#stages button').forEach((b,i)=>on(b,i==step));
put('point','0'+(step+1)+' / 05　'+st[1].toUpperCase()+'　·　'+st[2]);put('question',st[4]);put('do',st[5]);put('output',st[6]);put('gate',st[7]);
put('exampleTitle',rt[0]+'示例　/　'+rt[2]);put('example',rt[5][step]);put('prompt','$sugar-decide '+rt[1]+' '+rt[4]+' '+['先明确验收和边界。','先列事实、未知和反例。','先给决定和排期。','按最小验证单元推进。','逐项核对当前证据。'][step]);
put('prev',step?'← '+stages[step-1][2]:'查看主线说明　↗');put('next',step==4?'新一轮　↺':stages[step+1][0]+'　'+stages[step+1][2]+'　→');
put('related','第 '+rt[3]+' 章　↗');$('related').onclick=()=>go('c'+String(rt[3]).padStart(2,'0'))
}
function buttons(id,data,html,cb,cls=''){data.forEach((d,i)=>{let el=document.createElement('button');el.innerHTML=html(d,i);if(cls)el.className=cls;el.onclick=()=>cb(i);$(id).appendChild(el)})}
buttons('routes',routes,x=>x[0]+'<span>'+x[1]+'</span>',i=>{route=i;render()});
buttons('stages',stages,x=>'<b>'+x[0]+'</b><div class="en">'+x[1]+'</div><span>'+x[2]+'</span><small>'+x[3]+'</small>',i=>{step=i;render()},'stage');
$('next').onclick=()=>{step=(step+1)%5;render()};$('prev').onclick=()=>{if(step){step--;render()}else go('c05')};
function showBack(v){$('recovery').hidden=!v;let [n,t]=back[$('error').selectedIndex];all('.stage').forEach((b,i)=>b.classList.toggle('back',v&&n==i));put('backHint',t);put('returnBtn','返回 '+stages[n][0]+' · '+stages[n][2]+' →');$('returnBtn').onclick=()=>{step=n;showBack(false);render()}}
$('backLink').onclick=()=>showBack($('recovery').hidden);$('hideBack').onclick=()=>showBack(false);$('error').onchange=()=>showBack(true);
async function copy(el,s){let ok=false;try{await navigator.clipboard.writeText(s);ok=true}catch{const t=document.createElement('textarea');t.value=s;document.body.appendChild(t);t.select();try{ok=document.execCommand('copy')}catch{}t.remove()}if(!ok){window.prompt('请选择并复制',s);return}let orig=el.dataset.label||el.textContent;el.dataset.label=orig;el.textContent='已复制 ✓';setTimeout(()=>el.textContent=orig,1500)}
$('copy').onclick=()=>copy($('copy'),$('prompt').textContent);
render();
const archData=[
['$sugar-decide','关键决策','选择会改变路线时','U → G','先做哪项决定？','拆开能查清的事实与需要选择的偏好，按依赖关系分轮澄清。先检查硬约束，再比较现状和备选。','候选、必须满足的条件、能推翻首选的反例','D、状态、适用边界、何时重开。未经授权不实施。','两个项目各有一条同名同序号任务。项目名也能改。本周要不要合并？只给决策。','c06','调研与决策'],
['$sugar-decide','日常工作','按交付物选一条路线','S → U → G → A → R','一条主线，六种完成条件','定位原因、交付工具、给出建议、审查风险、学会判读或完成事务。每次保留一种主要交付物，其余路线只解决当前的阻塞。','目标、验收口径、约束、已知材料','最终工件、验收证据、未验证项和恢复点。','只读诊断同步故障。区分身份冲突与超时重试，给出能复验的证据。','c05','主线与开发步骤'],
['$sugar-evolve','方法改进','有可重放的失败时','R → 评估 → 新版本','这条经验值得变成规则吗？','先找最小失败和不应该触发的反例。在隔离副本上比较基线和候选，先约定判据与成本上限。','失败证据、旧版、候选变化、未见过的题','保留、补证、试用、推广或撤回的判决与依据。','评估“每次同步都要查远端”是否过宽。列反例和受控试用计划，不改正式版。','c14','升级与评估']];
function arch(i){let a=archData[i];all('#archButtons button').forEach((b,j)=>on(b,i==j));['archId','archHead','archBody','archIn','archOut'].forEach((k,j)=>put(k,a[j+3]));put('archPrompt',a[0]+' '+a[8]);put('archDoc',a[10]+'　↗');$('archDoc').onclick=()=>go(a[9])}
buttons('archButtons',archData,x=>'<div class="serial">'+x[0]+'</div><b>'+x[1]+'</b><small>'+x[2]+'</small>',arch);
arch(1);$('copyArch').onclick=()=>copy($('copyArch'),$('archPrompt').textContent);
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
function schedule(i){sit=i;const z=situations[i];all('#situations button').forEach((b,j)=>on(b,i===j));$('metrics').innerHTML=['排入部分结束','未排入','距计划收工线'].map((t,n)=>'<div><span class="small muted">'+t+'</span><b>'+z[n+1]+'</b></div>').join('');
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
function filter(){
 let q=$('query').value.trim().toLowerCase(),count=0;
 chapters.forEach((c,i)=>{
 c.querySelectorAll('mark').forEach(m=>m.replaceWith(document.createTextNode(m.textContent)));c.normalize();
 let ok=!q||c.textContent.toLowerCase().includes(q);c.hidden=!ok;all('#index a')[i].hidden=!ok;
 if(ok){count++;if(q){let it=document.createTreeWalker(c,NodeFilter.SHOW_TEXT);let nodes=[];while(it.nextNode())if(it.currentNode.parentNode.tagName!=='BUTTON')nodes.push(it.currentNode);
 for(let t of nodes){let p=t.nodeValue.toLowerCase().indexOf(q);if(p<0)continue;let f=document.createDocumentFragment(),s=t.nodeValue;
 while(p>=0){f.appendChild(document.createTextNode(s.slice(0,p)));let m=document.createElement('mark');m.textContent=s.slice(p,p+q.length);f.appendChild(m);s=s.slice(p+q.length);p=s.toLowerCase().indexOf(q)}f.appendChild(document.createTextNode(s));t.replaceWith(f)}}}
 });put('found',count+' / 16 章');$('none').hidden=count>0;
}
$('query').oninput=()=>{filter();window.scrollTo(0,0)};
function go(key,keep=false,push=true){
 let target=$(key),section=target?.classList.contains('chapter')?target:null;
 let id=section?'book':(['home','schedule','architecture','book'].includes(key)?key:'home');
 for(let a of ['home','schedule','architecture','book'])$(a).hidden=(a!==id);
 all('nav button').forEach(b=>on(b,b.dataset.tab===id));
 if(!keep&&$('query').value){$('query').value='';filter()}
 if(push&&location.hash!=='#'+key)history.pushState(null,'','#'+key);
 if(section)(section.querySelector('mark')||section).scrollIntoView({block:'start'});else window.scrollTo(0,0);highlight()
}
function highlight(){if($('book').hidden)return;const vis=chapters.filter(c=>!c.hidden),c=vis.filter(n=>n.getBoundingClientRect().top<145).pop()||vis[0];all('#index a').forEach(a=>a.classList.toggle('sel',a.hash==='#'+c?.id))}
all('[data-tab]').forEach(b=>b.onclick=()=>go(b.dataset.tab));all('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));$('toc').onclick=()=>go('book',true);$('print').onclick=()=>window.print();
window.addEventListener('scroll',highlight,{passive:true});
window.addEventListener('hashchange',()=>go(location.hash.slice(1),true,false));
window.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();go('book');$('query').focus()}});
go(location.hash.slice(1),false,false);
