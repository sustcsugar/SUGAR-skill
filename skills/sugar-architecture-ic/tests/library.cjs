const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const assert=require('node:assert/strict')
const root=resolve(process.argv[2]||'../../outputs/hardware')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true})
 try{
  const page=await browser.newPage({viewport:{width:1380,height:920}})
  const errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  page.setDefaultTimeout(5000)
  const open=file=>page.goto(pathToFileURL(resolve(root,file)).href)
  await open('library/index.html')
  for(const mode of ['night','mono','paper']){
    await page.selectOption('select',mode)
    assert.equal(await page.locator('article svg').count(),Object.keys((await import('../engine/model/library.mjs')).library).length)
    assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('svg text')].filter(t=>t.getBBox().width>Number(t.dataset.limit)).map(t=>t.textContent)),[])
  }
  await page.screenshot({path:resolve(root,'library-preview.png')})
  await page.click('[data-angle="270"]')
  await page.click('[data-flip="vertical"]')
  await page.screenshot({path:resolve(root,'variants.png')})
  await page.click('[data-angle="0"]')
  await page.click('[data-flip="none"]')
  await page.fill('input','XOR Gate')
  assert.equal(await page.locator('article').count(),1)
  const [file]=await Promise.all([page.waitForEvent('download'),page.click('footer button:last-child')])
  assert.equal(file.suggestedFilename(),'xor.svg')
  await page.fill('input','')
  await page.fill('input','异或门')
  assert.equal(await page.locator('article svg [data-symbol="xor"]').count(),1)
  await page.fill('input','自定义端口')
  assert.ok(await page.locator('article').count()>0)
  await page.fill('input','')
  await page.getByText('Clock',{exact:true}).click()
  assert.equal(await page.locator('article').count(),9)
  await page.getByText('All',{exact:true}).click()
  await page.addStyleTag({content:'header,section,nav,footer,small,b{display:none}main{grid-template-columns:repeat(6,1fr);padding:4px;gap:4px}article{padding:0}'})
  await page.screenshot({path:resolve(root,'symbol-sheet.png'),fullPage:true})
  for(const name of ['clock','datapath','storage']){
    await open(name+'.html')
    await page.waitForSelector('#stage [data-symbol]')
    await page.click('#edit')
    await page.locator('#stage [data-symbol]').first().click()
    await page.keyboard.press('ArrowDown')
    assert.equal(await page.isDisabled('#undo'),false)
    await page.selectOption('#theme','night')
    await page.click('#exportButton')
    const [save]=await Promise.all([page.waitForEvent('download'),page.click('#save')])
    await save.saveAs(resolve(root,name+'-edited.html'))
    await open(name+'-edited.html')
    assert.equal(await page.inputValue('#theme'),'night')
    assert.equal(await page.locator('#stage [data-symbol]').count(),{clock:5,datapath:4,storage:10}[name])
  }
  // Compare only the ten symbol cells. Page headings and physical units differ by profile.
  const images=[]
  for(const file of ['storage.svg','storage-paper.svg']){
    await open(file)
    assert.equal(await page.locator('[data-symbol]').count(),10)
    await page.evaluate(async()=>{
      const svg=document.documentElement
      svg.setAttribute('width',590)
      svg.setAttribute('height',630)
      await document.fonts.ready
    })
    images.push(await page.screenshot({clip:{x:0,y:68,width:590,height:562}}))
  }
  assert.ok(images[0].equals(images[1]),'V1 and V2 component pixels differ')
  assert.deepEqual(errors,[])
  console.log('Component browser checks passed')
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
