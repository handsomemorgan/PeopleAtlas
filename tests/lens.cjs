const {chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const url=process.env.URL||pathToFileURL(path.resolve(process.env.HTML||'dist/index.html')).href;
 for(let w of [320,390,1440]){
  let mobile=w<760,h=w===320?650:w===390?844:900;
  let page=await browser.newPage({viewport:{width:w,height:h},hasTouch:mobile,isMobile:mobile,locale:'zh-CN',reducedMotion:'reduce'});
  let errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(url+'#org/Google');await page.waitForSelector('.filtersky');
  let nodes=page.locator('.node-p'),count=await nodes.count();
  const to=(s)=>page.locator(s).first(),click=async s=>{let el=to(s);mobile?await el.tap():await el.click();await page.waitForTimeout(65)};
  const eq=async q=>{assert.equal(await nodes.count(),q)};
  for(let id of ['0','1','2','3','']){
   const sel='.filtersky [data-id="'+id+'"]';
   let num=Number(await to(sel+' small').textContent());
   await click(sel);await eq(num);
   assert.equal(await to(sel).getAttribute('aria-pressed'),'true');
  }
  await click('.filtersky [data-id="0"]');await click('[data-node=sundar-pichai]');await click('#detailbar [data-action=close]');await eq(2);await page.keyboard.press('Escape');await eq(count);
  if(mobile){
   const pull=to('.pull'),sheet=to('#inspector');
   const drag=async pixels=>{
    let r=await pull.boundingBox();let x=r.x+r.width/2,y=r.y+r.height/2;
    await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x,y+pixels,{steps:10});await page.mouse.up();await page.waitForTimeout(160)
   }
   await drag(74);assert.equal(await sheet.getAttribute('data-sheet'),'brief');
   await page.screenshot({path:'tests/brief'+w+'.jpg',quality:93});
   await click('.itabs [data-section=cast]');assert.equal(await sheet.getAttribute('data-sheet'),'normal');
   await drag(-95);assert.equal(await sheet.getAttribute('data-sheet'),'read');
   await page.screenshot({path:'tests/sheet'+w+'.jpg',quality:93});
   await click('.pull');assert.equal(await sheet.getAttribute('data-sheet'),'brief');
   await click('.pull');assert.equal(await sheet.getAttribute('data-sheet'),'normal');
   await click('[data-action=unfold]');await click('[data-action=collapse]');await click('[data-action=restore]');
   assert.equal(await to('[data-action=unfold]').getAttribute('aria-label'),'展开机构档案');
  }
  assert.deepEqual(errors,[]);console.log(w,'PASS lens',count,mobile?'sheet, restore':'');await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
