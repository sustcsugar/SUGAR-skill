// The map groups by purpose. Only the registry defines installation dependencies.
const families=[
 ['定位与准备','go check assets'],
 ['理解与追问','research in-your-own-words sharpen reframe grill-me grilling grill-with-docs domain-modeling'],
 ['决策与规格','decide spec'],
 ['设计与实施','to-tickets implement implement-spec tdd architecture-ic digital-ic verilog-style'],
 ['审查与精进','review audit codebase refine create-skill where-is-my-token']
]
const walks=[
 ['从想法到交付',[
  [0,'go','同步偶尔多出一条记录。先收集两条样本，确认这次要定位还是修复。'],
  [1,'grill-me','同名就算重复吗？用两个同名、来源不同的例子，问清记录身份。'],
  [2,'spec','把决定写进规格：同一来源、同一编号重试两次，接收端只保留一条。'],
  [3,'implement','先复现回执丢失，再修复重试逻辑，保留修复前后的测试结果。'],
  [4,'review','到接收端核对数量和编号。若身份规则有歧义，重新举例确认定义。']]],
 ['已有工单',[
  [3,'tdd','工单已写清预期。先让公开接口的测试按预期失败，再做最小修改。'],
  [4,'review','逐项核对工单和实际变更。若仅有本地日志，补查接收端的证据。']]],
 ['验收失败',[
  [4,'review','本地只显示一条，接收端却有两条。先保留反例，不要直接重跑。'],
  [1,'domain-modeling','回到“同一条记录”的定义，区分本地缓存键和接收端业务身份。'],
  [2,'decide','决定由哪一端识别重复请求，记录依据，并修订验收条件。'],
  [3,'implement','在接收端复用已有记录，用同一个失败样本重放。'],
  [4,'refine','确认接收端只剩一条，再把漏查远端的案例加入以后的检查清单。']]]
]
const lessMotion=matchMedia('(prefers-reduced-motion: reduce)')
let walk=0,position=0
function threadArt(i){
 const ribbons=Array.from({length:30},(_,n)=>{
  const u=n/29,angle=[112,172,90,205,155][i]*u
  const w=[45,34,43,39,44][i],h=[13,21,29,12,23][i]
  const radius=[5,21,2,4,23][i]
  return `<rect x="${-w}" y="${-h}" width="${2*w}" height="${2*h}" rx="${radius}" transform="rotate(${angle}) translate(${[0,12,0,7,0][i]} ${[15,7,9,16,14][i]*(u-.5)})"/>`
 }).join('')
 return '<svg viewBox="-60 -60 120 120" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width=".85">'+ribbons+'</g></svg>'
}
buttons('journeys',walks,w=>w[0],i=>{walk=i;showStep(0)})
buttons('flowNodes',stages,([,name,label],i)=>threadArt(i)+'<b>'+label+'</b><small>'+name+'</small>',i=>{
 const path=walks[walk][1]
 const index=path[position+1]?.[0]===i?position+1:path.findIndex(s=>s[0]===i)
 if(index<0)walk=0
 showStep(index<0?i:index)
})
function showStep(n){
 const path=walks[walk][1]
 position=n
 const [stage,key,copy]=path[n]
 all('#journeys button').forEach((b,i)=>on(b,i===walk))
 all('#flowNodes button').forEach((b,i)=>{
  on(b,i===stage)
  b.classList.toggle('returning',i===stage && path[n+1]?.[0]<i)
  b.classList.toggle('bypass',!path.some(s=>s[0]===i))
 })
 $('routeLines').innerHTML=path.slice(1).map(([to],j)=>{
  const x=10+20*path[j][0],y=10+20*to
  const back=x>y
  const d=back?`M${x} 50 V20 Q${x} 5 ${x-3} 5 H${y+3} Q${y} 5 ${y} 20 V50`:`M${x+5} 50 H${y-5}`
  return `<path d="${d}" class="${j<n?'passed':''} ${j===n?'current':''}"/>`
 }).join('')
 put('stepCount',String(n+1).padStart(2,'0')+' / 0'+path.length)
 put('stepCopy',copy)
 put('stepSkill',nameOf(key)+' ↗')
 $('stepSkill').onclick=()=>arch(key)
 $('prevStep').disabled=!n
 put('nextStep',n===path.length-1?'重新演示 ↻':'下一步 →')
 if(!lessMotion.matches)$('stepCopy').animate?.([{opacity:.25,transform:'translateY(5px)'},{opacity:1,transform:'none'}],240)
}
$('prevStep').onclick=()=>showStep(position-1)
$('nextStep').onclick=()=>showStep((position+1)%walks[walk][1].length)
showStep(0)
for(const b of all('#flowNodes button')){
 const svg=b.querySelector('svg')
 b.onpointermove=e=>{
  if(lessMotion.matches||e.pointerType==='touch')return
  const r=b.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5
  svg.style.transform=`perspective(360px) rotateX(${-y*48}deg) rotateY(${x*55}deg) rotate(${x*44}deg) scale(1.13)`
 }
 b.onpointerleave=()=>svg.style.transform=''
}
families.forEach(([label,list],i)=>{
 const group=document.createElement('section')
 const keys=list.split(' ')
 group.innerHTML='<h3>'+label+'</h3>'
 for(const k of keys){
  const b=document.createElement('button')
  b.dataset.key=k
  b.innerHTML='<b>'+skills[k][0]+'</b><small>'+nameOf(k)+'</small>'
  b.onclick=()=>arch(k)
  group.append(b)
 }
 $('directory').append(group)
})
const detail=$('passport')
function arch(k){
 const [title,input,example,doc,next]=skills[k]
 put('archId',nameOf(k));put('archHead',title);put('archIn',input);put('archPrompt',nameOf(k)+' '+example)
 $('archDoc').onclick=()=>{detail.close();go('c'+String(doc).padStart(2,'0'))}
 const info=registry['sugar-'+k]
 $('deps').replaceChildren();$('links').replaceChildren()
 function link(id,key,label){
  const b=document.createElement('button');b.className='link';b.textContent=label+' ↗';b.onclick=()=>arch(key);$(id).append(b)
 }
 for(const [field,prefix] of [['required','必需'],['optional','可选']])for(const dep of info[field]||[])link('deps',dep.slice(6),prefix+' · '+dep)
 if(!$('deps').children.length)put('deps','可独立使用')
 next.forEach(key=>link('links',key,skills[key][0]))
 if(!detail.open)detail.showModal()
 detail.scrollTop=0
 $('closeSkill').focus({preventScroll:true})
}
$('closeSkill').onclick=()=>detail.close()
detail.onclick=e=>{if(e.target===detail)detail.close()}
$('inspect').onclick=()=>{go('architecture');arch(selected)}
$('copyArch').onclick=()=>copy($('copyArch'),$('archPrompt').textContent)

// Draw links only while a skill is being explored. Positions follow the responsive columns.
const wires=document.createElementNS('http://www.w3.org/2000/svg','svg')
wires.id='mapWires'
wires.setAttribute('aria-hidden','true')
$('directory').append(wires)
const leaves=all('#directory button')
function showRelations(source){
 wires.replaceChildren()
 const key=source?.dataset.key
 const required=key?(registry['sugar-'+key].required||[]).map(s=>s.slice(6)):[]
 const next=key?skills[key][4]:[]
 const optional=key?(registry['sugar-'+key].optional||[]).map(s=>s.slice(6)):[]
 const box=$('directory').getBoundingClientRect()
 const anchor=b=>{
  const r=b.getBoundingClientRect()
  return [r.left-box.left+3,r.top-box.top+r.height/2]
 }
 const lines=[]
 for(const b of leaves){
  const k=b.dataset.key
  const linked=required.includes(k)||optional.includes(k)||next.includes(k)
  b.classList.toggle('related',linked||b===source)
  b.classList.toggle('mutedNode',!!source&&!linked&&b!==source)
  if(!linked)continue
  const [x,y]=anchor(source),[u,v]=anchor(b)
  const bend=x===u?x-18:(x+u)/2
  lines.push(`<path pathLength="1" d="M${x} ${y} C${bend} ${y} ${bend} ${v} ${u} ${v}"/><circle cx="${u}" cy="${v}" r="3"/>`)
 }
 wires.innerHTML=lines.join('')
}
for(const leaf of leaves){
 leaf.onpointerenter=leaf.onfocus=()=>showRelations(leaf)
 leaf.onpointerleave=leaf.onblur=()=>showRelations(null)
}
window.addEventListener('resize',()=>{if(wires.childElementCount)showRelations(null)})

