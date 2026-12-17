import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {library} from '../engine/model/library.mjs'
import {compile} from '../engine/model/scene.mjs'
import {svg} from '../engine/render/svg.mjs'
import {publication,render} from '../engine/publication/compiler.mjs'
const read=f=>JSON.parse(readFileSync(new URL('../'+f,import.meta.url),'utf8'))
const schema=read('schemas/architecture.schema.json'),paper=read('themes/paper.json')
const make=(blocks,nets=[])=>({version:2,profile:'publication',title:'Test',width:516,height:500,panels:[{layout:'panel',blocks}],nets})

test('publication embeds identical V1 symbols and rotates the same pins',()=>{
  for(const [symbol,{type}] of Object.entries(library)){
    for(const rotation of [0,90,180,270,360])for(const mirror of ['none','horizontal','vertical']){
      const mod={id:'unit',type,symbol,label:symbol,rotation,mirror}
      const v1=compile({version:1,title:'Test',modules:[mod],connections:[]},schema)
      const {x,y,w,h}=v1.scene.blocks[0]
      const {scene,report}=publication(make([{...mod,x,y,w,h}]))
      assert.ok(report.ok,symbol+JSON.stringify(report.errors))
      const markup=svg(v1.scene,paper,true).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'')
      assert.ok(render(scene).includes(markup),symbol)
      for(const p of scene.blocks[0].pins){
        const ref=v1.scene.ports.find(e=>e.key==='unit.'+p.id)
        assert.deepEqual(p.at,ref.at)
        assert.equal(p.side,ref.side[0].toUpperCase())
      }
    }
  }
})
test('V2 wires land on named logical pins and reject ambiguous inputs',()=>{
  const a={id:'a',symbol:'shift_register',label:'SR',x:10,y:30,w:150,h:104}
  const b={...a,id:'b',symbol:'mux',label:'MUX',x:280}
  const e={id:'d',from:'a',to:'b',fromPin:'Q',toPin:'B'}
  const {report,scene}=publication(make([a,b],[e]))
  assert.ok(report.ok,JSON.stringify(report.errors))
  assert.deepEqual(scene.paths[0].points.at(-1),[280,88])
  for(const toPin of [undefined,'Y','bad'])assert.throws(()=>publication(make([a,b],[{...e,toPin}])),/pin/)
  assert.throws(()=>publication(make([{...b,symbol:'unknown'}])),/Unknown component/)
  assert.ok(publication(make([{...a,h:30}])).report.errors.some(e=>e.code==='G_SIZE'))
  assert.ok(publication({...make([a]),printWidthPt:200}).report.errors.some(e=>e.code==='T_PRINT'))
})
