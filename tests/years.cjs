const {e,app,openBrowser}=require('./engines.cjs'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const browser=await openBrowser();
 try{
 for (let w of (process.env.WIDTHS||'320 375 390 415 850 1440').split(' ').map(Number)){
 const errors=[],mobile=w<660;
 const context=await browser.newContext({viewport:{width:w,height:w===320?568:w<660?844:900},isMobile:mobile&&e!=='firefox',hasTouch:mobile,locale:'zh-CN',reducedMotion:'reduce',acceptDownloads:true});
 const p=await context.newPage();p.setDefaultTimeout(process.env.URL?35000:6400);
 const snap=async n=>{if(process.env.SHOTS)await p.screenshot({path:'tests/'+process.env.SHOTS+e+w+n+'.jpg',quality:93})};
 const one=s=>p.locator(s).first(),click=async s=>{let a=one(s);if(mobile)await a.tap();else await a.click();await p.waitForTimeout(72)};
 const has=async(s,v)=>assert.match(await one(s).innerText(),v);
 p.on('pageerror',ex=>errors.push(ex.message));
 await p.goto(app+'#map');await one('.enterEra').waitFor();await p.waitForTimeout(360);
 try{
 const cover=await p.evaluate(()=>[...document.querySelectorAll('#chud .lanes, .node-hub')].filter(b=>{
   let {x,y,width,height}=b.getBoundingClientRect();return !b.contains(document.elementFromPoint(x+width/2,y+height/2))
 }).map(el=>el.outerHTML.slice(0,79)));
 await snap('map');assert.deepEqual(cover,[]);
 const overlap=await p.evaluate(()=>{let a=document.querySelector('.enterEra').getBoundingClientRect(),b=document.querySelector('#zoom').getBoundingClientRect();return a.right>b.left&&a.bottom>b.top});
 assert(!overlap,'overlapping map controls');
 await click('.enterEra');await has('#timeHeading',/2008/);await snap('year');
 const all = await p.evaluate(()=>({nodes:timeItems.length,valid:O.reduce((s,o)=>s+o.events.length,0),keys:momentIndex.size,overflow:directory.scrollWidth-directory.clientWidth}));
 assert.equal(all.nodes,all.valid);assert.equal(all.keys,all.valid);assert(all.overflow<3,'overflow at '+w);
 await click('.jumpIn');await has('#orghead',/Lehman/);await p.waitForTimeout(400);await snap('event');
 await has('.matchEvent',/破产/);
 const m=await p.evaluate(()=>{const s=qs('.matchEvent p').getBoundingClientRect(),t=$('contents').getBoundingClientRect();return [s.top-t.top,t.bottom-s.bottom]});
 assert(m[0]>-1&&m[1]>-1,'Selected date out of view at '+w+' '+m);
 await click('.eraCrumb [data-action="back"]');await one('#epPeriod').waitFor();await has('#timeHeading',/2008/);
 await click('#epoch-next');await has('#timeHeading',/2009/);
 await click('.yearBar[data-period="2008"]');await has('#timeHeading',/2008/);
 await click('#scaleMode');await one('.yearBar[data-period="2000s"]').waitFor();
 await click('.yearBar[data-period="2000s"]');await has('#timeHeading',/2000/);
 await one('#epPeriod').selectOption('2008');
 await one('#epRegion').selectOption('street');
 await one('#epQuery').fill('Bear Stearns');
 await has('#emptyYears',/其他星系/);await click('[data-epoch=scope]');
 await has('#eraItems',/Bear Stearns/);
 await one('#epRegion').selectOption('ashes');
 await one('#epQuery').fill('Bear Stearns');
 await has('#eraItems',/Bear Stearns/);
 await one('#epSort').selectOption('old');
 const first=await one('.jumpIn').getAttribute('href');
 await click('.jumpIn');await has('#orghead',/Bear Stearns/);await click('.eraCrumb [data-action="back"]');
 await one('#epQuery').waitFor();assert.equal(await one('#epQuery').inputValue(),'Bear Stearns');
 assert.equal(await one('#epRegion').inputValue(),'ashes');assert.equal(await one('#epSort').inputValue(),'old');
 assert.equal(first,await one('.jumpIn').getAttribute('href'));
 let file=p.waitForEvent('download');await click('#eraOut');
 let csv=fs.readFileSync(await (await file).path(),'utf8');assert(csv.includes('Bear Stearns')&&csv.includes('https://')&&csv.includes('#moment/197/'));
 await one('#epQuery').fill('unmatched text llzyt');await has('#emptyYears',/匹配记录/);
 await click('.eraTools [data-epoch="reset"]');
 await one('#epPeriod').selectOption('1636');await has('#eraItems',/Harvard/);
 await click('#find');await one('#needle').fill('1995');await p.keyboard.press('Enter');await has('#timeHeading',/1995/);
 await click('#find');await one('#needle').fill('Jensen Huang');await click('#results [href="#p/jensen-huang"]');await click('#detailbar [data-action="close"]');await has('#timeHeading',/1995/);
 await click('a[data-mode=map]');await one('.enterEra').waitFor();
 await click('#find');await one('#needle').fill('2008 雷曼 破产');await p.keyboard.press('Enter');await one('.matchEvent').waitFor();await has('.matchEvent',/破产/);
 await p.goto(app+'#org/Google');await one('#orghead').waitFor();await click('[data-section="past"]');await click('.yearLink[href="#era/2008"]');await has('#timeHeading',/2008/);
 await click('.epochTop a');await has('#orghead',/Google/);await click('.platehead button[data-action="return-hub"]');await has('#chud',/硅谷/);
 await click('[data-mode=people]');await one('#query').fill('Hinton');await has('#grid',/辛顿/);
 assert.deepEqual(errors,[]);console.log(e,w,'PASS',all.nodes,'chronology, chronology filters, deep link, CSV, profile + map');
 }catch(err){console.error(e,w,p.url().slice(-130),errors,err);await p.screenshot({path:'tests/errYr'+e+w+'.jpg'});process.exitCode=1;break}
 finally{await context.close()}
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
