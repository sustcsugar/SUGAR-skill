import {test} from 'node:test'
import assert from 'node:assert/strict'
import {textLayer} from '../engine/render/layers.mjs'

test('clock labels in saved Chinese and English drawings share the clock layer',()=>{
  for(const value of ['时钟周期','第 2 个时钟周期','T3','T12 delay','Cycle','clock cycles','CYCLES 4–8']){
    assert.equal(textLayer(value,'note'),'clock',value)
  }
})

test('ordinary captions, signal names and zero-based IDs keep their layer',()=>{
  for(const value of ['T0','T01','T9_valid','recycle','clock cycle_count','T1clk','周期统计']){
    assert.equal(textLayer(value,'module'),'module',value)
  }
  assert.equal(textLayer('(a) Data path','note'),'heading')
  assert.equal(textLayer('中文注释','note'),'note')
  assert.equal(textLayer('组合逻辑'),'description')
})
