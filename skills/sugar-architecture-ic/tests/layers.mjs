import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH})
try{
  const page=await browser.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  for(const f of process.argv.slice(2)){
    await page.goto(pathToFileURL(resolve(f)).href)
    assert.deepEqual(errors,[])
    const menu=page.locator('header details')
    await menu.locator('summary').click()
    assert.equal(await menu.locator('input').count(),8)
    const selector=key=>'[data-layer="'+key+'"]'
    const toggle=key=>menu.locator('[data-toggle="'+key+'"]')
    for(const key of ['module','net','clock','wire','description','heading','note','guide']){
      const nodes=page.locator(selector(key))
      const count=await nodes.count()
      if(['module','wire','net'].includes(key)||key==='clock'&&f.includes('stack'))assert.ok(count,key)
      await toggle(key).uncheck()
      assert.equal(await page.locator(selector(key)+'[display=none]').count(),count)
      await toggle(key).check()
      assert.equal(await page.locator(selector(key)+'[display=none]').count(),0)
    }
    if(await page.locator('#theme').count()){
      await toggle('wire').uncheck()
      await menu.locator('summary').click()
      await page.selectOption('#theme','night')
      assert.ok(await page.locator('[data-layer=wire][display=none]').count())
      for(const id of ['vector','save']){
        await page.click('#exportButton')
        const [d]=await Promise.all([page.waitForEvent('download'),page.click('#'+id)])
        const file=await d.path()
        if(id==='save'){
          await d.saveAs(file+'.html')
          await page.goto(pathToFileURL(file+'.html').href)
          assert.equal(await page.locator('[data-toggle=wire]').isChecked(),false)
        }else assert.match((await import('node:fs')).readFileSync(file,'utf8'),/data-layer="wire"[^>]*display="none"/)
      }
    }
    console.log(f,'pass')
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
