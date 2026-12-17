import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {publication,render} from '../../../../skills/sugar-architecture-ic/engine/publication/compiler.mjs'
const read=f=>JSON.parse(readFileSync(new URL('../examples/'+f+'.json',import.meta.url)))
const overview=()=>read('01-overview')
for(const f of ['01-overview','02-pipe','03-tree','04-timing'])test(f+' satisfies independent assertions',()=>{
  const ir=read(f),contract=read('contracts/'+f.slice(0,2))
  const {scene,report}=publication(ir,contract)
  assert.equal(report.ok,true,JSON.stringify(report.errors))
  assert.equal(report.crossings,0)
  assert.equal(render(scene),render(publication(ir).scene))
})
test('broadcast drives 9 receivers using a single visible fork after folding',()=>{
  const {scene:s}=publication(overview())
  const xy=s.nets.find(n=>n.id==='xy')
  assert.equal(xy.totalBits,22);assert.equal(xy.lanes.length,9)
  assert.equal(s.paths.filter(p=>p.id==='xy').length,4)
  assert.equal(s.nets.find(n=>n.id==='config').totalBits,2064)
  assert.equal(s.nets.find(n=>n.id==='layers').totalBits,264)
})
test('interface fields and lane order are checked',()=>{
  const ir=overview(),config=ir.nets.find(n=>n.id==='config')
  config.to.reverse()
  assert.ok(publication(ir,read('contracts/01')).report.errors.some(e=>e.code==='C_NET'))
  config.bits=257
  assert.throws(()=>publication(ir),/Width mismatch/)
})
test('same drawing reduced to single column is rejected',()=>{
  assert.ok(publication({...overview(),printWidthPt:252}).report.errors.some(e=>e.code==='T_PRINT'))
})
test('reversed foreground order breaks tree contract',()=>{
  const ir=read('03-tree')
  ir.panels[0].inputs.reverse()
  assert.ok(publication(ir,read('contracts/03')).report.errors.some(e=>e.code==='C_PATH'))
})
test('generate balanced tree for a different input count',()=>{
  const ir=read('03-tree'),p=ir.panels[0]
  p.inputs=p.inputs.slice(0,4);p.columns.pop();p.blocks=[]
  ir.nets=[];ir.required=[]
  assert.equal(publication(ir).scene.blocks.length,7)
  p.inputs.pop()
  assert.throws(()=>publication(ir),/power-of-two/)
})
test('bad stage order and overlapping timing intervals fail',()=>{
  const ir=read('02-pipe')
  ir.panels[0].stages[1].edge=1
  assert.throws(()=>publication(ir),/advance/)
  const time=read('04-timing')
  time.panels[0].rows[0].spans[1][0]=0
  assert.throws(()=>publication(time),/timing span/)
})
test('unknown target and malformed links fail',()=>{
  const ir=overview()
  ir.nets[0].to='missing'
  assert.throws(()=>publication(ir),/Unknown endpoint/)
})
test('missing architectural fact is flagged even when remaining scene is valid',()=>{
  const ir=overview()
  ir.required=[];ir.nets=ir.nets.filter(n=>n.id!=='G_CFG')
  assert.ok(publication(ir,read('contracts/01')).report.errors.some(e=>e.code==='C_MISSING'))
})
test('explicit block collision is caught',()=>{
  const ir=overview()
  ir.panels[0].blocks[0].x=80
  assert.ok(publication(ir).report.errors.some(e=>e.code==='G_OVERLAP'))
})

test('OSD clock labels use one-based ticks without changing latency',()=>{
  const read=name=>JSON.parse(readFileSync(new URL('../examples/'+name+'.json',import.meta.url)))
  const labels=publication(read('04-timing')).scene.texts.map(x=>x.str)
  assert.deepEqual(labels.filter(x=>/^T\d+$/.test(x)),Array.from({length:11},(_,i)=>'T'+(i+1)))
  const pipe=read('02-pipe')
  pipe.panels[0].stages[0].title='E1'
  assert.throws(()=>publication(pipe),/Expected cycle/)
})
