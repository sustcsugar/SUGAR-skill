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
