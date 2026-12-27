// Date labels belong to the published records. A range is indexed once,
// under its first year. It is never evidence of a company's life span.
const eras=new Map(), momentIndex=new Map(), timeItems=[];
for (const o of directoryO) {
 const seen=new Map();
 o.events.forEach(([label,text],i)=>{
  const first=label.match(/^([0-9]{4})(?:[.年]([01]?[0-9])(?:[.月]([0-3]?[0-9]))?)?/);
  if(!first)return;
  const y=+first[1],n=(seen.get(label)||0)+1;
  seen.set(label,n);
  const key=o.id+'/'+label+(n>1?'/'+n:'');
  const e={o,i,y,label,text,key,url:'#moment/'+encodeURIComponent(key).replaceAll('%2F','/'),
     when:(+first[2]||0)*100+(+first[3]||0),hay:fmt([o.key,o.field,o.city,hub(o.hub).name,label,text].join(' '))};
  if(!eras.has(y))eras.set(y,[]);
  eras.get(y).push(e);momentIndex.set(key,e);timeItems.push(e);
 });
}
const yearList=[...eras.keys()].sort((a,b)=>a-b),firstYear=yearList[0],lastYear=yearList.at(-1);
const decades=uniq(yearList.map(y=>Math.floor(y/10)*10));
const timePicks=[1976,1995,2000,2008,2012,2022,lastYear].filter(y=>eras.has(y));
const initialYear=eras.has(2008)?2008:lastYear;
const eraHref=(year=initialYear,sector='',q='')=>'#era/'+year+(sector||q?'/'+(sector||'_'):'')+(q?'/'+encodeURIComponent(q):'');
let moment=null,eraState=null,eraSet=[],eraTotal=0,eraRestore='',eraFrom='#map',eraOrigin='',eraTop=0,eraTake=32,eraListen=0;
const sameYear=e=>'<a class="yearLink" title="查看 '+e.y+' 年的机构事件" href="'+eraHref(e.y)+'"><time>'+E(e.label)+'</time>'+icon('time',13)+'</a>';
const byMoment=new Map(timeItems.map(e=>[e.o.id+'/'+e.i,e]));
const priorEra=()=>eraOrigin||(moment?eraHref(moment.y):eraHref());
function timeContext(){
 return '<div class="path eraCrumb">'+ib('back','back','返回历史年表')+'<a href="'+E(priorEra())+'">历史年表</a>'+icon('right',13)+'<b>'+moment.y+' 年</b></div>'
}
function goToMoment(){
 const e=moment;if(!e)return;
 const item=qs('[data-moment="'+e.i+'"]',inspector);
 if(!item)return;
 if(matchMedia('(max-width:760px) and (orientation:portrait)').matches)sheetMode('read');
 item.classList.add('matchEvent');
 const b=$('contents');
 const locate=()=>{
  if(e!==moment||!item.isConnected)return;
  b.scrollTop+=item.getBoundingClientRect().top-b.getBoundingClientRect().top-Math.min(58,b.clientHeight*.17)
 };
 locate();requestAnimationFrame(locate);
}
function eraEntry(item){
 const {o,i,label,text,url}=item,h=hub(o.hub),star=orgArt(o);
 return '<article class="epochItem" style="--tint:'+h.color+'">'+
  '<a class="jumpIn" href="'+url+'"><div class="epochIcon" style="background-image:var(--tex-'+star+')" aria-hidden="true"></div>'+
  '<div><small><span>'+h.name+'</span><i></i><time>'+E(label)+'</time></small><h3>'+E(o.name)+(o.name!==o.zh?'<em>'+E(o.zh)+'</em>':'')+'</h3></div>'+icon('arrow',18)+
  '<p>'+E(text)+'</p></a>'+
  '<div class="eraArticleFoot">'+(eventCites(o,i,label)||'<a class="citeList" href="'+url+'">查阅机构档案</a>')+
  '<a class="enterMoment" href="'+url+'">查看历程 '+icon('right',13)+'</a></div></article>'
}
function switchEra(changes={},preserveFocus=''){
 Object.assign(eraState,changes);eraTop=0;eraTake=32;
 const {period,h,q}=eraState;
 const hash=eraHref(period,h,q);eraRestore=hash;
 history.replaceState({...history.state,epoch:true},'',hash);
 if(changes.period!==undefined){
  $('epPeriod').value=String(period);
  if(directory.scrollTop>0)directory.scrollTop=0;
 }
 renderEra();
 if(preserveFocus)qs(preserveFocus,directory)?.focus({preventScroll:true})
}
function periodLabel(p){
 if(p==='all')return '全部年份';
 if(String(p).endsWith('s'))return parseInt(p)+'–'+Math.min(parseInt(p)+9,lastYear);
 return String(p)+' 年'
}
function periodHit(y,p){
 if(p==='all')return true;
 if(String(p).endsWith('s'))return Math.floor(y/10)*10===parseInt(p);
 return +p===y
}
function eraBars(){
 if(section!=='era'||!$('eraScale'))return;
 const {period:p,spectrum,sets}=eraState;
 if(!sets)return;
 const area=$('eraScale'),series=$('bars'),wide=area.clientWidth;
 if(!wide)return;
 const big=p==='all',dec=String(p).endsWith('s');
 // Use a moving window so neither the seventeenth century nor the last
 // decade is ever squeezed into a subpixel. Axis spacing stays uniform.
 const span=big?10:1,earliest=big?Math.floor(firstYear/10)*10:firstYear,
  latest=big?Math.floor(lastYear/10)*10:lastYear;
 const cols=Math.min(1+(latest-earliest)/span,Math.max(10,Math.min(54,Math.floor(wide/(wide<630?19:17)))));
 const around=big?latest:parseInt(p)+(dec?4:0),
  first=clamp(around-Math.floor((cols-1)*.51)*span,earliest,latest-(cols-1)*span);
 const frame=Array.from({length:cols},(_,j)=>first+j*span);
 const bars=frame.map(y=>big?(sets.get(y)||0):(spectrum.get(y)||0));
 const max=Math.max(...bars,1);
 const step=big?(cols>24?5:4):5;
 let lastText=-Infinity,marked=frame.map((y,j)=>!big&&!dec&&String(y)===String(p));
 let chart='';
 for(let i=0;i<cols;i++){
  let y=frame[i],k=bars[i],code=big?y+'s':String(y),isCurrent=periodHit(y,p)&&!big,
  show=marked[i]||((!i||i===cols-1||Math.floor(y/span)%step===0)&&
      i-lastText>=3&&(i===cols-1||i<=cols-4)&&(big||dec||Math.abs(around-y)>=3));
  if(show)lastText=i;
  const pct=Math.round((k?5:0)+Math.sqrt(k/max)*84);
  let phr=periodLabel(code)+' · '+k+' 条';
  chart+='<button type="button" class="yearBar'+(isCurrent?' chosen':'')+'" data-period="'+code+'" style="--amount:'+pct+'%" aria-label="'+phr+'"'+(k?'':' disabled')+
   (marked[i]?' aria-current="date"':'')+'><i></i>'+(show?'<span>'+y+'</span>':'')+
   (marked[i]?'<b>'+k+'</b>':'')+'</button>'
 }
 series.innerHTML=chart;
 $('scaleText').textContent=big?'每十年收录事件数':'每年收录事件数';
 $('axisEnd').textContent=first+' — '+Math.min(lastYear,frame.at(-1)+span-1);
 const over=(el)=>{
  $('scaleText').textContent=el?el.getAttribute('aria-label'):big?'每十年收录事件数':'每年收录事件数';
 };
 const move=e=>{const hit=e.target.closest('button');if(hit)over(hit)};
 series.onpointerover=series.onfocusin=move;
 series.onpointerleave=series.onfocusout=()=>over(null);
}
function moreEra(reset=true){
 const grid=$('eraItems');if(!grid)return;
 if(reset)grid.replaceChildren();
 const before=grid.children.length;
 grid.insertAdjacentHTML('beforeend',eraSet.slice(before,eraTake).map(eraEntry).join(''));
 $('eraMore').hidden=eraTake>=eraSet.length;
 $('emptyYears').hidden=!!eraSet.length;
 if(!eraSet.length){
  const words=tokens(eraState.q);
  const elsewhere=eraState.h&&timeItems.filter(e=>periodHit(e.y,eraState.period)&&words.every(w=>e.hay.includes(w)))||[];
  const n=elsewhere.length?'其他星系有 '+elsewhere.length+' 条匹配记录':eraTotal?('其他年份有 '+eraTotal+' 条匹配记录'):'换个关键词或星系试试';
  $('emptyYears').innerHTML='<span>本页没有匹配记录，'+n+'。</span><button data-epoch="'+(elsewhere.length?'scope':eraTotal?'all':'reset')+'">'+(elsewhere.length?'查看全部星系':eraTotal?'查看全部年份':'清空筛选')+'</button>'
 }
}
function renderEra(){
 const st=eraState,{period:p,h,q}=st,words=tokens(q),big=p==='all',dec=String(p).endsWith('s'),x=parseInt(p);
 const corpus=timeItems.filter(e=>(!h||e.o.hub===h)&&words.every(w=>e.hay.includes(w)));
 eraTotal=corpus.length;
 st.spectrum=new Map();st.sets=new Map();
 for(let e of corpus){
  let d=Math.floor(e.y/10)*10;
  st.spectrum.set(e.y,1+(st.spectrum.get(e.y)||0));st.sets.set(d,1+(st.sets.get(d)||0));
 }
 const hits=corpus.filter(e=>periodHit(e.y,p));
 const feature={2008:[217,197,213,3,77,46,25,27],1995:[42,201,51,82],2000:[266,265,79,162],2012:[212,93,0,60],1976:[46,202,193],2022:[14,253,113]};
 const prio=e=>{
  const r=feature[e.y]?.indexOf(e.o.id)??-1;
  return r>=0?r-30:order(e.o)
 };
 const used=new Map();
 for(let e of hits){let k=e.o.id+'-'+e.y; e.pos=used.get(k)||0;used.set(k,e.pos+1)}

 const byDate=(a,b)=>st.sort==='new'?b.y-a.y||b.when-a.when:st.sort==='old'?a.y-b.y||a.when-b.when:big?b.y-a.y:dec?a.y-b.y:0;
 eraSet=hits.sort((a,b)=>byDate(a,b)||(st.sort==='default'?a.pos-b.pos:0)||prio(a)-prio(b)||a.i-b.i);
 const nc=new Set(eraSet.map(e=>e.o.id)).size;
 const label=periodLabel(p);
 document.title=label+' · 历史年表 · 人物经纬';
 $('timeHeading').innerHTML=(big?'<span class="alltime">'+firstYear+'<em> — </em>'+lastYear+'</span>':dec?'<span class="alltime">'+label+'</span>':p+'<small>年</small>');
 $('whenCount').innerHTML='<b>'+nc+'</b> 家机构<i></i><b>'+hits.length+'</b> 条事件';
 $('eraOut').disabled=!hits.length;
 $('timeDesc').textContent=label+' · '+(h?hub(h).name:'全部星系')+' · '+hits.length+' 条';
 const periods=dec?decades:yearList;
 st.prev=big?null:periods.filter(y=>y<x&&(dec?st.sets:st.spectrum).has(y)).at(-1);
 st.next=big?null:periods.find(y=>y>x&&(dec?st.sets:st.spectrum).has(y));
 for (let k of ['prev','next']){
  let b=$('epoch-'+k);
  b.disabled=!st[k];
  if(st[k])b.dataset.period=st[k]+(dec?'s':'');
  else delete b.dataset.period;
 }
 $('scaleMode').textContent=big?'按年查看':'查看各年代';
 $('scaleMode').dataset.period=big?String([...st.spectrum.keys()].sort((a,b)=>a-b).at(-1)||lastYear):'all';
 all('.yearPreset',directory).forEach(b=>b.setAttribute('aria-pressed',String(p)===b.dataset.period));
 eraBars();moreEra();
}
function epochExport(){
 if(!eraSet.length)return;
 const cells=[['时间','公司与机构','中文名','星系','领域','大事记','对应来源','对应网址','星图定位']];
 for(const e of eraSet){
  const refs=(e.o.evidence?.[e.i]||[]).map(i=>e.o.refs[i]);
  cells.push([e.label,e.o.name,e.o.zh,hub(e.o.hub).name,e.o.field,e.text,refs.map(r=>r.title).join('\n'),refs.map(r=>r.url).join('\n'),'https://people.morganouyang.cn/'+e.url])
 }
 csvFile(cells,'人物经纬_历史年表_'+eraState.period+'_'+eraSet.length+'.csv')
}
function timeHints(keys,query){
 if(!keys.length||keys.join('').length<2||/^[0-9]{4}(年)?$/.test(query.trim()))return '';
 const rows=timeItems.filter(e=>keys.every(k=>e.hay.includes(k))&&keys.some(k=>!e.o.key.includes(k)&&fmt(e.label+e.text).includes(k)));
 if(!rows.length)return '';
 return '<div class="topline"><b>历史事件</b><a href="'+E(eraHref('all','',query.trim()))+'">查看年表 '+icon('arrow',13)+'</a></div>'+
 rows.sort((a,b)=>b.y-a.y||b.when-a.when||order(a.o)-order(b.o)).slice(0,3).map(e=>'<a class="findrow" href="'+e.url+'">'+asset(orgArt(e.o),48)+'<span><b>'+E(e.label)+'　'+E(e.o.name)+'</b><small>'+E(e.text)+'</small></span>'+icon('arrow',16)+'</a>').join('')
}
function eraLibrary(id){
 let [p,h,...parts]=id.split('/');
 if(!yearList.includes(+p)&&!decades.some(y=>p===y+'s')&&p!=='all')p=String(initialYear);
 if(!hubs.has(h))h='';
 const q=parts.join('/').slice(0,120);
 const fresh=eraRestore!==location.hash;
 if(fresh){eraTake=32;eraTop=0}
 const sort=fresh?'default':eraState?.sort||'default';
 eraRestore=location.hash;eraState={q,h,period:p,sort};
 directory.hidden=false;$('atlas').hidden=true;document.body.classList.add('library');directory.classList.add('years');
 directory.innerHTML='<div id="chronology">'+
  '<div class="epochTop"><a href="'+E(eraFrom.startsWith('#era/')?'#map':eraFrom)+'">'+icon('back',17)+' 返回星图</a><h1>'+icon('time',18)+' 历史年表</h1><span class="epochRight">'+ib('era-share','share','复制年表链接')+'<button id="eraOut" aria-label="导出年表 CSV" data-epoch="export">'+icon('export',15)+'<span>导出 CSV</span></button></span></div>'+
  '<section id="spectrum" class="glass" aria-label="大事记的年份分布"><div class="whenPane">'+
  '<div class="whenMark">PEOPLE ATLAS　/　TIMELINE</div><h2 id="timeHeading"></h2><div id="whenCount" aria-live="polite"></div></div>'+
  '<div id="eraScale"><div><span id="scaleText"></span><b id="axisEnd"></b></div><div id="bars" role="group" aria-label="选择年份，柱高按事件数的平方根缩放"></div></div></section>'+
  '<div id="timeWheel"><div class="orbitStepper"><button id="epoch-prev" aria-label="前一个有记录的年份或年代">'+icon('left',15)+'</button>'+
   '<select id="epPeriod" aria-label="年份及年代"><option value="all">全部年份</option><optgroup label="按年">'+[...yearList].reverse().map(y=>'<option value="'+y+'">'+y+' 年</option>').join('')+
  '</optgroup><optgroup label="按年代">'+[...decades].reverse().map(y=>'<option value="'+y+'s">'+periodLabel(y+'s')+'</option>').join('')+'</optgroup></select><button id="epoch-next" aria-label="下一个有记录的年份或年代">'+icon('right',15)+'</button></div>'+
  '<div class="timePresets">'+timePicks.map(y=>'<button class="yearPreset" data-period="'+y+'">'+y+'</button>').join('')+'</div><button id="scaleMode"></button></div>'+
  '<div class="eraTools"><label>'+icon('lens',17)+'<input id="epQuery" type="search" aria-label="按机构和事件搜索" placeholder="搜索机构、产品或事件" maxlength="120" value="'+E(q)+'"></label>'+
  '<select id="epRegion" aria-label="所在星系">'+opts(H.map(h=>[h.id,h.name]),h,'全部星系')+'</select>'+
  '<select id="epSort" aria-label="事件排序">'+opts([['old','从早到晚'],['new','从晚到早']],sort,'默认顺序')+'</select>'+
  '<span id="timeDesc"></span><button data-epoch="reset">重置筛选</button></div>'+
  '<div class="calendarNote">跨年事件和约略年代按起始年归档，财年沿用披露口径。柱高按收录条数的平方根缩放。</div>'+
  '<div id="eraItems"></div><div id="emptyYears" hidden></div><button id="eraMore" class="btn" data-epoch="more">加载更多 '+icon('down',15)+'</button></div>';
 const root=$('chronology');
 for (let name of new Set(O.map(orgArt)))root.style.setProperty('--tex-'+name,'url("'+images[name]+'")');
 $('spectrum').style.setProperty('--ep-art','url("'+images.pacific+'")');
 $('epPeriod').value=p;
 $('epQuery').oninput=e=>{if(!e.isComposing)switchEra({q:e.target.value})};
 $('epQuery').oncompositionend=e=>switchEra({q:e.target.value});
 $('epRegion').onchange=e=>switchEra({h:e.target.value});
 $('epPeriod').onchange=e=>switchEra({period:e.target.value});
 $('epSort').onchange=e=>switchEra({sort:e.target.value});
 root.onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.period){
   const f=b.classList.contains('yearBar');
   switchEra({period:b.dataset.period},f?'#bars [aria-current="date"]':'');return
  }
  switch(b.dataset.epoch){
   case 'reset':$('epQuery').value='';$('epRegion').value='';$('epSort').value='';return switchEra({q:'',h:'',sort:'default'});
   case 'all':return switchEra({period:'all'});
   case 'scope':$('epRegion').value='';return switchEra({h:''});
   case 'more':eraTake+=32;return moreEra(false);
   case 'export':return epochExport()
  }
 };
 renderEra();directory.scrollTop=eraTop;
}
window.addEventListener('resize',()=>{
 if(section!=='era')return;
 cancelAnimationFrame(eraListen);eraListen=requestAnimationFrame(eraBars)
});
