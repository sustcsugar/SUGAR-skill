// Optional integration test. Supply Playwright through NODE_PATH or npm.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {resolve,join}=require('node:path')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const out=resolve(process.argv[2]||'../../outputs/hardware')
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true})
  try{
    const page=await browser.newPage({viewport:{width:1440,height:900}})
    const errors=[]
    page.on('pageerror',err=>{console.error(err);errors.push(err)})
    page.setDefaultTimeout(4000)
    const open=async file=>{
      await page.goto(pathToFileURL(join(out,file)).href)
      await page.waitForSelector('#stage svg')
      assert.equal(await page.locator('#status.bad').count(),0)
    }
    for(const name of ['dma','soc','gpu']){
      await open(name+'.html')
      for(const theme of ['mono','night','paper']){
        await page.selectOption('#theme',theme)
        assert.equal(await page.locator('#status.bad').count(),0)
      }
    }
    await page.screenshot({path:join(out,'gpu-preview.png')})
    await page.selectOption('#theme','night')
    await page.click('#edit')
    const target=page.locator('[data-id="l2[0]"]')
    const box=await target.boundingBox()
    await page.mouse.move(box.x+10,box.y+10)
    await page.mouse.down()
    await page.mouse.move(box.x+16,box.y+13,{steps:3})
    await page.mouse.up()
    assert.ok((await target.boundingBox()).x>box.x)
    await page.fill('#name','L2 <A> & B')
    await page.click('#apply')
    for(const [id,ext] of [['save','html'],['vector','svg'],['json','json'],['raster','png']]){
      await page.click('#exportButton')
      const [download]=await Promise.all([page.waitForEvent('download'),page.click('#'+id)])
      const dest=join(out,'edited.'+ext)
      await download.saveAs(dest)
      const data=fs.readFileSync(dest)
      assert.ok(data.length>100)
      if(ext==='png')assert.equal(data.readUInt32BE(16),2*JSON.parse(fs.readFileSync(join(out,"gpu.scene.json"))).width)
      if(ext==='svg')assert.ok(data.toString().includes('L2 &lt;A&gt; &amp; B'))
    }
    assert.ok(JSON.parse(fs.readFileSync(join(out,'edited.json'))).edits['l2[0]'].dx>0)
    await open('edited.html')
    assert.equal(await page.inputValue('#theme'),'night')
    assert.match(await target.textContent(),/L2 <A> & B/)
    await page.click('#edit')
    await target.click()
    await page.keyboard.press('ArrowRight')
    assert.equal(await page.isDisabled('#undo'),false)
    await page.click('#undo')
    assert.deepEqual(errors,[])
    console.log('Browser checks passed')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
