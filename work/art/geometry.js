const {PI,abs,sin,cos,pow,exp,sqrt,min,max}=Math;
const poses=[
[.64,.28,.12,.02],
[-.64,.56,-.36,.22],
[.49,-.65,-.24,.2],
[-.52,-.28,.28,.18],
[-.43,-.63,-.95,.07]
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
