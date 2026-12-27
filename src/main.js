'use strict';
const $=id=>document.getElementById(id), qs=(s,r=document)=>r.querySelector(s), all=(s,r=document)=>[...r.querySelectorAll(s)], E=(s='')=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x])),
 fmt=s=>String(s??'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f\s\-.,'’·_，。/]/g,''),
 tokens=s=>s.trim().split(/\s+/).map(fmt).filter(Boolean),
 uniq=a=>[...new Set(a)],clamp=(n,a,b)=>Math.min(b,Math.max(n,a)),ell=(s,n=64)=>s.length>n?s.slice(0,n)+'…':s;
const {people:P,orgs:O,hubs:H}=DB,people=new Map(P.map(p=>[p.slug,p])),orgs=new Map(O.map(o=>[o.id,o])),hubs=new Map(H.map(h=>[h.id,h]));
const routes=['map','orgs','people','saved'],modes={map:'探索星图',era:'历史年表',orgs:'公司与机构',people:'人物档案',saved:'我的收藏'};
const hrefO=o=>'#org/'+encodeURIComponent(o.name),hrefP=p=>'#p/'+p.slug,hrefH=h=>'#hub/'+h.id;
const dataStore=(k,def)=>{try{return JSON.parse(localStorage.getItem(k)??'null')??def}catch{return def}},
 put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const bkey='atlas-book-v1',saved=new Set([].concat(dataStore(bkey,[])).filter(s=>people.has(s)||O.some(o=>'@'+o.id===s)));
let muted=dataStore('atlas-quiet',matchMedia('(prefers-reduced-motion: reduce)').matches),showLinks=dataStore('atlas-ways',true);
let section='map',tier=0,focusOrg=null,focusHub=null,selected=null,scope=[],previousFocus=null,collapsed=false;
let screenHash='',backPath=[],currentScroll=0,busy=false,refresh=0;
const stars=$('stars'),chart=$('chart'),view=$('view'),labels=$('labels'),stage=$('stage'),inspector=$('inspector'),detail=$('detail'),directory=$('directory'),hint=$('hint'),spot=$('spot');
const nav=qs('nav');
nav.innerHTML=routes.map((r,i)=>'<a href="#'+r+'" data-mode="'+r+'">'+icon(['map','list','users','star'][i],18)+'<span>'+modes[r]+'</span></a>').join('');
$('find').innerHTML=icon('lens',18)+'<span>搜索人物、公司或事件</span><kbd>/</kbd>';
$('help').innerHTML=icon('help',21);$('lupe').innerHTML=icon('lens',22);
document.body.classList.toggle('quiet',muted);
$('far').style.backgroundImage='url("'+images.sky+'")';
for (const h of H){
 h.orgs=O.filter(o=>o.hub===h.id).sort((a,b)=>{
   const r=o=>h.rank.includes(o.id)?h.rank.indexOf(o.id):1000-o.cast.length*5-o.events.length;
   return r(a)-r(b);
 });
 h.ps=uniq(h.orgs.flatMap(o=>o.cast.map(a=>a.slug)));
 h.style=['veil','abyss'].includes(h.id)?'迷雾星系':h.id==='ashes'?'遗迹星系':'产业星系';
}
const meta={
 '*':['恒星','核心人物','sol'],'+':['行星','关键成员','terra'],'^':['历史星','曾任核心','ember'],'-':['历史星','曾任职','basalt'],
 '!':['历史星','已故核心','cinder'],'%':['历史星','已故','cinder'],'?':['伴星','外部关联','ice']
};
const palette={'*':'#ffcf7a','+':'#85d2ff','^':'#f6be99','-':'#b5b6c8','!':'#c3d8ff','%':'#becce3','?':'#72e3ce'};
const hub=h=>hubs.get(h),person=s=>people.get(s),org=i=>orgs.get(+i),dirRank=[25,79,14,16,46,51,68,9,0,22,3,124,38,218,229,326,217,267,250,258,1,112,113];
const order=o=>dirRank.includes(o.id)?dirRank.indexOf(o.id):1000-o.cast.length*10-o.events.length;
const directoryO=[...O].sort((a,b)=>order(a)-order(b));
const kO=o=>fmt([o.name,o.zh,...o.other].join(' ')),kP=p=>fmt(p.zh+p.name);
for(const o of O){
 o.key=kO(o);
 o.hay=fmt([o.key,o.city,o.field,hub(o.hub).name,o.state,o.title,o.story,...o.events.flat(),o.metric,...o.cast.map(a=>kP(person(a.slug))+a.role)].join(' '));
}
for(const p of P){
 p.key=kP(p);p.home=org(p.oids[0]);
 p.hay=fmt([p.key,p.role,p.headline,p.hub,p.field,p.summary,p.education,p.focus,...p.works.flat(),...p.timeline.flat(),...p.reading.flatMap(a=>[a.title,a.type,a.desc]),...p.oids.map(i=>org(i).key+org(i).cast.find(a=>a.slug===p.slug).role)].join(' '));
}
const dates=o=>{
 const start=o.events[0]?.[0].slice(0,4);
 const last=o.events.at(-1)?.[0].slice(0,4);
 return start?'大事记 '+(start===last?start:start+'–'+last):'';
};
const hazy=h=>h==='veil'||h==='abyss';
// Unique organization marks stay the same across a trip, a sector and the archive.
const remnants=['horizon','wings','iris','ashes','wisp','ejecta'];
const remnantsById={13:1,23:3,73:2,96:3,131:1,132:4,198:5,204:4,217:0,250:2,251:0,252:5,253:1,254:4,255:3,256:0,257:1,258:0,259:1,260:2,261:4,262:5,263:0,264:3,265:3,266:4,267:1,268:2,269:2,270:5,271:3,272:1,273:1,275:5,320:2,322:4,323:0};
const nebulaTints={horizon:'#ffbe86',wings:'#8becea',iris:'#fbb693',ashes:'#ffae90',ejecta:'#ff9269',wisp:'#93c7ff'};
const homeMarks={25:'valley',79:'south',14:'street',46:'orbit',0:'europe',9:'asia',51:'pacific',16:'europe',3:'street',124:'orbit',113:'pacific',38:'asia',68:'pacific',60:'valley',76:'india',22:'europe',197:'pacific',274:'orbit',321:'south'};
function orgArt(o){
 if(o.dead)return remnants[remnantsById[o.id]??o.id%remnants.length];
 if(homeMarks[o.id])return homeMarks[o.id];
 if(hazy(o.hub))return o.hub;
 return ['orbit','europe','asia','valley','street','south','india','pacific',o.hub][(o.id*13+Math.floor(o.id/7))%9]
}
const orgGlow=o=>hazy(o.hub)?hub(o.hub).color:nebulaTints[orgArt(o)]||hub(orgArt(o)).color;
const state=o=>'<span class="state '+(o.dead?'off':o.changed?'changed':'')+'"><i></i>'+E(o.state)+(o.until?' · '+o.until:'')+'</span>';
const ref=(s,t)=>'<a class="ref" target="_blank" rel="noopener noreferrer" href="'+E(s.url)+'"><span>'+E(t||s.title)+'</span>'+icon('jump',15)+'</a>';
const asset=(n,w=32)=>'<img class="sprite" aria-hidden="true" width="'+w+'" height="'+w+'" alt="" src="'+images[n]+'">';
const avatar=(p,size=40)=>'<span class="avatar" style="--avatar:'+size+'px;--aura:'+hub(p.home.hub).color+'">'+(p.pic?'<img loading="lazy" class="id-'+p.slug+'" src="'+p.pic+'" alt="'+E(p.zh)+'">':'<span>'+E((p.zh.match(/^[\u4e00-\u9fff]/u)||[p.name.slice(0,1)])[0])+'</span>')+'</span>';
const photos=(arr,n=4)=>'<span class="faces">'+arr.map(a=>person(a.slug)).sort((a,b)=>!!b.pic-!!a.pic).slice(0,n).map(p=>avatar(p,32)).join('')+(arr.length>n?'<span class="leftover">+'+(arr.length-n)+'</span>':'')+'</span>';
const mark=(s,w=17)=>ib("save","star",saved.has(s)?'取消收藏':'加入收藏','data-id="'+s+'" aria-pressed="'+saved.has(s)+'"',w);
const motion=()=>!muted&&!document.hidden;
let toastID=0;
function notice(t){let m=$('message');m.textContent=t;m.className='on';clearTimeout(toastID);toastID=setTimeout(()=>m.className='',2100)}
function saveItem(id){
 if(saved.has(id))saved.delete(id);else saved.add(id);
 put(bkey,[...saved]);notice(saved.has(id)?'已加入我的收藏':'已取消收藏');
 all('[data-action="save"]').forEach(b=>{let val=saved.has(b.dataset.id);b.setAttribute('aria-pressed',val);b.title=val?'取消收藏':'加入收藏';b.setAttribute('aria-label',b.title)});
 if(section==='saved')fillGrid(true);
}
async function copyLink(hash){
 const loc='https://people.morganouyang.cn/'+hash;
 try{await navigator.clipboard.writeText(loc);notice('档案链接已复制')}
 catch{prompt('复制档案链接',loc)}
}
// Defer solar textures and debris fields until a visitor arrives in that system.
const tx=Object.create(null);
function texture(name){
 if(tx[name])return tx[name];
 if(!images[name])return;
 const t=tx[name]=new Image();
 t.onload=()=>{dirty=true;backgroundDirty=true};t.src=images[name];return t
}
const skies={
 '*':['sol','nova','rose'],
 '+':['gas','aqua','cloud','world','titan','ice','lilac','typhoon','dune','aurora','terra'],
 '^':['ember','brass','plume','agate','magma','tarnish','ash'],
 '-':['basalt','slate','obsidian'],
 '!':['cinder','lunar','rime','permafrost'],
 '%':['lunar','cinder','permafrost','rime'],
 '?':['ice','aqua','aurora','terra','typhoon']
};
const skins=new Map();
for(const o of O){
 const assignments=new Map(),used=new Set();
 for(const c of o.cast){
  const list=skies[c.kind],ordered=c.kind==='*';
  const index=ordered?0:hashkey(o.name+'|'+c.slug)%list.length;
  let pick=list[index];
  for(let j=0;j<list.length;j++){
   const art=list[(index+j)%list.length];
   if(!used.has(art)){pick=art;break}
  }
  used.add(pick);assignments.set(c.slug,pick)
 }
 skins.set(o.id,assignments)
}
const skin=(o,c)=>skins.get(o.id)?.get(c.slug)||meta[c.kind][2];
const starPath=(x,y,rad,ctx)=>{
 ctx.moveTo(x-rad,y);ctx.lineTo(x+rad,y);ctx.moveTo(x,y-rad);ctx.lineTo(x,y+rad)
};
function gen(seed){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
function hashkey(s){return [...s].reduce((n,c)=>Math.imul(n^c.codePointAt(0),16777619),17)>>>0}
$('cosmos').style.setProperty('--sky-a','url("'+images.valley+'")');
$('cosmos').style.setProperty('--sky-b','url("'+images.asia+'")');
