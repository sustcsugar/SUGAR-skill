import {installLayers} from '../render/layers.mjs'
import {createRequire} from 'node:module'
import {mkdirSync,writeFileSync} from 'node:fs'
import {dirname} from 'node:path'
import {publication,render} from './compiler.mjs'
import {escapeText} from '../render/svg.mjs'
const require=createRequire(import.meta.url)
function reader(ir,svg){
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>${escapeText(ir.title)}</title>
<style>body{background:#edf1f6;color:#172942;margin:0;font:15px Arial}header{flex-wrap:wrap;display:flex;gap:12px;align-items:center;padding:18px;background:white}strong{margin-right:auto}button{border:1px solid #789;background:white;padding:7px;cursor:pointer}main{margin:24px auto;width:min(96%,1050px);background:white}svg{display:block;width:100%;height:auto}g[data-net]:hover polyline{stroke:#cc5300;stroke-width:2}body.gray svg{filter:grayscale(1)}@media print{header{display:none}main{width:${ir.printWidthPt||515.52}pt;margin:0}}</style>
<header><strong>${escapeText(ir.title)}</strong><button onclick="document.body.classList.toggle('gray')">Grayscale</button><button onclick="document.querySelector('main').style.width='${ir.printWidthPt||515.52}pt'">Print size</button><button onclick="document.querySelector('main').style.width='min(96%,1050px)'">Fit</button></header><main>${svg}</main><script>(${installLayers.toString()})(document.querySelector('header'))</script></html>`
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
    const t=owner?{str:el.textContent,owner:owner.dataset.id,limit:Number(el.dataset.limit)}:s.texts[i++]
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
      if(t.owner===n.id){
        if(x<n.x||y<n.y||x+w>n.x+n.w||y+h>n.y+n.h)fail('T_OWNER',n.id)
      }else if(over(n,r))fail('T_BLOCK',n.id)
    }
    for(const l of wires)if(over(l,r))fail('T_WIRE',l.id)
    labels.push({...r,str:t.str})
  }
  return errors
}
export async function deliver(ir,out,validateOnly=false,contract=null){
  const {scene:s,report:r,graph,layout}=publication(ir,contract)
  if(validateOnly||!r.ok)return r
  if(!out?.endsWith('.html'))throw Error('Specify output.html')
  const base=out.slice(0,-5),markup=render(s)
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
    const pdf=await page.pdf({printBackground:true,preferCSSPageSize:true})
    const png=await page.screenshot()
    await page.locator('svg').evaluate(el=>el.style.filter='grayscale(1)')
    const gray=await page.screenshot()
    mkdirSync(dirname(out),{recursive:true})
    for(const [ext,data] of Object.entries({pdf,png,'gray.png':gray,svg:markup,html:reader(ir,markup),
      'visual.json':JSON.stringify(graph,null,2),'layout.json':JSON.stringify(layout,null,2),
      'ir.json':JSON.stringify(ir,null,2),'scene.json':JSON.stringify(s,null,2),'report.json':JSON.stringify(r,null,2)}))
      writeFileSync(base+'.'+ext,data)
    return r
  }finally{await browser.close()}
}
