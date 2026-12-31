import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {library} from '../engine/model/library.mjs'
import {normalize} from '../engine/model/ir.mjs'
import {compile} from '../engine/model/scene.mjs'
import {svg} from '../engine/render/svg.mjs'
const read=f=>JSON.parse(readFileSync(new URL('../'+f,import.meta.url),'utf8'))
const schema=read('schemas/architecture.schema.json')
const input=symbol=>({version:1,title:'Test',modules:[{id:'u',label:symbol,type:library[symbol].type,symbol}],connections:[]})
test('all declared symbols have a renderer and valid defaults',()=>{
  assert.deepEqual(schema.$defs.module.properties.symbol.enum,Object.keys(library))
  for(const [symbol,def] of Object.entries(library)){
    const ir=input(symbol)
    assert.deepEqual([...normalize(ir,schema).ports.keys()],(def.pins||[]).map(p=>'u.'+p.id))
    const result=compile(ir,schema)
    assert.ok(result.ok,symbol)
    for(const mode of ['paper','mono','night']){
      const output=svg(result.scene,read('themes/'+mode+'.json'),true)
      assert.ok(output.includes('data-symbol="'+symbol+'"'))
      assert.doesNotMatch(output,/NaN|undefined/)
    }
  }
})
test('mismatched symbols and pin order rejected',()=>{
  const ir=input('dff')
  ir.modules[0].ports=[...library.dff.pins].reverse()
  assert.equal(compile(ir,schema).errors[0].code,'P_SYMBOL_ORDER')
  ir.modules[0].type='bus'
  assert.equal(compile(ir,schema).errors[0].code,'M_SYMBOL_TYPE')
})
test('inversion bubbles and exclusive-or extra arc',()=>{
  const render=k=>svg(compile(input(k),schema).scene,read('themes/paper.json'),true)
  for(const k of ['nand','nor','xnor','inv','dffn','dffr','clkinv'])assert.match(render(k),/<circle/)
  for(const k of ['and','or','xor','buf','dff'])assert.doesNotMatch(render(k),/<circle/)
  assert.match(render('xor'),/M16 8Q40/)
})
test('fixed pin heights track movement and match symbol stubs',()=>{
  const ir=read('examples/cells/datapath.json')
  ir.edits={dff:{dy:7,dx:4,label:'DFF <Q>'}}
  const r=compile(ir,schema)
  assert.ok(r.ok)
  const d=r.scene.blocks.at(-1)
  assert.deepEqual(r.scene.wires.at(-1).points.at(-1),[d.x,d.y+30])
  assert.match(svg(r.scene,read('themes/paper.json')),/DFF &lt;Q&gt;/)
})
test('clock chain reaches CLK instead of EN',()=>{
  const r=compile(read('examples/cells/clock.json'),schema)
  assert.ok(r.ok)
  const g=r.scene.blocks[3]
  assert.deepEqual(r.scene.wires[2].points.at(-1),[g.x,g.y+30])
})

test('storage access, clocked shifts and combinational shifts stay distinct',()=>{
  for(const k of ['fifo','buffer','stack']){
    const ir=input(k)
    ir.modules[0].ports=[{id:'DIN',side:'left',direction:'in'},{id:'DOUT',side:'right',direction:'out'}]
    const result=compile(ir,schema)
    assert.ok(result.ok)
    assert.equal(result.scene.ports.length,2)
    assert.ok(svg(result.scene,read('themes/mono.json')).includes('data-access="'+k+'"'))
  }
  assert.deepEqual(library.shift_register.pins.map(p=>p.id),['D','Q','CLK'])
  assert.deepEqual(library.barrel_shifter.pins.map(p=>p.id),['A','Y','SHAMT'])
})

test('catalog translations do not change compound gates or register geometry',()=>{
  const render=k=>svg(compile(input(k),schema).scene,read('themes/paper.json'),true)
  const compound=['aoi21','oai21','aoi22','oai22']
  for(const k of [...compound,'reg','dff','dffn','dffr','latch','tff','jkff','sdff']){
    const def=library[k],group=def.group
    const reference=render(k)
    if(compound.includes(k))assert.match(reference,/<circle/,k)
    try{
      def.group='分类名称'
      assert.equal(render(k),reference,k)
    }finally{
      def.group=group
    }
  }
})
