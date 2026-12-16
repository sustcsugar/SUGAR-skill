function gallery(){
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 let frozen=media.matches,id=-1,prev=[],from=null,start=0,tx=0,ty=0,rx=0,ry=0,active=false,time=0,last=0,raf=0,drag=null,oldClosed=0,closed=0;
 let cv=$('sculpture'),fn;
 try{fn=makePrint(cv)}catch{}
 function fallback(){
  const copy=cv.cloneNode(false);cv.replaceWith(copy);cv=copy;fn=makeFlat(cv)
 }
 if(!fn)fallback();
 function size(){
   const d=min(2.35,1550/max(1,cv.clientWidth,cv.clientHeight));
   if(!cv.clientWidth||!cv.clientHeight)return;
   cv.width=Math.round(cv.clientWidth*d);cv.height=Math.round(cv.clientHeight*d);
   wake()
 }
 function wake(){if(!raf&&active&&!document.hidden)raf=requestAnimationFrame(draw)}
 function draw(now){
  raf=0;if(!active||document.hidden)return;
  if(!from&&!drag&&now-last<32&&!frozen){wake();return}
  let dt=min(60,now-last);last=now;
  if(!frozen&&!drag)time+=dt*.00046;
  const ease=frozen||drag?1:1-exp(-dt*.013);
  rx+=(tx-rx)*ease;ry+=(ty-ry)*ease;
  const shape=form(id,rx+.07*sin(time),ry+.048*sin(time*.63),.095*sin(time*.85));
  let weight=+(id===4);
  if(from){
    let u=min(1,(now-start)/950);u=u*u*u*(10-15*u+6*u*u);
    let wave=sin(PI*u);
    for(let i=0;i<N;i++){
      const m=max(0,min(1,u+wave*(.16-i*.32/N)));
      for(let p=0;p<4;p++){
       let a=from[i][p],b=shape[i][p];
       for(let j=0;j<3;j++)b[j]=a[j]+(b[j]-a[j])*m;
       b[0]+=wave*.4*sin(i/N*PI*2);
       b[1]+=wave*.48*cos(i/N*PI*2);
      }
    }
    weight=oldClosed*(1-u)+weight*u;
    if(u>=1)from=null
  }
  paint(cv,fn,shape,weight);prev=shape;closed=weight;
  if(!frozen||from)wake()
 }
 function pause(v){
   frozen=v;if(v){from=null;tx=rx;ty=ry}
   $('motion').setAttribute('aria-label',v?'播放动画':'暂停动画');
   $('motion').title=v?'播放动画':'暂停动画';
   $('motion').querySelector('use').setAttribute('href',v?'#resume':'#hold');wake()
 }
 function reset(){tx=ty=0;time=0;put('hint','拖动旋转');wake()}
 function offset(x,y){
   tx=x;ty=min(1.12,max(-1.12,y));put('hint','重置视角');wake()
 }
 function bind(){
  cv.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   drag=[e.clientX,e.clientY,rx,ry];cv.setPointerCapture(e.pointerId);
  };
  cv.onpointermove=e=>{
    if(!drag||!e.isPrimary)return;
    offset(drag[2]-(e.clientX-drag[0])*4/cv.clientWidth,drag[3]-(e.clientY-drag[1])*2.1/cv.clientHeight)
  };
  cv.onlostpointercapture=cv.onpointercancel=()=>{drag=null;wake()};
  cv.ondblclick=reset;
  cv.onkeydown=e=>{
    let key=e.key;
    if(key.startsWith('Arrow')||key==='Enter'||key===' '){e.preventDefault();
     if(key==='Enter')reset();
     else if(key===' ')pause(!frozen);
     else offset(tx+(key==='ArrowLeft'?.18:key==='ArrowRight'?-.18:0),ty+(key==='ArrowUp'?.14:key==='ArrowDown'?-.14:0))
    }
  }
 }
 $('motion').onclick=()=>pause(!frozen);$('reset').onclick=reset;
 media.addEventListener('change',()=>pause(media.matches));
 pause(frozen);bind();
 const ro=new ResizeObserver(size);ro.observe(cv);
 const io=new IntersectionObserver(es=>{
  active=es.at(-1).isIntersecting;
  if(active){if(!cv.width)size();wake()}else from=null
 });io.observe(cv);
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ro.disconnect();io.disconnect();fallback();bind();ro.observe(cv);io.observe(cv);size()});
 document.addEventListener('visibilitychange',wake);
 return k=>{
   if(k===id)return;
   from=!frozen&&active&&prev.length?prev:null;
   start=performance.now();oldClosed=closed;id=k;
   put('plate','Fig. 0'+(k+1));put('plateName',stages[k][1].toUpperCase());
   cv.setAttribute('aria-label',stages[k][2]+'阶段纸雕，拖动或按方向键旋转，按回车复位');
   reset()
 }
}
function figureIcon(k){
 const layers=Array.from({length:15},(_,i)=>{let [a,e,r,T]=poses[k];return mesh(k,i/14,T,a,e,r)});
 const xy=layers.flat(),xs=xy.map(p=>p[0]),ys=xy.map(p=>p[1]);
 const x0=min(...xs),y0=min(...ys),w=max(...xs)-x0,h=max(...ys)-y0,z=49/max(w,h);
 return '<svg class="folio" viewBox="0 0 58 54" aria-hidden="true" fill="none" stroke="currentColor" stroke-width=".9">'+layers.map(points=>'<path d="M'+points.map(([x,y])=>(29+(x-x0-w/2)*z).toFixed(2)+' '+(27+(y-y0-h/2)*z).toFixed(2)).join('L')+'Z"/>').join('')+'</svg>'
}
const turn=gallery();
function refresh(k){
 turn(k);
 put('plateNo','0'+(k+1));put('pageNo','0'+(k+1)+' / 05');
 put('formName',stages[k][2]+'　'+stages[k][1]);put('artNote',stages[k][4]);
 all('#steps button').forEach((b,i)=>on(b,k===i));
 put('subtitle',[
 '从界定问题到核验结果，用五个阶段推进一项工作。',
 '查找原始证据，用一个反例检验最可能的解释。',
 '比较可行方案，决定现在做、先试验、等待或停止。',
 '每次只改变一个关键条件，记录预期与实际结果。',
 '对照验收条件核验结果，回到最早失效的那一步。'][k]);
 put('enterLabel',k===0?'展开工作主线':'进入'+stages[k][2]+'阶段')
}
function focusWork(){
 $('work').focus({preventScroll:true});$('work').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
}
$('enter').onclick=focusWork;
$('top').onclick=()=>window.scrollTo(0,0);
function searchBook(){
 if($('book').hidden)go('book');else window.scrollTo(0,0);
 $('query').focus();$('query').select()
}
$('search').onclick=searchBook;
$('query').addEventListener('keydown',e=>{
 if(e.key==='Enter'){const link=all('#index a').find(a=>!a.hidden);if(link){$('query').blur();link.click()}}
});
window.addEventListener('scroll',()=>{if(!$('book').hidden) $('toc').classList.toggle('visible',$('chapters').getBoundingClientRect().top<130)},{passive:true});
const displayMode=document.querySelector('figure');
const expand=$('expand');
let immersive=false;
function exhibit(enter){
 immersive=enter;
 document.body.classList.toggle('exhibit',enter);
 for(const el of all('header,footer,.title,#stages,#work,.skip'))el.inert=enter;
 if(enter){
  displayMode.setAttribute('role','dialog');displayMode.setAttribute('aria-modal','true');
  displayMode.setAttribute('aria-label','SUGAR 纸雕画廊');
 }else{
  for(const attr of ['role','aria-modal','aria-label'])displayMode.removeAttribute(attr)
 }
 (enter?$('leave'):expand).focus({preventScroll:true});
}
function stepArt(d){step=(step+5+d)%5;render()}
expand.onclick=()=>exhibit(true);
$('leave').onclick=()=>exhibit(false);
$('beforeArt').onclick=()=>stepArt(-1);
$('afterArt').onclick=()=>stepArt(1);
window.addEventListener('keydown',e=>{
 if(!immersive)return;
 if(e.key==='Tab'){
   const stops=all('figure button,figure canvas').filter(el=>el.offsetWidth>0);
   if(e.shiftKey&&document.activeElement===stops[0]){e.preventDefault();stops.at(-1).focus()}
   else if(!e.shiftKey&&document.activeElement===stops.at(-1)){e.preventDefault();stops[0].focus()}
 }
 if(e.key==='Escape'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'))exhibit(false);
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  if(e.target.tagName==='CANVAS')return;
  e.preventDefault();stepArt(e.key==='ArrowLeft'?-1:1)
 }
},true);
window.addEventListener('hashchange',()=>{if(immersive)exhibit(false)});
