const {chromium}=require('playwright')
const {mkdtempSync,rmSync,readFileSync,writeFileSync}=require('node:fs')
const {tmpdir}=require('node:os')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
  const dir=mkdtempSync(join(tmpdir(),'sugar-panel-hierarchy-'))
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH})
  try{
    const {deliver}=await import('../engine/delivery.mjs')
    const input={
      workspace:true,version:3,title:'Panel hierarchy',width:740,height:300,
      modules:[
        {id:'src',label:'Src',type:'compute',ports:[{id:'q',side:'right',direction:'out',width:32}]},
        {id:'sub',label:'Hardware',type:'group',modules:[
          {id:'x',label:'X',type:'compute',ports:[{id:'d',side:'left',direction:'in',width:32},{id:'q',side:'right',direction:'out',width:32}]},
          {id:'y',label:'Y',type:'compute',ports:[{id:'d',side:'left',direction:'in',width:32},{id:'q',side:'right',direction:'out',width:32}]}
        ]},
        {id:'dst',label:'Dst',type:'compute',ports:[{id:'d',side:'left',direction:'in',width:32}]},
        {id:'pipe',label:'PIPE',type:'compute',repeat:8}
      ],
      connections:[
        {id:'a',from:'src.q',to:'x.d',kind:'data',bits:32},
        {id:'b',from:'x.q',to:'y.d',kind:'data',bits:32},
        {id:'c',from:'y.q',to:'dst.d',kind:'data',bits:32}
      ],
      layout:{type:'panel',groups:[{id:'display',label:'Display',members:['x','y']}],panels:[
        {layout:'pipeline',left:24,right:716,gap:40,axisY:22,stages:[{},{},{},{}],lanes:[{y:120,h:52,cells:[{id:'src',col:0},{id:'x',col:1},{id:'y',col:2},{id:'dst',col:3}]}]},
        {layout:'panel',blocks:[{id:'pipe',x:220,y:210,w:300,h:62}]}
      ]},
      hierarchy:{expanded:{sub:true,display:true}},representation:{pipe:{mode:'stack'}}
    }
    const file=join(dir,'diagram.html')
    const generated=await deliver(input,file)
    assert.ok(generated.ok,JSON.stringify(generated.errors))
    const page=await browser.newPage({viewport:{width:1500,height:850}})
    page.on('pageerror',error=>{throw error})
    page.on('dialog',dialog=>dialog.type()==='prompt'?dialog.accept('5000,5000'):dialog.accept())
    await page.goto(pathToFileURL(file).href)
    assert.equal(await page.locator('#layoutSelect').inputValue(),'panel')
    await page.click('#edit')
    assert.equal(await page.locator('#openIR').isVisible(),false)
    assert.equal(await page.locator('#connect').isVisible(),false)
    await page.locator('#stage text[data-id="x"]').click()
    await page.keyboard.press('ArrowRight')
    const original=await page.evaluate(()=>scene.blocks.find(n=>n.id==='x').x)
    await page.click('#edit')
    await page.click('#branches')
    const sub=page.locator('#branchTree [data-focus="sub"]').locator('..').locator('button').first()
    await sub.click()
    assert.ok(await page.locator('#stage [data-id="sub"]').count())
    assert.equal(await page.locator('#stage [data-id="x"]').count(),0)
    await sub.click()
    assert.ok(await page.locator('#stage [data-id="x"]').count())
    assert.equal(await page.evaluate(()=>scene.blocks.find(n=>n.id==='x').x),original)
    const display=page.locator('#branchTree [data-focus="display"]').locator('..').locator('button').first()
    await display.click()
    assert.ok(await page.locator('#stage [data-id="display"]').count())
    await page.click('#branches')
    await page.uncheck('#allowHierarchy')
    await page.uncheck('#allowInstances')
    assert.ok(await page.locator('#stage [data-id="display"]').count())
    await page.click('#groups')
    assert.ok(await page.locator('#instanceMode').isDisabled())
    assert.deepEqual(await page.evaluate(()=>scene.nets.map(n=>n.lanes)),input.connections.map(e=>[[e.from,e.to]]))
    await page.check('#allowInstances')
    assert.equal(await page.locator('#instanceMode').isDisabled(),false)
    assert.equal(await page.locator('#allowHierarchy').isChecked(),false)
    // AC-13: export the current folded view, then restore the complete model.
    await page.click('#exportButton')
    const [svgDownload]=await Promise.all([page.waitForEvent('download'),page.click('#vector')])
    const svgPath=join(dir,'folded.svg')
    await svgDownload.saveAs(svgPath)
    const svg=readFileSync(svgPath,'utf8')
    assert.ok(svg.includes('Display'))
    assert.ok(!svg.includes('>X</text>'))
    await page.click('#exportButton')
    const [htmlDownload]=await Promise.all([page.waitForEvent('download'),page.click('#save')])
    const reopened=join(dir,'folded.html')
    await htmlDownload.saveAs(reopened)
    await page.goto(pathToFileURL(reopened).href)
    assert.ok(await page.locator('#stage [data-id="display"]').count())
    assert.ok(await page.evaluate(()=>viewState.model.modules.some(m=>m.id==='sub')))
    // AC-08: dimensions that cannot fit must reject without changing the existing scene.
    await page.check('#allowHierarchy')
    await page.click('#branches')
    await page.locator('#branchTree [data-focus="display"]').locator('..').locator('button').first().click()
    await page.click('#branches')
    await page.click('#edit')
    await page.locator('#stage text[data-id="x"]').click()
    const before=await page.evaluate(()=>({x:scene.blocks.find(b=>b.id==='x').x,w:scene.blocks.find(b=>b.id==='x').w}))
    await page.click('#resizeBlock')
    assert.deepEqual(await page.evaluate(()=>({x:scene.blocks.find(b=>b.id==='x').x,w:scene.blocks.find(b=>b.id==='x').w})),before)
    assert.ok((await page.locator('#status').innerText()).includes('Change not applied'))
    await page.click('#edit')
    // AC-12: old fixed canvas enters workspace without inventing hierarchy.
    const old={version:1,title:'Old',canvas:{width:500,height:300},modules:[{id:'old',label:'Old',type:'compute',box:{x:50,y:60,w:120,h:60}}],connections:[]}
    const oldPath=join(dir,'old.json')
    writeFileSync(oldPath,JSON.stringify(old))
    await page.locator('#legacyFile').setInputFiles(oldPath)
    await page.waitForFunction(()=>document.querySelector('#layoutSelect').value==='free')
    assert.equal(await page.locator('#layoutSelect').inputValue(),'free')
    assert.deepEqual(await page.evaluate(()=>ir.modules[0].box),old.modules[0].box)
    assert.equal(await page.evaluate(()=>ir.hierarchy),undefined)
    const oldHtml=join(dir,'old.html')
    assert.ok((await deliver(old,oldHtml)).ok)
    await page.locator('#legacyFile').setInputFiles(oldHtml)
    await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('Drawing imported'))
    assert.deepEqual(await page.evaluate(()=>ir.modules[0].box),old.modules[0].box)
    assert.equal(await page.evaluate(()=>ir.hierarchy),undefined)
    console.log('AC-02,04,05,08,12,13 Panel browser acceptance passed')
  }finally{await browser.close();rmSync(dir,{recursive:true,force:true})}
})().catch(error=>{console.error(error);process.exitCode=1})
