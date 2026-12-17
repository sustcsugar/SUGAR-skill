import {installLayers} from './render/layers.mjs'
import {createRequire} from 'node:module'
import {mkdirSync,writeFileSync} from 'node:fs'
import {dirname} from 'node:path'
import {build} from './compiler.mjs'
import {render} from './render/diagram.mjs'
import {browserEngine} from '../bin/browser-engine.mjs'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8').replace(/^\uFEFF/,'')
const schema=JSON.parse(read('schemas/architecture.schema.json'))

function bundle(ir,contract){
  const engine=browserEngine(read)
  const payload=JSON.stringify({ir,schema,contract}).replaceAll('<','\\u003c')
  return read('engine/render/viewer.html').replace('__ENGINE__',()=>engine)
    .replace('__VIEWER__',()=>read('engine/render/editor.js')+'\n'+read('engine/render/viewer.js')).replace('__PAYLOAD__',()=>payload)
}

import {escapeText} from './render/svg.mjs'
const require=createRequire(import.meta.url)
function reader(ir,svg){
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>${escapeText(ir.title)}</title>
<style>body{background:#edf1f6;color:#172942;margin:0;font:15px Arial}header{flex-wrap:wrap;display:flex;gap:12px;align-items:center;padding:18px;background:white}strong{margin-right:auto}button{border:1px solid #789;background:white;padding:7px;cursor:pointer}main{margin:24px auto;width:min(96%,1050px);background:white}svg{display:block;width:100%;height:auto}g[data-net]:hover polyline{stroke:#cc5300;stroke-width:2}body.gray svg{filter:grayscale(1)}@media print{header{display:none}main{width:${ir.quality.printWidthPt||515.52}pt;margin:0}}</style>
<header><strong>${escapeText(ir.title)}</strong><button onclick="document.body.classList.toggle('gray')">Grayscale</button><button onclick="document.querySelector('main').style.width='${ir.quality.printWidthPt||515.52}pt'">Print size</button><button onclick="document.querySelector('main').style.width='min(96%,1050px)'">Fit</button></header><main>${svg}</main><script>(${installLayers.toString()})(document.querySelector('header'))</script></html>`
}
// Run in Chromium after fonts resolve. All boxes use the original viewBox coordinates.
function measure(s){
  const errors=[],labels=[],over=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y
  const root=document.querySelector('svg')
  const wires=[...s.paths,...s.guides.map(points=>({points,id:'guide'}))].flatMap(p=>p.points.slice(1).map(([x,y],i)=>{
    const [u,v]=p.points[i]
    return {x:Math.min(x,u)-.7,y:Math.min(y,v)-.7,w:Math.abs(x-u)+1.4,h:Math.abs(y-v)+1.4,id:p.id}
  }))
  let i=0
  for(const el of root.querySelectorAll('text')){
    const owner=el.closest('[data-symbol]')
    const t=owner||el.hasAttribute("data-limit")?{str:el.textContent,owner:(owner||el.closest("[data-id]"))?.dataset.id,limit:Number(el.dataset.limit)}:s.texts[i++]
    const box=el.getBBox()
    // Project symbol-local coordinates back into the publication viewBox.
    const m=root.getScreenCTM().inverse().multiply(el.getScreenCTM())
    const a=new DOMPoint(box.x,box.y).matrixTransform(m)
    const b=new DOMPoint(box.x+box.width,box.y+box.height).matrixTransform(m)
    const x=Math.min(a.x,b.x),y=Math.min(a.y,b.y),w=Math.abs(a.x-b.x),h=Math.abs(a.y-b.y)
    const r={x,y,w,h}
    const fail=(code,other='')=>errors.push({code,subject:t.str+' '+other})
    if(box.width>t.limit+.02||x<0||y<0||x+w>s.width||y+h>s.height)fail('T_FIT',Math.round(w)+' / '+t.limit)
    for(const a of labels)if(over(a,r))fail('T_COLLISION',a.str)
    for(const n of s.blocks){
      if(n.slot||n.projected)continue
      if(t.owner===n.id){
        if(x<n.x||y<n.y||x+w>n.x+n.w||y+h>n.y+n.h)fail('T_OWNER',n.id)
      }else if(over(n,r))fail('T_BLOCK',n.id)
    }
    for(const l of wires)if(over(l,r))fail('T_WIRE',l.id)
    labels.push({...r,str:t.str})
  }
  return errors
}
export async function deliver(source,out,validateOnly=false,contract=null,input=null){
  const {ir,scene:s,report:r,graph,layout}=build(source,schema,contract)
  if(!r.ok||validateOnly)return r
  if(!out?.endsWith('.html'))throw Error('Specify output.html')
  const base=out.slice(0,-5),markup=render(s)
  const wants=k=>ir.export.includes(k)
  const items=new Map(),put=(k,ext,data)=>{if(wants(k))items.set(base+'.'+ext,data)}
  if(wants('html'))put('html','html',bundle(ir,contract))
  put('readonly',wants('html')?'readonly.html':'html',reader(ir,markup))
  put('svg','svg',markup)
  for(const [k,ext,data] of [['visual','visual',graph],['coordinates','layout',layout],['json','ir',ir],['scene','scene',s]])
    if(wants(k))put(k,ext+'.json',JSON.stringify(data,null,2))
  if(ir.quality.publication||ir.quality.browser||ir.quality.grayscale||['pdf','png','gray'].some(wants))
    await raster(s,r,markup,wants,put)
  if(!r.ok)return r
  put('report','report.json',JSON.stringify(r,null,2))
  r.artifacts=[...items.keys()]
  if(input&&r.artifacts.some(f=>resolve(f)===resolve(input)))throw Error('Output conflicts with input')
  mkdirSync(dirname(out),{recursive:true})
  for(const [file,data] of items)writeFileSync(file,data)
  return r
}

async function raster(s,r,markup,wants,put){
  const {chromium}=require('playwright')
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH})
  try{
    const w=s.print,h=w*s.height/s.width
    const page=await browser.newPage({viewport:{width:Math.ceil(w*4/3),height:Math.ceil(h*4/3)},deviceScaleFactor:3})
    await page.setContent(`<style>@page{margin:0;size:${w}pt ${h}pt}body{margin:0}svg{display:block} @media print{svg{width:99.7%;height:auto}}</style>`+markup)
    await page.evaluate(()=>document.fonts.ready)
    r.errors.push(...await page.evaluate(measure,s))
    r.ok=!r.errors.length;r.browser=r.ok?'pass':'fail'
    if(!r.ok)return r
    if(wants('pdf'))put('pdf','pdf',await page.pdf({printBackground:true,preferCSSPageSize:true}))
    if(wants('png'))put('png','png',await page.screenshot())
    if(wants('gray')||r.quality.grayscale){
      await page.locator('svg').evaluate(el=>el.style.filter='grayscale(1)')
      const gray=await page.screenshot()
      put('gray','gray.png',gray)
      r.grayscale='rendered for visual review'
    }
  }finally{await browser.close()}
}
