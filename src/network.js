// The tour order is editorial. The neighbouring systems field records actual links separately.
const relationTable=new Map(),pairKey=(a,b)=>a<b?a+':'+b:b+':'+a;
const journeys=DB.journeys,jById=new Map(journeys.map(p=>[p.id,p])),two=x=>String(x).padStart(2,'0');
let cruise=null,stopAt=-1;
const hrefJ=(path,n=-1)=>'#voyage/'+path.id+(n>=0?'/'+(n+1):'');
const inTrip=()=>!!cruise&&tier===1;
const tripsAt=i=>journeys.filter(v=>v.stops.some(r=>r.oid===i));
for(let e of DB.edges)relationTable.set(pairKey(e.a,e.b),e);
for(let p of P){
 let paid=p.oids.filter(i=>org(i).cast.some(a=>a.slug===p.slug&&a.kind!=='?'));
 for(let i of paid)for(let j of paid)if(i!==j&&!org(i).links.includes(j))org(i).links.push(j)
}
function bond(a,b){
 const key=pairKey(a.id,b.id);if(relationTable.has(key))return relationTable.get(key);
 const shared=b.cast.filter(c=>a.cast.some(r=>c.slug===r.slug&&r.kind!=='?'&&c.kind!=='?'));
 const e=shared.length?{tag:'共同人物',note:shared.slice(0,4).map(e=>person(e.slug).zh).join('、')+(shared.length>4?' 等 '+shared.length+' 人':'')+'在两家机构均有职业记录。',refs:[]}:
 {tag:'对照阅读',note:'',refs:[],related:true};
 relationTable.set(key,e);return e;
}
for(let o of O){
 let connections=o.links.map(i=>{let b=org(i);return {o:b,e:bond(o,b)}});
 const rank=c=>c.e.related?4:c.e.tag.includes('对照')?3:c.e.tag==='共同人物'?2:c.e.refs.length?0:1;
 o.pairs=connections.sort((a,b)=>rank(a)-rank(b));
 o.hay+=fmt(connections.flatMap(x=>[x.e.tag,x.e.note]).join(' '));
 o.tours=tripsAt(o.id);
}
function linked(o){
 const entries=o.pairs.filter(x=>!x.e.related),comparisons=o.pairs.filter(x=>x.e.related);
 const rel=entries.map(({o:b,e})=>'<div class="connection"><a href="'+hrefO(b)+'"><div class="conName"><span class="acTag">'+E(e.tag)+'</span><strong>'+E(b.name)+'</strong>'+icon('right',15)+'</div><p>'+E(e.note)+'</p></a>'+
 (e.refs.length?'<div class="linkrefs">'+e.refs.map(r=>ref(r,new URL(r.url).hostname.replace(/^www\./,''))).join('')+'</div>':'')+'</div>').join('');
 const more=comparisons.length?'<details class="extraSrc suggestions"'+(!entries.length?' open':'')+'><summary>对照阅读（'+comparisons.length+'）</summary><p class="fine">同一专题中的其他机构。并列展示不代表有直接往来。</p>'+comparisons.map(({o:b})=>linkOrg(b,b.title)).join('')+'</details>':'';
 const list=o.tours.filter(t=>t!==cruise);
 const via=list.length?'<div class="moretrips">'+list.map(t=>'<a href="'+hrefJ(t)+'" style="--c:'+hub(t.hub).color+'">'+icon('trail',17)+'<span>'+E(t.name)+'</span><small>'+t.stops.length+' 站</small>'+icon('right',15)+'</a>').join('')+'</div>':'';
 return via+rel+more
}
function shortName(o){
 const shorts={53:'凯鹏华盈',92:'SSI',185:'Thinking Machines',135:'Fairchild',52:'Sun',257:'斯坦福国际银行',315:'美联储',174:'D. E. Shaw',41:'a16z',218:'ASML',219:'Philips',38:'TSMC',0:'NVIDIA',286:'Cursor',80:'伯克希尔能源',81:'中美能源',235:'塔塔咨询',239:'三星电子',323:'华盛顿互惠',254:'麦道夫证券',143:'日本兴业银行',263:'BTC-e',175:'蓝色起源',258:'Silk Road',321:'瑞士信贷',322:'LTCM',178:'有研总院',343:'NASA',347:'ESA',93:'DNNresearch'};
 if(shorts[o.id])return shorts[o.id];
 return o.name.length>14&&o.zh.length<12?o.zh:o.name
}
function makeJourney(){
 const path=cruise.stops,cnt=path.length,portrait=V>W*1.02||W<596,low=V<462;
 const m=portrait?Math.min(W*.36,145):(W-110)/(cnt+.36);
 const s=clamp(Math.min(m*1.31,V*.355),portrait?81:89,portrait?162:325);
 const start=portrait?Math.min(205,V*.273):V*(low?.4:.38),stop=V-(portrait?Math.min(V*.23,160):V*.32);
 for(let i=0;i<cnt;i++){
  const step=path[i],o=org(step.oid),h=hub(o.hub),dead=o.dead;
  let f=i/Math.max(cnt-1,1);
  let x=portrait?W*(i%2?.695:.255):W*.116+(W*.752)*f;
  let y=portrait?start+(stop-start)*f:i%2?stop: start+Math.sin(i*1.4)*V*.047;
  const w=s*(i===0?1.06:i===cnt-1?1.03:.89);
  let n=node(o,String(o.id),x-W/2,y-V/2,w,w*.75,Math.max(16,w*.211),shortName(o),dead?'#f6ae75':h.color,true);
  n.i=i;n.art=orgArt(o);n.hue=orgGlow(o);n.angle=(i%3-1)*.32;
  n.caption.innerHTML='<small>'+two(i+1)+' <i></i> '+E(step.cap)+'</small><strong>'+E(n.label)+'</strong>';
  n.el.setAttribute('aria-label','第 '+(i+1)+' 站，'+o.name+'，'+step.cap);
  if(i>0)trails.push({a:nodes[i-1],b:n,bend:(i%2?1:-1)*(portrait?.108:.16)})
 }
}
function pathMark(t){
 const {x,y,a,b}=t,u=.48,f=1-u;
 const sx=u*u*a.sx+2*u*f*x+f*f*b.sx,sy=u*u*a.sy+2*u*f*y+f*f*b.sy;
 ctx.save();ctx.translate(sx,sy);ctx.rotate(Math.atan2(b.sy-a.sy,b.sx-a.sx));
 ctx.lineWidth=1.5;ctx.strokeStyle='#dfefffda';ctx.beginPath();ctx.moveTo(-3,-4);ctx.lineTo(2,0);ctx.lineTo(-3,4);ctx.stroke();ctx.restore()
}
function openTrips(filter=''){
 closeFloating();hideHint();selected=null;
 $('detailfoot').hidden=true;
 detail.classList.add('gallery');
 detail.style.removeProperty('--tint');
 $('detailbar').innerHTML='<span class="subtle">'+icon('trail',18)+' 主题航线 <i>/</i> '+journeys.length+'</span>'+ib('close','close','关闭');
 $('body').innerHTML='<div class="tIntro"><div><div class="eyebrow">EXPLORATION ROUTES</div><h2 id="detail-title">选择一条航线</h2></div><p>从任一站进入星系，逐站追踪人物与公司的转折。</p></div>'+
 '<div id="tChoose">'+['',...uniq(journeys.map(j=>j.kind))].map(cat=>'<button data-kind="'+E(cat)+'">'+E(cat||'全部')+'</button>').join('')+'</div><div class="flights">'+journeys.map((t,i)=>{
 const h=hub(t.hub),n=t.stops.length;return '<a href="'+hrefJ(t)+'" class="flight" data-category="'+E(t.kind)+'" style="--c:'+h.color+';--img:url('+images[t.hub]+')"><small>'+two(i+1)+'　'+E(t.kind)+'</small><h3>'+E(t.name)+'</h3><p>'+E(t.desc)+'</p><div><span>'+E(shortName(org(t.stops[0].oid)))+'</span><i></i>'+n+' 站 '+icon('arrow',16)+'</div></a>'
 }).join('')+'</div>';
 function filt(c){for(let b of all('#tChoose button'))b.setAttribute('aria-pressed',String(b.dataset.kind===c));for(let a of all('.flight'))a.hidden=!!c&&a.dataset.category!==c}
 filt(filter);
 $('tChoose').onclick=e=>{const b=e.target.closest('button');if(b)filt(b.dataset.kind)};
 if(!detail.open)detail.showModal();$('body').scrollTop=0;
 qs('[data-action="close"]',detail).focus({preventScroll:true});
}
function journeyNav(){
 if(!cruise)return '';
 let j=cruise,n=j.stops.length,idx=stopAt,at=idx>=0,more=idx<n-1;
 if(!at)return '<div class="jnav"><button data-action="journeys">'+icon('left',15)+' 更多航线</button><i></i><span>'+E(j.kind)+'　/　'+n+' 站</span></div><div class="jhead">'+E(j.name)+'</div><p class="jdesc">'+E(j.desc)+'</p>';
 return '<div class="jbar glass"><a href="'+hrefJ(j)+'" title="返回航线总览">'+icon('trail',17)+'<b>'+E(j.name)+'</b></a><span>'+two(idx+1)+' / '+two(n)+'</span>'+
 (idx>0?'<a href="'+hrefJ(j,idx-1)+'" title="上一站" aria-label="上一站">'+icon('left',17)+'</a>':'')+
 (more?'<a href="'+hrefJ(j,idx+1)+'" class="jfwd">下一站'+icon('right',16)+'</a>':'<button data-action="journeys" class="jfwd">更多航线</button>')+'</div>'
}
function tripCta(){
 return '<a class="jlaunch" href="'+hrefJ(cruise,0)+'" style="--c:'+hub(cruise.hub).color+'">'+icon('trail',18)+' 从第一站出发 '+icon('arrow',18)+'</a>'
}
function journeyNote(){
 if(!cruise||stopAt<0)return '';
 let step=cruise.stops[stopAt];
 return '<div class="journeyNote"><b>'+icon('trail',15)+' '+two(stopAt+1)+'　'+E(step.cap)+'</b><p>'+E(step.note)+'</p></div>'
}
function navJ(id){
 let [slug,ns]=id.split('/'),j=jById.get(slug);
 if(!j)return;
 cruise=j;let idx=Number(ns)-1,stop=j.stops[idx];
 if(stop){stopAt=idx;focusOrg=org(stop.oid);focusHub=hub(focusOrg.hub);tier=2}
 else{tier=1;focusHub=hub(j.hub)}
}
