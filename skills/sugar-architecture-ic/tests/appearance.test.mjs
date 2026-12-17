import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {build} from '../engine/compiler.mjs'
import {render} from '../engine/render/diagram.mjs'
import {design} from '../engine/model/design.mjs'
const read=file=>JSON.parse(readFileSync(new URL('../'+file,import.meta.url)))
const schema=read('schemas/architecture.schema.json')
const sample=read('examples/cells/unified.json')
const run=patch=>build({...sample,...patch},schema)
test('themes, permissions and vector color conversion preserve routes',()=>{
  const ref=run({})
  for(const theme of ['night','paper','academic','manual','mono'])for(const colorMode of ['color','grayscale','bw']){
    const a=run({theme,colorMode}),b=run({theme,colorMode,permission:'readonly'})
    assert.deepEqual(a.scene,b.scene)
    assert.deepEqual(a.layout,ref.layout)
    const svg=render(a.scene)
    if(colorMode==='color')continue
    const colors=[...svg.matchAll(/(?:fill|stroke)="(#[0-9a-f]{6})"/gi)].map(m=>m[1])
    assert.ok(colors.length>10)
    for(const c of colors){
      assert.equal(c.slice(1,3).repeat(3),c.slice(1))
      if(colorMode==='bw')assert.ok(['#ffffff','#000000'].includes(c))
    }
  }
})
test('academic typography and contrast checks',()=>{
  const a=run({}),svg=render(a.scene)
  assert.match(svg,/font-family="Arial, Helvetica/)
  assert.doesNotMatch(svg,/ rx="[1-9]/)
  assert.equal(a.report.gray.ok,true)
  const theme={memory:['#ababab','#303030'],compute:['#ababab','#202020'],ink:'#ababab'}
  const warnings=run({theme})
  assert.ok(warnings.report.ok)
  for(const code of ['GRAY_FILL','GRAY_CONTRAST'])assert.ok(warnings.report.gray.issues.some(i=>i.code===code))
  const strict=run({theme,quality:{grayPolicy:'error'}})
  assert.equal(strict.report.ok,false)
  assert.ok(run({colorMode:'bw'}).report.gray.issues.some(i=>i.code==='GRAY_FILL'))
  for(const arg of [{permission:'write'},{colorMode:'gray'},{quality:{minGrayDelta:256}}])assert.throws(()=>design({...sample,...arg}))
})
