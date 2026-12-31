import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {build} from '../engine/compiler.mjs'
import {render} from '../engine/render/diagram.mjs'

const schema=JSON.parse(readFileSync(new URL('../schemas/architecture.schema.json',import.meta.url)))
function checked(ir){
  const result=build({version:3,title:'Test',connections:[],...ir},schema)
  assert.ok(result.report.ok,JSON.stringify(result.report.errors))
  return result.scene
}

test('default regions keep full-width buses and physical identities under ordered omission',()=>{
  const modules=[
    {id:'core',type:'group',label:'Core',modules:[
      {id:'lane',type:'compute',label:'Lane',repeat:8,
        representation:{mode:'ellipsis',direction:'vertical',head:2,tail:1}}
    ]},
    {id:'ctl',type:'group',label:'Control',modules:[{id:'seq',type:'control',label:'Issue'}]},
    {id:'bus',type:'bus',label:'Fabric'}
  ]
  const ir={modules,columns:2},s=checked(ir),svg=render(s)
  const expanded=checked({...ir,display:{lane:{mode:'expanded'}}})
  assert.ok(s.height<expanded.height*.7)
  assert.deepEqual(s.instances.map(i=>i.id),expanded.instances.map(i=>i.id))
  assert.deepEqual(s.visuals[0].cells.map(c=>c.sources.length),[1,1,5,1])
  const [core,,ctl,,bus]=s.blocks
  assert.equal(bus.x,core.x)
  assert.equal(bus.x+bus.w,ctl.x+ctl.w)
  assert.match(svg,/fill="#ebc6c5"/)
  assert.match(svg,/fill="#daecd4"/)
  assert.match(svg,/fill="#f3f3f3"/)
  assert.match(svg,/fill="#713634" font-size="\d+" font-weight="700"/)
  assert.doesNotMatch(render(checked({...ir,theme:'night'})),/#ebc6c5/)
  assert.match(render(checked({...ir,edits:{seq:{tint:'memory'}}})),/#dcecfb/)
})

test('parallel banks meet fixed MAC pins without bending or reordering',()=>{
  const modules=[
    {id:'q',type:'memory',symbol:'fifo',label:'Queue',ports:[{id:'Q',count:2,side:'bottom',direction:'out'}]},
    {id:'m',type:'compute',symbol:'mac',label:'MAC',rotation:90}
  ]
  const connections=['B','A'].map((pin,i)=>({from:'q.Q['+i+']',to:'m.'+pin,kind:i?'control':'data',main:true}))
  connections[0].label='B'
  const ir={modules,connections},s=checked(ir),svg=render(s)
  assert.ok(s.wires[0].badge.x<s.wires[0].points[0][0])
  assert.deepEqual(s.wires.map(w=>w.points.length),[2,2])
  assert.deepEqual(s.ports.filter(p=>p.owner==='m').map(p=>p.key),['m.A','m.B','m.Y','m.C'])
  assert.equal((svg.match(/fill-opacity=".14"/g)||[]).length,6)
  for(const id of ['dataArrow','controlArrow']){
    assert.ok(svg.includes('id="'+id+'"'))
    assert.ok(svg.includes('marker-end="url(#'+id+')"'))
  }
  assert.doesNotMatch(render(checked({...ir,colorMode:'grayscale'})),/#bb3032|#2259a5/)
  assert.doesNotMatch(render(checked({...ir,theme:'mono'})),/#bb3032|#2259a5/)
  const unmarked=checked({...ir,connections:connections.map(e=>({...e,main:false}))})
  assert.deepEqual(unmarked.wires.map(e=>e.points),s.wires.map(e=>e.points))
  assert.doesNotMatch(render(unmarked),/dataArrow|controlArrow/)
  const manual=checked({...ir,canvas:{width:400,height:440},modules:modules.map((m,i)=>({...m,
    box:i?{x:100,y:250,w:120,h:140}:{x:60,y:80,w:204,h:90}}))})
  assert.deepEqual(manual.ports.slice(0,2).map(p=>p.at[0]),[128,196])
})
