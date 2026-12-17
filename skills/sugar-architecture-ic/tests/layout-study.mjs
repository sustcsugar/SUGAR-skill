import {arrayLayout,project} from '../engine/representation/layouts.mjs'
import {calloutLayout} from '../engine/representation/detail.mjs'
const b={id:'p',label:'PIPE',members:Array.from({length:8},(_,i)=>'p'+i),x:192,y:130,w:108,h:44}
const result={grids:[],stacks:[],ellipsis:[],details:[]}
for(const n of [3,4,7,8,13,16,17,32,64,128]){
  const {rows,columns,cost,cw,ch}=arrayLayout(n,440,250)
  result.grids.push({n,rows,columns,cost,cw,ch})
}
for(const visibleLayers of [2,3,4])for(const offset of [[4,0],[0,-4],[4,-4],[6,-6]]){
  const {w,h}=project({...b,representation:{mode:'stack',visibleLayers,offset}}).cells[0]
  result.stacks.push({visibleLayers,offset,w,h,faceFraction:w*h/(b.w*b.h)})
}
for(const direction of ['horizontal','vertical'])for(const [head,tail] of [[1,1],[2,1],[2,2]]){
  let v
  try{v=project({...b,representation:{mode:'ellipsis',head,tail,direction}})}
  catch(e){
    if(!e.message.includes('grid capacity'))throw e
    result.ellipsis.push({direction,head,tail,minimumHeightPass:false})
    continue
  }
  const {w,h}=v.cells[0]
  result.ellipsis.push({direction,head,tail,w,h,visible:head+tail,minimumHeightPass:h>=11})
}
for(const placement of ['top','bottom','left','right','panel']){
  const d=calloutLayout({width:516,height:300,blocks:[b],texts:[],paths:[]},b,{mode:placement==='panel'?'panel':'callout',placement,target:'p0',nodes:[{label:'Fetch'},{label:'Decode'}]})
  result.details.push({placement,...d,addedHeight:Math.max(0,d.y+d.h+5-300)})
}
console.log(JSON.stringify(result,null,2))
