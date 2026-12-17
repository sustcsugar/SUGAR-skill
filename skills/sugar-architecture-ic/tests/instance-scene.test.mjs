import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {compile} from '../engine/model/scene.mjs'
import {publication} from '../engine/publication/compiler.mjs'
import {checkView} from '../engine/topology.mjs'
const read=f=>JSON.parse(readFileSync(new URL('../'+f,import.meta.url),'utf8'))
const schema=read('schemas/architecture.schema.json')
const sample=read('examples/cells/instances.json')
const modes=['stack','collapsed','ellipsis','array','array-detail','expanded']
function build(ir){
  const r=compile(ir,schema)
  assert.ok(r.ok,JSON.stringify(r.errors))
  return r.scene
}
test('physical endpoints survive mode changes, including ordered omissions',()=>{
  const before=structuredClone(sample)
  for(const mode of modes){
    const s=build({...sample,display:{cluster:{mode,target:'pe2'}}})
    assert.equal(s.instances.length,6)
    assert.equal(s.connections.length,8)
    assert.deepEqual(s.connections.map(({from,to})=>[from,to]),sample.connections.map(e=>[e.from,e.to]))
    for(const c of s.connections){
      assert.equal(c.paths.length,1)
      const path=s.paths[c.paths[0]]
      assert.equal(path.id,c.id)
      assert.deepEqual(path.points[0],s.ports.find(p=>p.key===c.from).at)
      assert.deepEqual(path.points.at(-1),s.ports.find(p=>p.key===c.to).at)
    }
    if(mode==='ellipsis')assert.deepEqual(s.visuals[0].cells[1].sources,['pe1','pe2'])
    if(mode==='array-detail')assert.equal(s.details[0].target,'pe2')
    assert.deepEqual(JSON.parse(JSON.stringify(s)),JSON.parse(JSON.stringify(build({...sample,display:{cluster:{mode,target:'pe2'}}}))))
  }
  assert.deepEqual(sample,before)
})
const ids=['pe[0]','pe[1]','pe[2]','pe[3]']
const group={id:'pe',label:'PE',type:'compute',repeat:4,representation:{mode:'stack'}}
const ir={version:1,title:'PE',modules:[group],connections:[],columns:2}
test('both adapters project identical members into the same frame',()=>{
  for(const mode of ['stack','ends','array','collapsed']){
    const s=build({...ir,modules:[{...group,representation:{mode}}]})
    const {x,y,w,h}=s.blocks[0]
    const b={id:'pe',label:'PE',members:ids,x,y,w,h,representation:{mode}}
    const p=publication({title:'PE',profile:'publication',version:2,width:516,height:500,panels:[{layout:'panel',blocks:[b]}]}).scene
    assert.deepEqual(s.visuals,p.visuals)
    assert.deepEqual(s.instances,p.instances)
  }
})
test('hidden internal wires keep their real endpoints, manual path and ID',()=>{
  const input=structuredClone(ir)
  input.modules[0].ports=[{id:'Q',side:'right',direction:'out'},{id:'D',side:'left',direction:'in'}]
  input.connections=[{from:'pe[0].Q',to:'pe[1].D',kind:'data',via:{x:228,y:116}}]
  const folded=build(input)
  assert.equal(folded.wires.length,0)
  assert.equal(folded.connections[0].internal,true)
  assert.deepEqual(folded.connections[0].paths,[])
  const open=build({...input,display:{pe:{mode:'expanded'}}})
  assert.equal(open.wires[0].key,folded.connections[0].id)
  assert.deepEqual(open.wires[0].via,input.connections[0].via)
})
test('approved repetition and edits preserve the original group contract',()=>{
  const m={approved:true,revision:1,modules:[{type:'TOP',instances:['top']},{type:'PE',instances:ids}]}
  const view={drawing:'IP',layout:'grid',nodes:ids,edges:[],repeat:{PE:'stack'}}
  const t={revision:1,nodes:[{id:'top',parent:null},...ids.map(id=>({id,parent:'top'}))],edges:[],views:{main:view}}
  checkView(m,t,{...ir,viewId:'main',display:{pe:{mode:'expanded'}}})
  const explicit={...group,members:ids};delete explicit.repeat
  checkView(m,t,{...ir,viewId:'main',modules:[explicit]})
  assert.deepEqual(build({...ir,modules:[explicit]}).instances,build(ir).instances)
  assert.throws(()=>checkView(m,t,{...ir,viewId:'main',modules:[{...explicit,members:[...ids].reverse()}]}),/R004/)
  for(const members of [['pe0','pe0'],['pe0','bad'],['pe0','src']]){
    const input=structuredClone(sample)
    input.instanceGroups[0].members=members
    assert.equal(compile(input,schema).ok,false)
  }
})
