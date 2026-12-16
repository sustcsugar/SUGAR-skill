const {PI,abs,sin,cos,pow,exp,sqrt,min,max}=Math;
const poses=[
[.64,.28,.12,.02],
[-.64,.56,-.36,.22],
[.49,-.65,-.24,.2],
[-.52,-.28,.28,.18],
[-.43,-.63,-.95,.07],
[.55,.31,-.04,.05]
];
function mesh(k,t,T,az,el,tilt) {
 const u=t-.5,p=u*PI*2,h=u<0?-1:1;
 let d=abs(p)*1.126,theta=T+p*.063,cx=1.16*sin(d)*h,cy=1.16*(1-cos(d))*h,cz=0,phi=d+PI*.5,scaleY=.745,W=.87,H=1.32;
 if(k===1){
  d=u*3.8;cx=1.97*sin(d);cy=1.97*cos(d);cz=.34*sin(2*d);phi=PI*.5-d;theta=T+p*.30;scaleY=1.24;W=1.17;H=1.11;
 }else if(k===2||k===4){
  d=k===2?p*.846+PI:p;
  let R=k===2?1.82:2.12;
  cx=R*cos(d);cy=R*sin(d);cz=(k===2?.46:.67)*sin(2*d+.03);theta=T+(k===2?.57:.75)*d;W=1.04;H=1.04;phi=d;scaleY=1;
 }else if(k===3){
  phi=0;cx=.28*sin(p);cy=3.65*u;cz=-.32*cos(p);theta=T+.65*p;W=1.32+u*1.25;H=1.00+u*.86;scaleY=1;
 }else if(k===5){
  theta=T-.11*p;
 }
 const points=[];
 for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
  let X=i*W*cos(theta)-j*H*sin(theta),Z=i*W*sin(theta)+j*H*cos(theta);
  let x=cx+cos(phi)*X,y=(cy+sin(phi)*X)*scaleY,z=Z+cz;
  let xx=x*cos(az)-z*sin(az),zz=x*sin(az)+z*cos(az),yy=y*cos(el)-zz*sin(el);
  points.push([xx*cos(tilt)-yy*sin(tilt),xx*sin(tilt)+yy*cos(tilt),y*sin(el)+zz*cos(el)])
 }
 return points
}
function makePrint(cv){
 const gl=cv.getContext('webgl2',{alpha:true,antialias:true,depth:true,preserveDrawingBuffer:false});
 if(!gl)return null;
 const prog=gl.createProgram();
 function shader(type,src){
   const sh=gl.createShader(type);gl.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+src);
   gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(prog,sh);gl.deleteShader(sh)
 }
 shader(gl.VERTEX_SHADER,`
 layout(location=0) in vec3 position;
 layout(location=1) in vec2 st;
 layout(location=2) in float sheet;
 out vec2 uv;out float page;out vec3 pos;
 void main(){
  uv=st;page=sheet;pos=position;
  gl_Position=vec4(position.x,-position.y,-position.z*.14,1.);
 }`);
 shader(gl.FRAGMENT_SHADER,`
 in vec2 uv;in float page;in vec3 pos;
 out vec4 outColor;
 uniform float closed;
 float grain(vec2 v){
   vec3 p=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));
   p+=dot(p,p.yzx+33.33);
   return fract((p.x+p.y)*p.z);
 }
 void main(){
   vec2 margin=max(vec2(0.),1.-abs(uv));
   vec2 px=margin/max(fwidth(uv),vec2(.00001));
   float edge=1.-smoothstep(.16,1.65,min(px.x,px.y));
   float d=min(margin.x,margin.y);
   float glare=.54+.46*cos(8.1*page+uv.x*1.45-uv.y*.8+pos.y*2.);
   float exposure=clamp(.78-.185*pos.y-.06*pos.x+.085*pos.z+.19*glare,.48,1.21);
   float bounce=exp(-d*(12.-glare*3.5));
   float ao=exp(-d*3.75);
   vec3 ruby=vec3(.19,.003,.002)+vec3(.44,.032,.012)*ao+vec3(.50,.166,.049)*bounce;
   vec3 paper=vec3(1.12,.221,.074);
   vec3 face=mix(vec3(.75,.065,.017),paper,.45-.28*uv.x+.31*uv.y);
   float cap=(1.-closed)*step(.4999,abs(page-.5))*(page>.5?(gl_FrontFacing?0.:1.):(gl_FrontFacing?1.:0.));
   vec3 ink=mix(ruby*exposure,face,cap);
   ink=mix(ink,vec3(1.12,.35,.146)*(.78+.25*glare),edge*(1.-.72*cap));
   ink+=.055*(grain(gl_FragCoord.xy)-.5);
   outColor=vec4(ink,1.);
 }`);
 gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);
 const curve=gl.getUniformLocation(prog,'closed'),buffer=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 for(const [i,n,o] of [[0,3,0],[1,2,12],[2,1,20]]){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,24,o);
 }
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);
 const data=new Float32Array(N*36);
 return (sheets,z,x0,y0,closed)=>{
   const w=cv.width,h=cv.height;
   gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   let ix=0;
   for(let t=0;t<N;t++){
    const pts=sheets[t];
    for(const i of [0,1,2,0,2,3]){
      const p=pts[i];data[ix++]=(p[0]-x0)*2*z/w;data[ix++]=(p[1]-y0)*2*z/h;
      data[ix++]=p[2];data[ix++]=i==0||i==3?-1:1;data[ix++]=i<2?-1:1;data[ix++]=t/(N-1);
    }
   }
   gl.uniform1f(curve,closed);
   gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,N*6)
 }
}
const N=112;
function makeFlat(cv){
 let c=cv.getContext('2d');
 return (sheets,scale,x0,y0,closed)=>{
  if(!c)return;
  const w=cv.width,h=cv.height;
  c.clearRect(0,0,w,h);
  sheets.forEach((ps,i)=>ps.t=i/(N-1));
  sheets.slice().sort((p,q)=>p[0][2]+p[2][2]-q[0][2]-q[2][2]).forEach(points=>{
    let [p,q,r,b]=points,t=points.t;
    c.save();c.translate(w/2-x0*scale,h/2-y0*scale);c.scale(scale,scale);
    c.beginPath();for(let p of points)c.lineTo(p[0],p[1]);c.closePath();c.fillStyle='#680700';c.fill();
    let m=[(p[0]+r[0])/2,(p[1]+r[1])/2];
    if(!closed&&(t==0||t==1)){
      let g=c.createLinearGradient(p[0],p[1],r[0],r[1]);g.addColorStop(0,'#c51a08');g.addColorStop(1,'#ff4720');c.fillStyle=g;c.fill();
    }else for(let j=0;j<4;j++){
      let [x,y]=points[j],[X,Y]=points[(j+1)%4],dx=X-x,dy=Y-y;
      let l=Math.hypot(dx,dy)||1,height=(dy*(m[0]-x)-dx*(m[1]-y))/l;
      let g=c.createLinearGradient(x,y,x+height*dy/l,y-height*dx/l);
      g.addColorStop(0,'#ff3710');g.addColorStop(.05,'#d51706');g.addColorStop(.2,'#7e0801');g.addColorStop(1,'#2c0100');
      c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineTo(...m);c.closePath();c.fillStyle=g;c.fill();
    }
    c.beginPath();for(let p of points)c.lineTo(p[0],p[1]);c.closePath();
    c.strokeStyle='#ff6232';c.lineWidth=1.44/scale;c.stroke();c.restore()
  })
 }
}
function form(k,rx=0,ry=0,breath=0){
 let [a,e,r,T]=poses[k];
 return Array.from({length:N},(_,i)=>mesh(k,i/(N-1),T+breath,a+rx,e+ry,r+breath*.24))
}
function paint(cv,fn,sheets,closed=0){
 let x0=100,y0=100,x1=-100,y1=-100;
 for(let pts of sheets)for(let p of pts){x0=min(x0,p[0]);x1=max(x1,p[0]);y0=min(y0,p[1]);y1=max(y1,p[1])}
 fn(sheets,min(cv.width/(x1-x0),cv.height/(y1-y0))*.97,(x1+x0)/2,(y1+y0)/2,closed)
}
function draw(cv,k){paint(cv,makePrint(cv),form(k),+(k===4))}
