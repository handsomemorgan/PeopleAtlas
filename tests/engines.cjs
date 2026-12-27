// Run the same journeys with a local test browser for each rendering engine.
const e=process.env.ENGINE||'chromium';
const fs=require('fs'),path=require('path');
const pw=require('playwright');
async function openBrowser(){
 const key=e==='chromium'?{channel:'chrome'}:{};
 return await pw[e].launch({headless:true,...key})
}
const app=process.env.URL||require('url').pathToFileURL(path.resolve(process.env.HTML||'dist/index.html')).href;
module.exports={e,app,openBrowser};
