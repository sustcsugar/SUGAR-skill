// Parametric reference topologies. Invoke explicitly, never infer missing design facts.
export function fabric(kind,n=4){
  if(!Number.isInteger(n)||n<2||n>8)throw Error('Choose 2–8 units per dimension')
  const blocks=[],nets=[],bands=[],notes=[]
  let height=250
  const node=(id,x,y,w=56,h=26,type='compute',label=id)=>{
    blocks.push({id,x:x-w/2,y:y-h/2,w,h,label,type})
    return id
  }
  const edge=(from,to,ports=['R','L'],attrs={})=>nets.push({id:from+'_'+to,kind:'data',from,to,ports,...attrs})
  if(kind==='mesh'||kind==='systolic'){
    const step=480/n
    height=50+n*52
    for(let r=0;r<n;r++)for(let c=0;c<n;c++){
      const key=(i,j)=>'u'+i+'_'+j
      const id=node(key(r,c),18+step*(c+.5),55+52*r,Math.min(66,step-22),26,'compute',(kind==='mesh'?'R':'PE')+r+','+c)
      const options=kind==='mesh'?{kind:'interface'}:{}
      if(c)edge(key(r,c-1),id,['R','L'],options)
      if(r)edge(key(r-1,c),id,['B','T'],options)
    }
  }else if(kind==='ring'){
    const top=Math.ceil(n/2)
    for(let i=0;i<n;i++){
      const x=60+(top===1?198:396*(i<top?i:n-i-1)/(top-1))
      node('R'+i,x,i<top?70:162)
    }
    for(let i=0;i<n;i++){
      let ports=i<top-1?['R','L']:i===top-1?['B','T']:i===n-1?['T','B']:['L','R']
      if(n===3&&i===1)ports=['B','T',0,12]
      if(n===2)ports=i?['T','B',-10,-10]:['B','T',10,10]
      edge('R'+i,'R'+((i+1)%n),ports)
    }
  }else if(kind==='memory-bank'){
    height=58+44*n
    node('controller',100,46+22*n,128,32,'control','Bank controller')
    const targets=Array.from({length:n},(_,i)=>node('bank'+i,378,68+44*i,136,28,'memory','Bank '+i))
    nets.push({id:'addr',kind:'broadcast',from:'controller',to:targets,bits:32,caption:'Address   /   32 b',at:[248,40]})
  }else if(kind==='crossbar'){
    height=60+44*n
    node('xbar',258,46+22*n,142,n*44,'blend',n+' × '+n+' crossbar')
    for(let i=0;i<n;i++){
      const y=68+44*i,dy=y-46-22*n
      edge(node('in'+i,64,y),'xbar',['R','L',0,dy])
      edge('xbar',node('out'+i,452,y),['R','L',dy,0])
    }
  }else if(kind==='gpu'){
    height=40+98*Math.ceil(n/2)
    for(let i=0;i<n;i++){
      const x=10+252*(i%2),y=32+98*Math.floor(i/2)
      bands.push([x,y,240,88,'base','rule'])
      notes.push([x+10,y+13,'Cluster '+i,10,'ink',true,'start',220,null,'heading'])
      node('SM'+i,x+74,y+51,124,38)
      Object.assign(blocks.at(-1),{members:[0,1,2,3].map(j=>'c'+i+'sm'+j),representation:{mode:'array',prefix:'SM',columns:4}})
      edge('SM'+i,node('cache'+i,x+192,y+51,62,38,'memory','L1'),['R','L'],{kind:'interface'})
    }
  }else if(kind==='butterfly'){
    if(![2,4].includes(n))throw Error('Butterfly template supports 2 or 4 lanes')
    const depth=Math.log2(n)
    height=60+n*54
    const switches=n/2
    for(let i=0;i<n;i++){
      node('in'+i,44,60+54*i,52)
      node('out'+i,472,60+54*i,52)
    }
    for(let k=0;k<depth;k++)for(let i=0;i<switches;i++){
      node('s'+k+'u'+i,depth===1?258:154+208*k,87+108*i,80,84,'blend','2 × 2')
    }
    for(let i=0;i<n;i++){
      const dy=i%2?27:-27
      edge('in'+i,'s0u'+Math.floor(i/2),['R','L',0,dy])
      edge('s'+(depth-1)+'u'+Math.floor(i/2),'out'+i,['R','L',dy,0])
      if(depth===2)edge('s0u'+Math.floor(i/2),'s1u'+i%2,['R','L',dy,i<2?-18:18],{channel:228+i*20})
    }
  }else throw Error('Unknown topology '+kind)
  return {version:2,profile:'publication',title:kind,height,panels:[{layout:'panel',heading:kind+'   /   reference topology',top:15,blocks,bands,notes}],nets}
}
