import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {library} from '../engine/model/library.mjs'
import {compile} from '../engine/model/scene.mjs'
import {svg} from '../engine/render/svg.mjs'
const read=f=>JSON.parse(readFileSync(new URL('../'+f,import.meta.url),'utf8'))
const schema=read('schemas/architecture.schema.json'),theme=read('themes/paper.json')
const build=(modules,connections=[])=>compile({version:1,title:'Test',modules,connections},schema)
const mux={id:'m',label:'MUX',type:'compute',symbol:'mux'}
test('all registered symbols × 15 orientations have correct pin coordinates and bounds',()=>{
  for(const [symbol,{type}] of Object.entries(library)){
    const m={id:'u',label:symbol,symbol,type}
    const base=build([m]).scene
    const b=base.blocks[0]
    for(const rotation of [0,90,180,270,360])for(const mirror of ['none','horizontal','vertical']){
      const {ok,scene}=build([{...m,rotation,mirror}])
      assert.ok(ok,symbol)
      const n=scene.blocks[0]
      assert.deepEqual([n.w,n.h],rotation%180?[b.h,b.w]:[b.w,b.h])
      assert.doesNotMatch(svg(scene,theme,true),/NaN|undefined/)
      for(const pin of scene.ports){
        const src=base.ports.find(t=>t.key===pin.key)
        let x=src.at[0]-b.x,y=src.at[1]-b.y,w=b.w,h=b.h
        for(let i=0;i<rotation;i+=90)[x,y,w,h]=[h-y,x,h,w]
        if(mirror==='horizontal')x=w-x
        if(mirror==='vertical')y=h-y
        assert.deepEqual(pin.at,[n.x+x,n.y+y])
        assert.equal(pin.side,x===0?'left':x===w?'right':y===0?'top':'bottom')
      }
    }
  }
})
test('rotated connections route from transformed ports',()=>{
  const dst={id:'v',type:'compute',symbol:'buf',label:'BUF',rotation:90,mirror:'horizontal'}
  const r=build([{...mux,rotation:90,mirror:'horizontal'},dst],[{from:'m.Y',to:'v.A',kind:'data'}])
  assert.ok(r.ok,JSON.stringify(r.errors))
  assert.equal(r.scene.wires[0].points.length,2)
  assert.equal(r.scene.ports.find(p=>p.key==='m.Y').side,'bottom')
})
test('nested orientation composes and keeps descendants inside the group',()=>{
  const r=build([{id:'g',type:'group',label:'SM',symbol:'sm',rotation:90,modules:[{...mux,mirror:'horizontal'}]}])
  assert.ok(r.ok,JSON.stringify(r.errors))
  assert.equal(r.scene.ports.find(p=>p.key==='m.Y').side,'top')
})
test('only quarter turns and declared mirrors allowed',()=>{
  assert.equal(build([{...mux,rotation:45}]).ok,false)
  assert.equal(build([{...mux,mirror:'diagonal'}]).ok,false)
})
