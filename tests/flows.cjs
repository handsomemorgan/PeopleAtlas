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
if(!mobile){await one('[data-node=valley]').hover();await eq('#hint',/硅谷/);await shot('hover')}
await click('[data-node=valley]');await eq('#chud',/硅谷/);await click('[data-node="25"]');await eq('#orghead',/Google/);
await click('[data-section=past]');assert(await p.evaluate(()=>$('contents').scrollTop>30));
await click('[data-section=cast]');await click('[data-section=references]');await eq('#contents',/参考来源/);await click('[data-section=intro]');
await click('[data-node="sundar-pichai"]');await eq('#body',/皮查伊/);await click('#detailbar [data-action=save]');
await click('#detailfoot [data-action=next]');await eq('#body',/杰夫·迪恩/);await click('#detailbar [data-action=close]');await eq('#orghead',/Google/);
await click('[data-action=unfold]');await click('[data-action=unfold]');await click('[data-action=collapse]');await click('[data-action=restore]');
await click('.platehead [data-action=save]');await click('[data-mode=saved]');await eq('#total',/2 项收藏/);await p.reload();await eq('#total',/2 项收藏/);
await click('[data-mode=people]');await fill('#query','CUDA');await eq('#grid',/黄仁勋/);await click('#grid [href="#p/jensen-huang"]');await eq('#body',/Blackwell/);await click('#detailbar [data-action=close]');assert.equal(await one('#query').inputValue(),'CUDA');
await click('[data-mode=orgs]');await click('[data-gal=ashes]');await eq('#total',/余烬遗迹/);await fill('#query','Quibi');await eq('#grid',/Quibi/);await click('#grid a');await eq('#orghead',/Quibi/);await eq('#contents',/Roku/);
await click('#find');await fill('#needle','桑达尔');await click('#results [href="#p/sundar-pichai"]');await eq('#body',/Sundar/);await click('#detailbar [data-action=close]');
await click('#find');await fill('#needle','英伟达');await p.keyboard.press('Enter');await eq('#orghead',/NVIDIA/);
await click('[data-action=back]');await eq('#chud',/硅谷/);await click('.hubActions [data-action=scan]');await fill('#here','OpenAI');await click('#match [href="#org/OpenAI"]');await eq('#orghead',/OpenAI/);
await click('[data-action=return-hub]');await click('[data-action=open-directory]');await eq('#total',/硅谷/);await click('[data-action=clear]');await eq('#total',new RegExp(String(await p.evaluate(()=>DB.orgs.length))));
let dl=p.waitForEvent('download');await click('[data-action=csv]');let file=await dl;let contents=fs.readFileSync(await file.path(),'utf8');assert.ok(contents.includes('Silicon Valley Bank'));assert.ok(contents.includes('GPU'));assert(!contents.includes('undefined'));
await click('#help');await eq('#body',/星图指南/);await click('#detailbar [data-action=close]');await click('[data-mode=map]');await eq('#chud',/全域星图/);
await click('[data-node="veil"]');await click('[data-node="250"]');await eq('#orghead',/Theranos/);await eq('#contents',/Walgreens/);
await go('p/jensen-huang');await eq('#body',/黄仁勋/);
await go('org/PayPal');await eq('#orghead',/PayPal/);
assert.deepEqual(errs,[]);console.log(mobile?'mobile':'desktop','PASS full route, hover, search, 2 bookmarks, CSV, old links');
}catch(e){console.error(p.url(),e);await shot('err').catch(console.error);process.exitCode=1}
await context.close()
}
await browser.close()
}
main().catch(e=>{console.log(e);process.exit(1)})
