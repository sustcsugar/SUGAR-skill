const {chromium}=require('playwright')
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url'),fs=require('node:fs')
const assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']})
try{
const version=fs.readFileSync('VERSION','utf8').trim()
assert.ok(fs.readFileSync('outputs/SUGAR.html').equals(fs.readFileSync('SUGAR-site/index.html')))
fs.mkdirSync('outputs/site',{recursive:true})
for(const [width,height] of [[1440,900],[390,844],[1024,800],[340,780]]){
 const page=await browser.newPage({viewport:{width,height},offline:true,reducedMotion:width===1440?'no-preference':'reduce'})
 const errors=[]
 page.setDefaultTimeout(5000)
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL(resolve('SUGAR-site/index.html')).href)
 await page.waitForTimeout(600)
 await page.screenshot({path:'outputs/site/home-'+width+'.png'})
 assert.deepEqual(errors,[])
 assert.ok((await page.locator('.edition').innerText()).includes(version))
 assert.equal(await page.locator('.stage').count(),5)
 assert.equal(await page.locator('.chapter').count(),17)
 const broken=await page.evaluate(()=>[...document.querySelectorAll('a[href^="#"],[data-go]')].map(a=>a.dataset.go||decodeURIComponent(a.hash.slice(1))).filter(id=>!document.getElementById(id)))
 assert.deepEqual(broken,[])
 if(width===1440){
  await page.click('#motion');await page.click('#expand');await page.click('#afterArt');await page.click('#leave')
 }
 await page.click('#enter')
 for(const id of ['schedule','architecture','book','home']){
   await page.click('[data-tab='+id+']')
   assert.ok(await page.locator('#'+id).isVisible())
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow '+width)
 }
 assert.equal(await page.locator('.chapterReports details').count(),4)
 assert.equal(await page.locator('#architecture table tbody tr').count(),16)
 await page.keyboard.press('Control+k')
 await page.fill('#query','no-match-70617')
 assert.ok(await page.locator('#none').isVisible())
 await page.fill('#query','sugar-architecture-ic')
 assert.ok(await page.locator('#chapters mark').count())
 assert.deepEqual(errors,[])
 console.log('site pass',width)
 await page.close()
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
