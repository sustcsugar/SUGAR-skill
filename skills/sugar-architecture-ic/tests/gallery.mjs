import {resolve} from 'node:path'
import {writeFileSync} from 'node:fs'
import {fabric} from '../engine/publication/fabric.mjs'
import {deliver} from '../engine/publication/delivery.mjs'
const dir=resolve(process.argv[2])
const kinds=['mesh','systolic','ring','crossbar','butterfly','memory-bank','gpu']
for(const kind of kinds){
  const report=await deliver({...fabric(kind),export:['html','svg','pdf','visual','coordinates']},resolve(dir,kind+'.html'))
  if(!report.ok)throw Error(kind+JSON.stringify(report.errors))
}
writeFileSync(resolve(dir,'index.html'),`<!doctype html><meta charset="utf-8"><title>SUGAR · Reference Topology</title>
<style>body{margin:5% auto;max-width:920px;background:#eef3f7;font:16px system-ui;color:#142942}article{padding:24px;margin:20px 0;background:white}img{display:block;width:100%}a{color:#006b61;margin-right:16px}</style>
<h1>Hardware Reference Topology</h1><p>Parameters are illustrative and used only for layout tests. Select a drawing to open the interactive view.</p>
${kinds.map(k=>'<article><a href="'+k+'.html"><img src="'+k+'.svg"></a><a href="'+k+'.pdf">PDF</a><a href="'+k+'.visual.json">Visual Graph</a><a href="'+k+'.layout.json">Layout IR</a></article>').join('')}`)
