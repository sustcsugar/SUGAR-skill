from pathlib import Path
s=Path('ring.js').read_text()
s=s[:s.index(' const m=PI')]+''' 
 W=.96;H=.98;
 let a1=p*(k%3==0?1:k%3==1?.91:.81);
 let R=1.55;
 theta=T+(k<3?a1*.5:a1);
 cx=R*cos(a1);cy=R*sin(a1);cz=.52*sin(2*a1+T);
''' +s[s.index(' const points=[];'):]
s=s.replace('for(let points of sheets)for','sheets.forEach((ps,i)=>ps.t=i/num);for(let points of sheets)for').replace('let t=i/(num-1)','let t=points.t')
s=s[:s.index('    let brightness')]+'''    let br=.56+.44*cos(j*PI*.5+1+PI*t*2.5),shine=.62+.38*cos(PI*t*3-.85+j*1.58);
    const color=(r,g,b)=>'rgb('+[r*shine,g*shine,b*shine].join(',')+')';
    g.addColorStop(0,color(297,52,19));g.addColorStop(.045,color(233,25,10));g.addColorStop(.20,color(133,8,1));g.addColorStop(.60,color(65,1,0));g.addColorStop(1,color(45,0,0));
''' +s[s.index('    c.beginPath();c.moveTo'):]
s=s.replace("rgba(255,187,113,.85)","rgba(255,96,42,.95)").replace('=1/scale','=1.6/scale')
Path('sheets.js').write_text(s)
