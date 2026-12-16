const {PI,abs,sin,cos,pow,exp,sqrt}=Math;
function mesh(k,t,T,az,el,tilt=0) {
 const u=t-.5,p=u*PI*2,s=sin(p),a=cos(p);
 let cx=.6*s,cy=u*2.7,cz=-.3*a,theta=p*.46,tw=.2,gamma=0,W=1.07,H=.96;

 const m=PI*(k%3===0?1.01:k%3===1?1.11:1.22),d=abs(u)*2*m,h=u<0?-1:1;
 W=.92;H=1.32;
 theta=T+(k<3?0:p*.18);
 let R=1.14;
 cx=R*sin(d)*h;cy=R*(1-cos(d))*h;cz=0;
 const points=[];
 for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
  let X=i*W*cos(theta)-j*H*sin(theta),Z=i*W*sin(theta)+j*H*cos(theta);
  let x=cx-sin(d)*X,y=.72*(cy+cos(d)*X),z=Z;
  let xx=x*cos(az)-z*sin(az),zz=x*sin(az)+z*cos(az),yy=y*cos(el)-zz*sin(el);
  points.push([xx*cos(tilt)-yy*sin(tilt),xx*sin(tilt)+yy*cos(tilt),y*sin(el)+zz*cos(el)])
 }
 return points
}
function draw(cv,k,num,a,e,roll,g=0){
 const c=cv.getContext('2d'),w=cv.width,h=cv.height;
 c.clearRect(0,0,w,h);
 let x0=100,y0=100,x1=-100,y1=-100;
 let sheets=Array.from({length:num},(_,j)=>mesh(k,j/(num-1),g,a,e,roll));
 sheets.forEach((ps,i)=>ps.t=i/(num-1));for(let points of sheets)for(let [x,y] of points){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 let dist=t=>cos((t-.5)*PI*2)*sin(a)*cos(e)+sin((t-.5)*PI*2)*sin(e);sheets.sort((p,q)=>p[0][2]+p[2][2]-q[0][2]-q[2][2]);
 let scale=Math.min((w-30)/(x1-x0),(h-45)/(y1-y0));
 c.save();c.translate(w/2-(x0+x1)/2*scale,h/2-(y0+y1)/2*scale);c.scale(scale,scale);
 for(let [i,points] of sheets.entries()){
  let [p,q,r,b]=points,fill=c.createLinearGradient(...p.slice(0,2),...r.slice(0,2));
  let t=points.t,f=cos(t*PI*2);

  c.beginPath();for(let p of points)c.lineTo(p[0],p[1]);c.closePath();c.fillStyle=i==num-1?'#fc3e1b':'#8b1006';c.fill();
  if(t==0||t==1){fill.addColorStop(0,"#b81108");fill.addColorStop(1,"#ff4920");c.fillStyle=fill;c.fill();continue}let m=[(p[0]+r[0])/2,(p[1]+r[1])/2]
  for(let j=0;j<4;j++){
    let [x,y]=points[j],[X,Y]=points[(j+1)%4],dx=X-x,dy=Y-y;
    let l=Math.hypot(dx,dy),height=((Y-y)*(m[0]-x)-(X-x)*(m[1]-y))/l,
    g=c.createLinearGradient(x,y,x+height*dy/l,y-height*dx/l);
    let br=.56+.44*cos(j*PI*.5+1+PI*t*2.5),shine=.84+.16*cos(PI*t*3-.85+j*1.58);
    const color=(r,g,b)=>'rgb('+[r*shine,g*shine,b*shine].join(',')+')';
    g.addColorStop(0,color(297,52,19));g.addColorStop(.045,color(233,25,10));g.addColorStop(.20,color(133,8,1));g.addColorStop(.60,color(65,1,0));g.addColorStop(1,color(45,0,0));
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineTo(...m);c.closePath();c.fillStyle=g;c.fill();
  }
  c.beginPath();for(let p of points)c.lineTo(p[0],p[1]);c.closePath();
  c.strokeStyle='rgba(255,96,42,.95)';c.lineWidth=1.6/scale;c.stroke();
 }
 c.restore()
}
