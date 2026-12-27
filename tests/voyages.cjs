const assert=require('node:assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('node:fs');
async function main(){
const browser=await chromium.launch({channel:'chrome',headless:true});
const app=process.env.URL||pathToFileURL(path.resolve(process.env.HTML||'dist/index.html')).href;
for(let mobile of [false,true]){
let context=await browser.newContext({locale:'zh-CN',viewport:{width:mobile?390:1440,height:mobile?844:900},hasTouch:mobile,isMobile:mobile,reducedMotion:'reduce',acceptDownloads:true});
let p=await context.newPage(),errs=[];
p.on('pageerror',e=>{console.error(e);errs.push(e.message)});p.on('requestfailed',r=>{if(!r.url().startsWith('data:'))console.log('Request failed',r.url().slice(-70),r.failure().errorText)});
p.setDefaultTimeout(process.env.URL?30000:6500);
let one=s=>p.locator(s).first(), click=async s=>{let a=one(s);if(mobile)await a.tap();else await a.click();await p.waitForTimeout(60)},text=s=>one(s).innerText(),fill=async(s,v)=>{await one(s).fill(v);await p.waitForTimeout(60)},eq=async (s,r)=>{let t=await text(s);assert.match(t,r)},go=async s=>{await p.goto(app+'#'+s);await p.waitForTimeout(180)};
let shot=n=>p.screenshot({path:'tests/'+(mobile?'mobile-':'desktop-')+n+'.jpg',quality:95});
try{
await go('map');await p.waitForFunction(()=>document.querySelectorAll('.node-hub').length===11);

await click('.lanes');await eq('#body',/选择一条航线/);assert.equal(await p.locator('.flight').count(),await p.evaluate(()=>DB.journeys.length));
await click('[data-kind="案件档案"]');assert.equal(await p.locator('.flight:visible').count(),await p.evaluate(()=>DB.journeys.filter(j=>j.kind==='案件档案').length));
await click('.flight[href="#voyage/closure"]');await eq('#chud',/五次关停/);await click('[data-action=journeys]');await click('.flight[href="#voyage/light"]');await eq('#chud',/一束光/);
if(!mobile){await one('[data-node="218"]').hover();await eq('#hint',/光源/)}
await click('[data-node="218"]');await eq('#orghead',/ASML/);await eq('.journeyNote',/精确配合/);await eq('.jbar',/02 \/ 06/);await click('.jbar .jfwd');await eq('#orghead',/Zeiss/);
await click('.jbar [aria-label="上一站"]');await eq('#orghead',/ASML/);
await click('.itabs button[data-section=cast]');await click('.member');await eq('#body',/ASML/);await click('#detailbar [data-action=close]');await eq('.jbar',/02 \/ 06/);
await click('[data-action=collapse]');await click('[data-action=restore]');await click('.jbar a');await eq('.jhead',/一束光/);await click('.jlaunch');await eq('#orghead',/Philips/);
if(!mobile){await p.keyboard.press('Shift+ArrowRight');await eq('#orghead',/ASML/);await p.keyboard.press('Shift+ArrowLeft');await eq('#orghead',/Philips/)}
await click('.jbar .jfwd');await click('[data-section=net]');await eq('#section-net',/合资创立/);await click('.connection a');await eq('#orghead',/Philips/);await click('[data-section=net]');await click('.moretrips a');await eq('#chud',/一束光/);
await click('.jlaunch');await p.goBack();await eq('#chud',/一束光/);
await click('[data-action=journeys]');await p.keyboard.press('Escape');assert(!await p.locator('dialog.gallery').isVisible());
await click('[data-mode=map]');await eq('#chud',/全域星图/);assert.deepEqual(errs,[]);console.log(mobile?'mobile':'desktop','PASS journeys, links, stops, next/previous, profiles, back and keyboard');
}catch(e){console.error(p.url(),e);await shot('err').catch(console.error);process.exitCode=1}
await context.close()
}
await browser.close()
}
main().catch(e=>{console.log(e);process.exit(1)})
