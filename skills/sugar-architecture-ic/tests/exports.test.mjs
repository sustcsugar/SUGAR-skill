import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,readdirSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {design} from '../engine/model/design.mjs'
import {deliver} from '../engine/delivery.mjs'

const read=name=>JSON.parse(readFileSync(new URL('../examples/'+name+'.json',import.meta.url)))
test('all generations default to only editable HTML, explicit lists still work',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'sugar-export-'))
  try{
    for(const f of ['dma/architecture','cells/storage-paper','cells/unified']){
      const input=read(f)
      assert.deepEqual(design(input).export,['html'])
      assert.equal(design(input).permission,'editable')
    }
    const s=read('dma/architecture')
    const result=await deliver(s,join(dir,'design.html'))
    assert.ok(result.ok)
    assert.deepEqual(readdirSync(dir),['design.html'])
    const batch=await deliver({...s,export:['svg','json'],visibility:{wire:false}},join(dir,'batch.html'))
    assert.ok(batch.ok)
    assert.deepEqual(readdirSync(dir).sort(),['batch.ir.json','batch.svg','design.html'])
    assert.match(readFileSync(join(dir,'batch.svg'),'utf8'),/data-layer="wire" display="none"/)
    assert.throws(()=>design({...s,visibility:{wire:1}}))
  }finally{rmSync(dir,{recursive:true,force:true})}
})
