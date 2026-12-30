const {chromium}=require('playwright')
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url'),fs=require('node:fs')
const assert=require('node:assert/strict')
async function checkCover(page,width){
 const art=page.locator('#sculpture'),motion=page.locator('#motion')
 const forms=await page.locator("#forms").boundingBox()
 const title=await page.locator('#subtitle').boundingBox(),box=await art.boundingBox()
 assert.ok(box.width>width*.33 && box.height>300,'paper sculpture too small')
 assert.ok(box.y>=title.y+title.height && box.x>=forms.x+forms.width-1,'cover composition')
 const style=await page.evaluate(()=>{
  const css=s=>getComputedStyle(document.querySelector(s))
  return [css('html').backgroundColor,css('#subtitle strong:first-of-type').color,css('.stage[aria-pressed=true]').color,
   parseFloat(css('#subtitle strong:first-of-type').fontSize),parseFloat(css('#subtitle strong:first-of-type').fontWeight)]
 })
 assert.deepEqual(style.slice(0,3),['rgb(247, 246, 241)','rgb(25, 25, 22)','rgb(222, 48, 14)'])
 assert.ok(style[3]>=width*.055&&style[4]>=600,'brand type too small or light')
 assert.equal(await motion.getAttribute('aria-label'),width===1440?'暂停动画':'播放动画')
 if(width===1440){await motion.click();await page.click('#reset')}
 await page.mouse.move(1,1)
 // Read the composited screenshot, including WebGL canvases without preserveDrawingBuffer.
 const frame=async()=>page.evaluate(async png=>{
  const img=new Image();img.src='data:image/png;base64,'+png;await img.decode()
  const ctx=document.createElement('canvas').getContext('2d')
  ctx.drawImage(img,0,0,80,80)
  const pixels=ctx.getImageData(0,0,80,80).data
  let count=0,dark=0,hash=0
  for(let i=0;i<pixels.length;i+=4){
   const r=pixels[i],g=pixels[i+1],b=pixels[i+2]
   if(r>90&&r>g*1.8&&r>b*1.8){count++;if(r<195)dark++}
   hash=(hash*31+r-g)|0
  }
  return {count,dark,hash}
 },(await art.screenshot()).toString('base64'))
 const still=await frame()
 assert.ok(still.count>650 && still.dark>30,'missing red paper or layer shading '+JSON.stringify(still))
 if(width!==1440)return
 assert.deepEqual(await frame(),still,'paused sculpture changed')
 const x=box.x+box.width/2,y=box.y+box.height/2
 await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+95,y+25,{steps:5});await page.mouse.up()
 assert.equal(await page.innerText('#hint'),'重置视角')
 assert.notEqual((await frame()).hash,still.hash,'drag did not rotate sculpture')
 await page.click('#reset')
 await page.mouse.move(1,1)
 await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
 assert.equal((await frame()).hash,still.hash,'view reset')
 await motion.click()
 assert.equal(await motion.getAttribute('aria-label'),'暂停动画')
 await page.waitForTimeout(350)
 assert.notEqual((await frame()).hash,still.hash,'animation did not resume')
 await motion.click()
 await page.click('#expand')
 for(const name of ['定位　Situate','理解　Understand','落地　Ground','行动　Act','精进　Refine']){
  assert.equal(await page.textContent('#formName'),name)
  await page.click('#afterArt')
 }
 assert.equal(await page.textContent('#formName'),'定位　Situate')
 await page.keyboard.press('Escape')
 assert.ok(await page.locator('#expand:focus').count())
}
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']})
try{
const registered=Object.keys(JSON.parse(fs.readFileSync('skills.json','utf8')).skills).sort()
const version=fs.readFileSync('VERSION','utf8').trim()
assert.ok(fs.readFileSync('outputs/SUGAR.html').equals(fs.readFileSync('SUGAR-site/index.html')))
fs.mkdirSync('outputs/site',{recursive:true})
for(const [width,height] of [[1440,900],[390,844],[1024,800],[340,780]]){
 const page=await browser.newPage({viewport:{width,height},offline:true,reducedMotion:width===1440?'no-preference':'reduce'})
 const errors=[]
 page.setDefaultTimeout(5000)
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL(resolve('SUGAR-site/index.html')).href)
 await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished)))
 await page.screenshot({path:'outputs/site/home-'+width+'.png'})
 assert.deepEqual(errors,[])
 assert.ok((await page.locator('.edition').innerText()).includes(version))
 assert.equal(await page.locator('#stages .stage').count(),6)
 assert.deepEqual(await page.locator('#forms .stageText > span').allTextContents(),
  ['Situate','Understand','Ground','Act','Refine'])
 assert.equal((await page.locator('#forms .stageText > span').allTextContents()).map(n=>n[0]).join(''),'SUGAR')

 assert.doesNotMatch(await page.locator('#flowNodes').innerText(), /[SUGAR] ·/)
 assert.equal(await page.locator('#flowNodes button').count(),5)
 assert.equal(await page.locator('#directory h3 i').count(),0)


 assert.equal(await page.locator('.chapter').count(),17)
 const broken=await page.evaluate(()=>[...document.querySelectorAll('a[href^="#"],[data-go]')].map(a=>a.dataset.go||decodeURIComponent(a.hash.slice(1))).filter(id=>!document.getElementById(id)))
 assert.deepEqual(broken,[])
 assert.deepEqual(await page.evaluate(()=>ids.map(k=>'sugar-'+k).sort()),registered)
 assert.deepEqual(await page.evaluate(()=>[...new Set(groups.flatMap(g=>g[2].split(' ').map(k=>'sugar-'+k)))].sort()),registered)
 await checkCover(page,width)
 await page.click('#stages button:first-child')
 await page.click('#intents [data-skill=in-your-own-words]')
 assert.equal(await page.innerText('#pickName'),'$sugar-in-your-own-words')
 assert.match(await page.inputValue('#brief'),/复述我的目标和要解决的问题/)
 await page.click('#intents [data-skill=research]')
 assert.equal(await page.innerText('#pickName'),'$sugar-research')
 assert.match(await page.inputValue('#brief'),/原始出处/)
 await page.click('#work #stages button:last-child')
 assert.equal(await page.innerText('#pickName'),'$sugar-architecture-ic')
 await page.fill('#brief','测试保留草稿')
 await page.click('#intents button:last-child')
 await page.click('#intents button:first-child')
 assert.equal(await page.inputValue('#brief'),'测试保留草稿')
 await page.locator('#forms button').nth(2).click()
 assert.equal(await page.inputValue('#brief'),'测试保留草稿')
 assert.equal(await page.innerText('#pickName'),'$sugar-architecture-ic')

 if(width===1440){await page.reload();await page.locator('#work').evaluate(e=>e.scrollIntoView());await page.click('#stages button:last-child');await page.waitForTimeout(1000);await page.screenshot({path:'outputs/site/finder.png'})}
 await page.click('#inspect')
 assert.equal(await page.locator('#directory button').count(),registered.length)
 assert.deepEqual(await page.locator('#directory button').evaluateAll(bs=>bs.map(b=>'sugar-'+b.dataset.key).sort()),registered)
 const close=()=>page.click('#closeSkill')
 await page.locator('#deps button').filter({hasText:'sugar-assets'}).click()
 assert.equal(await page.innerText('#archId'),'$sugar-assets')
 await close()
 await page.click('#journeys button:last-child')
 await page.click('#nextStep')
 assert.match(await page.innerText('#stepSkill'),/domain-modeling/)
 await page.click('#journeys button:first-child')
 if(width===1440)await page.screenshot({path:'outputs/site/atlas.png',fullPage:true})
 await page.click('#directory [data-key=in-your-own-words]')
 assert.equal(await page.innerText('#archId'),'$sugar-in-your-own-words')
 assert.equal(await page.locator('#deps button').count(),0)
 await close()
 await page.click('#directory [data-key=research]')
 assert.equal(await page.innerText('#archId'),'$sugar-research')
 assert.match(await page.innerText('#deps'),/sugar-assets/)
 assert.match(await page.innerText('#archPrompt'),/^\$sugar-research /)
 await close()
 await page.locator('#directory button').filter({hasText:'绘制硬件架构图'}).click()
 await page.locator('#deps button').filter({hasText:'sugar-grill-with-docs'}).click()
 assert.equal(await page.locator('#deps button').count(),2)
 await close()
 await page.locator('#directory button').filter({hasText:'只在对话中追问'}).click()
 assert.equal(await page.innerText('#archId'),'$sugar-grill-me')
 assert.equal(await page.locator('#deps button').count(),1)
 await close()
 await page.locator('#directory button').filter({hasText:'复盘与改进方法'}).click()
 await page.locator('#links button').filter({hasText:'创建与改进技能'}).click()
 assert.equal(await page.innerText('#archId'),'$sugar-create-skill')
 assert.match(await page.innerText('#archPrompt'),/^\$sugar-create-skill /)
 await close()
 for(const id of ['architecture','book','home']){
   await page.click('[data-tab='+id+']')
   assert.ok(await page.locator('#'+id).isVisible())
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow '+width)
 }
 assert.equal(await page.locator('[data-tab]').count(),3)
 assert.equal(await page.locator('#schedule').count(),0)
 await page.evaluate(()=>location.hash='schedule')
 await page.locator('#c09').waitFor({state:'visible'})
 assert.equal(await page.locator('#c04 table:first-of-type tbody tr').count(),registered.length)
 await page.evaluate(()=>location.hash='c05')
 await page.locator('#c05 a[href="#spec-lifecycle"]').click()
 await page.waitForFunction(()=>location.hash==='#spec-lifecycle')
 assert.ok(await page.locator('#spec-lifecycle').isVisible())
 assert.match(await page.locator('#spec-lifecycle').innerText(), /sync --write/)
 await page.locator('#spec-lifecycle a[href="#project-settings"]').click()
 await page.waitForFunction(()=>location.hash==='#project-settings')
 assert.match(await page.locator('#project-settings').innerText(), /"enabled": true/)
 await page.keyboard.press('Control+k')
 await page.click('#shelves button:last-child')
 assert.equal(await page.locator('.chapter:visible').count(),1)
 await page.fill('#query','no-match-70617')
 assert.ok(await page.locator('#none').isVisible())
 for(const term of ['sugar-audit','sugar-codebase','spec_lifecycle.py']){
  await page.fill('#query',term)
  assert.ok(await page.locator('#chapters mark').count())
 }
 await page.fill('#query','sugar-architecture-ic')
 assert.ok(await page.locator('#chapters mark').count())
 assert.deepEqual(errors,[])
 console.log('site pass',width)
 await page.close()
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
