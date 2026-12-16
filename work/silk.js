const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduce.matches,phi=0,rot=0,tilt=0,drag=null,activeScene=0,stamp=0,frame;
const scenes=all('.sculpture').map((box,k)=>{
 const cv=box.querySelector('canvas'),ctx=cv.getContext('2d'),btn=box.querySelector('.motion');
 const sync=()=>all('.motion').forEach(b=>{b.innerHTML=paused?'▶':'Ⅱ';b.title=paused?'播放':'暂停';b.setAttribute('aria-label',b.title+'动态线稿')});
 btn.onclick=()=>{paused=!paused;sync();refresh()};sync();
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,rot,tilt]};
 cv.onpointermove=e=>{if(drag){rot=drag[2]+(e.clientX-drag[0])*.009;tilt=drag[3]+(e.clientY-drag[1])*.01;refresh()}};
 cv.onlostpointercapture=()=>drag=null;
 cv.ondblclick=()=>{rot=tilt=0;refresh()};
 box.querySelector('.reset').onclick=cv.ondblclick;
 return {box,cv,ctx,k}
});
const {sin,cos,PI}=Math,tau=2*PI;
function point(k,u,t){
 if(k===0)return [2.39*cos(u),1.23*sin(2*u+.35*sin(t*.6)),1.04*sin(u)];
 if(k===1)return [2.95*u/PI, .78*sin(2.5*u+t*.2)+.42*sin(3.6*u-t*.27), .51*cos(2*u)];
 return [(sin(u)+2*sin(2*u))*.87,(cos(u)-2*cos(2*u))*.87,-1.3*sin(3*u)]
}
const tones=[[128,240,255],[126,149,255],[188,148,255],[255,170,150],[255,224,177],[172,209,255]];
function draw(s){
 const {box,cv,ctx:c,k}=s,w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
 let ratio=Math.min(devicePixelRatio||1,2);
 if(cv.width!==Math.round(w*ratio)||cv.height!==Math.round(h*ratio)){cv.width=Math.round(w*ratio);cv.height=Math.round(h*ratio)}
 c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h);
 const t=phi,az=rot+.26*sin(t*.32)+.18,el=tilt+.22*cos(t*.38),roll=k===2?-.28+.12*sin(t*.4):-.25+.08*sin(t*.51);
 let sc=Math.min(w/6.8,h/(k===2?5.7:4.35)),N=w<450?290:430,M=w<450?68:96;
 let left=w,right=0,top=h,bot=0;const points=[],alpha=az,ct=cos(el),st=sin(el),ca=cos(alpha),sa=sin(alpha),cr=cos(roll),sr=sin(roll);
 for(let i=0;i<=N;i++){
  let u=tau*i/N-PI,[x,y,z]=point(k,u,t),[x2,y2,z2]=point(k,u+.001,t);
  let dx=x2-x,dy=y2-y,dz=z2-z,l=Math.hypot(dx,dy,dz),r=Math.hypot(dx,dy);
  let a=-dy/r,b=dx/r,f=dz/l,g=r/l;
  let twist=(k===1?1.55:2)*u+t*.35+.47*sin(3*u-t*.23);
  let width=(k===2?.59:k===0?.69:.88)*(1+.18*cos(3*u+t*.48));
  let ps=[];
  for(let j=0;j<M;j++){
   let v=tau*j/M,aa=width*cos(v),bb=width*(.40+.14*cos(3*u-t*.3))*sin(v);
   let p=aa*cos(twist)-bb*sin(twist),q=aa*sin(twist)+bb*cos(twist);
   let X=x+a*p-b*f*q,Y=y+b*p+a*f*q,Z=z+g*q;
   let A=ca*X+sa*Z,B=ca*Z-sa*X,C=ct*Y-st*B,D=st*Y+ct*B,scale=sc*(1+D*.048);
   let xx=w*.5+scale*(cr*A-sr*C),yy=h*.5+scale*(sr*A+cr*C);
   left=Math.min(xx,left);right=Math.max(xx,right);top=Math.min(yy,top);bot=Math.max(yy,bot);ps.push([xx,yy,D]);
  }
  points.push(ps)
 }
 const fit=Math.min(1.04,(w-26)/(right-left),(h-(w<480?39:25))/(bot-top));
 c.translate(w/2,h/2-(w<480?12:1));c.scale(fit,fit);c.translate(-(right+left)/2,-(bot+top)/2);
 c.globalCompositeOperation='lighter';
 for(let n=0;n<30;n++){
  let i=Math.floor(N*n/30),end=Math.floor(N*(n+1)/30);
  let tone=(n/30*6+(.5+.4*sin(t*.23))+k)%6,m=Math.floor(tone),a=tones[m],b=tones[(m+1)%6],rgb=a.map((v,j)=>Math.round(v+(b[j]-v)*(tone-m))).join(',');
  for(let j=0;j<M;j++){
   let z=points[i][j][2],glint=Math.pow(.5+.5*cos(t*1.18-n*tau/30*3+j*.027),6);
   c.lineWidth=(j%12===0?1.05:.56);c.strokeStyle='rgba('+rgb+','+Math.min(.92,(.22+.09*cos(tau*j/M)+glint*.22+(j%12===0?.26:0))*(1+.27*z))+')';
   c.beginPath();for(let ii=i;ii<=end;ii++){const p=points[ii][j];if(ii===i)c.moveTo(p[0],p[1]);else c.lineTo(p[0],p[1])}c.stroke()
  }
  c.fillStyle='rgba('+rgb+',.68)';
  for(let ii=i;ii<end;ii+=4)for(let j=0;j<M;j+=6){let p=points[ii][j];c.fillRect(p[0],p[1],1.1,1.1)}
 }
 c.globalCompositeOperation='source-over'
}
function refresh(){cancelAnimationFrame(frame);frame=requestAnimationFrame(tick)}
function tick(now){const s=scenes.find(x=>x.box.offsetWidth);if(!s||s.box.getBoundingClientRect().bottom<0||document.hidden)return;
 if(now-stamp>47||paused||drag){if(!paused&&!drag)phi+=Math.min(.09,(now-stamp)/1000);stamp=now;draw(s)}
 if(!paused)refresh()
}
window.addEventListener('resize',refresh);window.addEventListener('scroll',refresh,{passive:true});document.addEventListener('visibilitychange',refresh);
reduce.onchange=()=>{if(paused!==reduce.matches)scenes[0].box.querySelector('.motion').click()};
refresh();
