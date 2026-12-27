const both=(name,zh)=>name+(zh&&zh!==name?' · '+zh:'');
const block=(title,contents,code='')=>contents?'<section class="block" '+(code?'id="section-'+code+'"':'')+'><h3>'+E(title)+'</h3>'+contents+'</section>':'';
function eventCites(o,index,year){
 const entries=o?.evidence?.[index];
 if(!entries?.length)return '';
 return '<span class="eventCites">'+entries.map(i=>{
  let r=o.refs[i],host=new URL(r.url).hostname.replace(/^www\./,''),label=String(i+1).padStart(2,'0');
  return '<a href="'+E(r.url)+'" aria-label="'+E(year+' 年资料 '+label+'，'+r.title+'，在新标签页中打开')+'" title="'+E(r.title)+'" target="_blank" rel="noopener noreferrer"><i>'+label+'</i><span>'+E(host)+'</span>'+icon('jump',12)+'</a>'
 }).join('')+'</span>'
}
function timeline(events,highlight='',o=null){
 return '<ol class="timeline">'+events.map(([year,event],i)=>'<li data-moment="'+i+'"'+(highlight&&year.includes(highlight)?' class="hot"':'')+'><div class="eventLine">'+(o&&byMoment.has(o.id+'/'+i)?sameYear(byMoment.get(o.id+'/'+i)):'<time>'+E(year)+'</time>')+eventCites(o,i,year)+'</div><p>'+E(event)+'</p></li>').join('')+'</ol>';
}
function sources(ss){
 const list=[...new Map(ss.map(s=>[s.url,s])).values()];
 return '<div class="sources">'+list.map((s,i)=>{
  let host;try{host=new URL(s.url).hostname.replace(/^www\./,'')}catch{return ''}
  return '<a class="origin" href="'+E(s.url)+'" target="_blank" rel="noopener noreferrer"><small>'+String(i+1).padStart(2,'0')+'</small><div><b>'+E(host)+'</b><span>'+E(s.title)+'</span></div>'+icon('jump',16)+'</a>'
 }).join('')+'</div>'
}
const micro=(p,t='')=>'<a class="miniBio" href="'+hrefP(p)+'">'+avatar(p,37)+'<span>'+E(p.zh)+'<small>'+E(t||p.name)+'</small></span></a>';
const castLink=(a,locator=true)=>{
 const p=person(a.slug);
 return '<div class="cast"><a class="member" href="'+hrefP(p)+'">'+avatar(p,43)+'<div><div class="row"><b>'+E(p.zh)+'</b><em style="color:'+palette[a.kind]+'">'+meta[a.kind][1]+'</em></div><p>'+E(a.role)+'</p></div></a>'+(locator?ib('locate','target','在星图中定位 '+E(p.zh),'data-id="'+p.slug+'"',16):icon('right',16))+'</div>'
};
const linkOrg=(o,txt)=>'<a class="orgline" href="'+hrefO(o)+'"><span class="org-beacon">'+asset(orgArt(o),58)+'</span><span><b>'+E(both(o.name,o.zh))+'</b><small>'+E(txt||o.title)+'</small></span>'+icon('right',15)+'</a>';
const describe=(o)=>'<div class="facts"><div>'+icon('pin',15)+E(o.city)+'</div><div>'+icon('orbit',15)+E(o.field)+'</div><div>'+icon('time',15)+dates(o)+'</div></div>';
function renderOrg(){
 const o=focusOrg,h=hub(o.hub),night=o.dead||o.hub==='ashes';
 inspector.style.setProperty('--tint',h.color);
 inspector.removeAttribute('data-sheet');inspector.classList.toggle('many',o.cast.length>15);
 inspector.style.removeProperty('--pull');
 const start=o.events[0]?.[0]||'',date=o.until||start;
 const title=night?'历史星系':h.name+'星系';
 const tabs=[['intro','概览'],['past','大事记'],['cast','人物 '+o.cast.length],['net','关联'],['references','来源']];
 inspector.innerHTML='<button class="pull" aria-label="拖动或点按调整档案高度" title="拖动调整档案高度"><i></i></button><div class="platehead"><div class="capline"><button data-action="return-hub">'+icon('map',18)+E(h.name)+'</button><i></i>'+state(o)+'</div><div class="row">'+mark('@'+o.id)+ib('share','share','复制机构链接')+ib('unfold','expand','展开机构档案')+ib('collapse','close','收起机构档案')+'</div></div>'+
 '<div id="orghead"><h1>'+E(o.name)+'</h1>'+(o.name!==o.zh?'<div class="orgzh">'+E(o.zh)+'</div>':'')+describe(o)+'</div>'+
 '<div class="itabs">'+tabs.map(([id,l])=>'<button data-section="'+id+'">'+l+'</button>').join('')+'</div>'+
 '<div id="contents"><div class="intro" id="section-intro">'+journeyNote()+'<h2>'+E(o.title)+'</h2><p>'+E(o.story)+'</p>'+
 (o.metric?'<button class="metric" data-section="references">'+icon('time',17)+'<span>'+E(o.metric)+'</span>'+icon('right',15)+'</button>':'')+
 '<button class="castjump" data-section="cast">'+photos(o.cast,5)+'<span>'+o.cast.length+' 位相关人物 '+icon('right',15)+'</span></button></div>'+
 block('关键历程',timeline(o.events,date,o),'past')+block('人物与分工',o.cast.map(a=>castLink(a)).join(''),'cast')+
 block('关联机构与航线',linked(o),'net')+
 block('参考来源',sources(o.refs)+'<p class="fine">时间线按可查事件编排。标题与因果分析为编辑归纳，数字按原文披露时间和口径列出。'+(['veil','abyss'].includes(o.hub)?'司法进度以原始公告日期为准，指控、庭审、判决和赦免分开记录。':'')+'</p>','references')+'</div>';
 if(!qs('.reveal',view))view.insertAdjacentHTML('beforeend','<button class="btn glass reveal" data-action="restore" hidden></button>');
 qs('.reveal',view).innerHTML=icon('book',16)+' 展开档案';
 qs('.reveal',view).hidden=true;
 setupSheet();
 const sc=$('contents'),sections=tabs.map(([id])=>$('section-'+id));
 sc.onscroll=()=>{
  let b=sc.getBoundingClientRect(),index=0;
  sections.forEach((x,i)=>{if(x&&x.getBoundingClientRect().top<=b.top+35)index=i});
  if(sc.scrollTop>30&&sc.scrollTop+sc.clientHeight>=sc.scrollHeight-6)index=tabs.length-1;
  all('.itabs button',inspector).forEach((x,i)=>x.classList.toggle('active',i===index));
 };
 sc.onscroll();
}
// A mobile observer can trade reading space for sky without losing the current company.
function sheetMode(mode){
 if(!mode)inspector.removeAttribute('data-sheet');
 else inspector.dataset.sheet=mode;
 inspector.style.removeProperty('--pull');
 inspector.classList.remove('pulling');
 if(inspector.classList.contains('expanded'))togglePanel();
}
function setupSheet(){
 const grip=qs('.pull',inspector);
 let start=null,suppress=false,pending=0;
 const reset=()=>{start=null;cancelAnimationFrame(pending);inspector.style.removeProperty('--pull');inspector.classList.remove('pulling')};
 grip.addEventListener('pointerdown',e=>{
  if(e.button!==0||start)return;
  const total=$('atlas').clientHeight;
  start={y:e.clientY,h:inspector.clientHeight,id:e.pointerId,total,moved:false};
  suppress=false;
  grip.setPointerCapture(e.pointerId);
 });
 grip.addEventListener('pointermove',e=>{
  if(!start||e.pointerId!==start.id)return;
  const dy=start.y-e.clientY;
  if(!start.moved&&Math.abs(dy)<6)return;
  start.moved=true;
  // Feedback follows the fingertip. Commit the new view only once at the end of the gesture.
  const distance=clamp(-dy,start.h-start.total+4,start.h-66);
  cancelAnimationFrame(pending);
  pending=requestAnimationFrame(()=>{
   if(!start)return;
   inspector.classList.add('pulling');
   inspector.style.setProperty('--pull',distance+'px')
  });
 });
 grip.addEventListener('pointercancel',reset);
 grip.addEventListener('lostpointercapture',()=>{if(start)reset()});
 grip.addEventListener('pointerup',e=>{
  if(!start||e.pointerId!==start.id)return;
  const {h,y,moved,total}=start;reset();if(!moved)return;
  suppress=true;
  const up=y-e.clientY,v=(h+up)/total;
  if(up>12&&v>.80&&!inspector.classList.contains('expanded')){togglePanel();return}
  if(up<-12&&v<.16){showPanel(false);return}
  const next=up>0?(v>.52?'read':'normal'):(v<.44?'brief':'normal');
  sheetMode(next);
 });
 grip.addEventListener('click',e=>{
  if(suppress&&e.detail){suppress=false;return}
  let mode=inspector.dataset.sheet;
  sheetMode(inspector.classList.contains('expanded')?'normal':mode==='brief'?'normal':mode==='read'?'brief':'read');
 });
 grip.addEventListener('keydown',e=>{
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){
   e.preventDefault();e.stopPropagation();
   sheetMode(e.key==='ArrowUp'?'read':'brief');
  }
 });
}
function readSection(id){
 if(!inspector.classList.contains('expanded')&&matchMedia('(max-width:760px) and (orientation:portrait)').matches){
  if(inspector.dataset.sheet==='brief')sheetMode('normal');
  else if(inspector.clientHeight<220)sheetMode('read');
 }
 const sc=$('contents'),el=$('section-'+id);if(!sc||!el)return;
 sc.scrollTo({top:id==='intro'?0:el.getBoundingClientRect().top-sc.getBoundingClientRect().top+sc.scrollTop-4,behavior:motion()?'smooth':'instant'});
}
function showPanel(on=true){
 collapsed=!on;$('atlas').classList.toggle('collapsed',collapsed);inspector.hidden=collapsed;qs('.reveal',view).hidden=!collapsed;
 if(!on){
  inspector.classList.remove('expanded');sheetMode('');
  const exp=qs('[data-action="unfold"]',inspector);
  exp.title='展开机构档案';exp.setAttribute('aria-label',exp.title);exp.innerHTML=icon('expand')
 }
 updateSky(true,false);
}
function togglePanel(){
 inspector.classList.toggle('expanded');
 let is=inspector.classList.contains('expanded');
 const b=qs('[data-action="unfold"]',inspector);
 b.title=is?'返回星图':'展开机构档案';b.setAttribute('aria-label',b.title);b.innerHTML=icon(is?'shrink':'expand');
 updateSky(true,false);
}
function publications(p){
 return p.reading.map(r=>'<div class="paper"><small>'+E(r.type)+'</small>'+ref(r,r.title)+'<p>'+E(r.desc)+'</p>'+
 (r.together.length?'<div class="partners">'+r.together.map(s=>micro(person(s))).join('')+'</div>':'')+'</div>').join('');
}
function profile(p){
 closeFloating();hideHint();selected=p;
 const local=focusOrg?.cast.find(a=>a.slug===p.slug),a=local||p.home.cast.find(c=>c.slug===p.slug);
 const pos=scope.indexOf(p),related=uniq(p.oids.flatMap(k=>org(k).cast.map(c=>c.slug))).filter(s=>s!==p.slug).slice(0,6);
 const contact=p.credit,cf=local?focusOrg:p.home;
 const tint=hub(cf.hub).color;
 detail.style.setProperty('--tint',tint);
 const art=skin(cf,a);
 const pts=[['career','履历',p.timeline.length],['work','项目',p.works.length],['read','阅读',p.reading.length],['footprint','足迹',p.oids.length],['proof','来源',p.direct||p.sources.length]].filter(t=>t[2]);
 const subnav='<div class="pfNav">'+pts.map(([code,name,num])=>'<button data-jump="'+code+'">'+name+'<small>'+num+'</small></button>').join('')+'</div>';
 const extras=p.direct?p.sources.slice(p.direct):[],proof=sources(p.sources.slice(0,p.direct||p.sources.length))+(extras.length?'<details class="extraSrc"><summary>机构背景资料（'+extras.length+'）</summary>'+sources(extras)+'</details>':'');
 const castRole=p.oids.map(i=>{const o=org(i),m=o.cast.find(c=>c.slug===p.slug);return linkOrg(o,meta[m.kind][1]+' · '+m.role)}).join('');
 const seen=new Set();
 let traces=[];
 if(!p.full&&!p.timeline.length){
   for(let i of p.oids){
    let o=org(i),last=p.name.split(' ').pop(),cn=p.zh.split('·').pop();
    let rows=o.events.filter(([y,d])=>d.includes(p.zh)||d.includes(cn)||d.includes(p.name)||(last.length>3&&d.includes(last)));
    if(!rows.length&&p.oids.length===1)rows=o.events;
    for(let row of rows){if(!seen.has(row[1]))traces.push([row[0],(p.oids.length===1?'':o.name+' · ')+row[1]]);seen.add(row[1])}
   }
   traces.sort((a,b)=>a[0].localeCompare(b[0]));
 }
 $('detailbar').innerHTML='<span class="subtle">'+icon('orbit',16)+'<span class="cfName">'+E(cf.name)+'</span><i>/</i><span style="color:'+palette[a.kind]+'">'+meta[a.kind][0]+'</span></span><div class="row">'+mark(p.slug)+ib('share','share','复制人物链接')+ib('close','close','关闭')+'</div>';
 const title=p.zh;
 $('body').innerHTML='<div class="pfTop" style="--galaxy:url('+images[orgArt(cf)]+')"><div class="portrait">'+(p.pic?avatar(p,96):'<div class="pfStar">'+asset(art,125)+'</div>')+'<div><h2 id="detail-title">'+E(title)+'</h2>'+(p.name!==title?'<p>'+E(p.name)+'</p>':'')+'<small>'+E(p.hub)+'　·　'+E(p.field)+(p.deceased?'　·　已故':'')+'</small></div></div><div class="miniStar">'+asset(art,110)+'</div></div>'+
 '<p class="job">'+E(p.orgZh)+' · '+E(p.headline||(p.full?p.role:meta[p.home.cast.find(c=>c.slug===p.slug).kind][1]))+'</p>'+
 '<p class="lede">'+E(p.summary)+'</p>'+
 (local&&cf!==p.home&&local.role!==p.summary?'<div class="context-note"><b>'+E(focusOrg.name)+' · '+meta[a.kind][1]+'</b>'+E(local.role)+'</div>':'')+
 subnav+(p.education?block('教育经历','<p>'+E(p.education)+'</p>'):'')+(p.focus?block('职业路径','<p>'+E(p.focus)+'</p>'):'')+
 (p.timeline.length?block('履历时间线',timeline(p.timeline),'career'):traces.length?block('相关机构事件','<p class="fine">按涉及的机构列出背景，时间不代表个人任期。</p>'+timeline(traces)):'')+
 block('代表工作',p.works.map(([n,d])=>'<div class="work"><b>'+E(n)+'</b><p>'+E(d)+'</p></div>').join(''),'work')+
 block('论文、著作与延伸阅读',publications(p),'read')+block('机构足迹',castRole,'footprint')+
 block('同一机构的其他人物',related.length?'<div class="partners">'+related.map(s=>micro(person(s))).join('')+'</div>':'')+
 block('参考来源',proof+(!p.full&&!p.enriched?'<p class="fine">这份人物小传以公开的机构记录为依据。角色按所列事件标注。</p>':''),'proof')+
 (contact?'<div class="fine credits">肖像按版面缩放或裁切　<a target="_blank" rel="noopener noreferrer" href="'+E(contact.url)+'">'+E(contact.by||'原发布页')+' ↗</a> '+(contact.licenseUrl?'<a target="_blank" rel="noopener noreferrer" href="'+E(contact.licenseUrl)+'">'+E(contact.license)+'</a>':E(contact.license))+'</div>':'');
 $('detailfoot').innerHTML=ib('prev','left','上一位',' '+(pos<=0?'disabled':''))+'<span>'+(pos+1)+' / '+scope.length+'</span>'+ib('next','right','下一位',pos<0||pos>=scope.length-1?'disabled':'')+'<button class="btn" data-action="homeOrg">'+icon('orbit',17)+' '+E(p.home.name)+'</button>';
 $('detailfoot').hidden=false;
 if(!detail.open)detail.showModal();$('body').scrollTop=0;
 qs('[data-action="close"]',detail).focus({preventScroll:true});
}
function helpAtlas(){
 closeFloating();hideHint();selected=null;detail.style.removeProperty('--tint');$('detailfoot').hidden=true;
 $('detailbar').innerHTML='<span class="subtle">'+icon('map',18)+' PEOPLE ATLAS</span>'+ib('close','close','关闭');
 $('body').innerHTML='<h2 id="detail-title">星图指南</h2><p class="lede">从一个星系进入公司，点选星体读人物，或者按 / 搜索作品、机构和经历。</p>'+
 block('怎样移动','<p>拖动平移，用滚轮或双指缩放。按 0 复位，方向键移动，Esc 返回。手机上轻点星体打开档案，拖动档案顶部的横条可以改变高度。右下角可暂停星光或隐藏航线。</p>')+
 block('星图的读法','<div class="keygrid">'+[['sol','恒星','创始、决策或研究核心，可有多颗。'],['terra','行星','对产品、组织或研究作出关键贡献的人物。'],['ember','历史星','离任核心带暖色余光，曾任成员呈暗岩色，已故人物带冷色光环。'],['ice','伴星','投资、合作、调查等外部关联，未必在该机构任职。']].map(([id,t,txt])=>'<div>'+asset(id,60)+'<span><b>'+t+'</b>'+txt+'</span></div>').join('')+'</div><p class="fine">在有多种星体的机构中，点底部图例可以单独看一类人物。再次点击、按 Esc 或点「全部」恢复全图。星体只说明该人物与这家机构的关系。曾任重要职务的人仍可能保留董事、投资人或顾问身份。颜色、大小和距离不代表财富、估值或股权。星系之间的虚线用于导航。机构页的「关联」会标明合作、收购、人员流动和对照阅读。</p>')+
 block('历史年表','<p>在总图点「历史年表」，按年、年代或星系查看同时发生的事件。点机构历程中的日期，也能看到同年其他公司的记录。年份间可用左右箭头切换。点击事件回到公司时，发光的标记指向原文。每条记录后面的编号可以打开对应资料。</p>')+
 block('主题航线','<p>总图左上角有 '+journeys.length+' 条精选航线。点按星系逐站查看，或使用上方「下一站」。电脑上按 Shift 和左右箭头可切换站点。航线按故事顺序编排。进入地区星系后，悬停在机构上可高亮本星系内有资料记录的关联。具体分工、共同任职和业务往来见机构的「关联」页。</p>')+
 block('产业、迷雾和遗迹','<p>每家机构按产业或案例归入一个星系，可用实际城市名搜索。迷雾星系收录公开案件，人物可能是调查者、证人或接管者。遗迹收录退出独立运营、被接管或大规模收缩的案例。暗星核代表停运、清算或查封等情况，吸积盘、双极喷流和彩色气壳用来区分遗迹。并入其他公司的业务与仍在运营的品牌保留亮核。品牌及资产去向以机构年表为准。</p>')+
 block('资料范围与口径','<p>本版整理于 2026 年 12 月 27 日，包含 '+O.length+' 份机构档案、'+P.length+' 位具名人物和 '+O.reduce((z,o)=>z+o.events.length,0).toLocaleString('en-US')+' 条机构事件。时间范围从首条入选事件开始，职务与指标以各期资料的日期为准。相邻机构可能存在共同人物、交易关系，或仅供业务比较。不同品牌及其历史前身可单独列出。</p><p>引用优先使用机构公告、论文、司法及监管材料，并参考可靠报道。人物资料的详略随公开记录而异。大事记日期旁的数字对应来源序号，点击可直接打开原文。少数原文可能需要订阅、登录或在特定地区访问。个人收藏只存储在这台设备的浏览器内。</p>')+
 block('设计参考',ref({url:'https://trustmrr.com/',title:'TrustMRR · 经营指标与数据来源'})+ref({url:'https://www.loot-drop.io/',title:'Loot Drop · 创业失败案例与复盘'}));
 if(!detail.open)detail.showModal();$('body').scrollTop=0;
}
function nextProfile(d){
 if(!selected)return;
 let n=scope[scope.indexOf(selected)+d];if(n)travel(hrefP(n),null,true)
}
// Directory and saved items keep independent filter states.
const blank=()=>({q:'',hub:'',field:'',company:'',city:'',kind:'',sort:'',take:24,top:0,shelf:'both'}), filters={orgs:blank(),people:blank(),saved:blank()};
let filtered=[],currentFilter=null;
function saveFilter(){if(currentFilter)currentFilter.top=directory.scrollTop}
function hubFilter(href){
 let name=href?hub(href).name:'全部星系',a=href?hub(href).orgs:O;
 const ps=href?hub(href).ps:P;
 return '<button data-gal="'+href+'" class="'+(filters[section].hub===href?'active':'')+'">'+
  (href?asset(href,43):'<span class="allgal">'+icon('map',22)+'</span>')+'<span>'+E(name)+'</span><small>'+(section==='people'?ps.length:a.length)+'</small></button>'
}
function opts(list,val,placeholder){
 return '<option value="">'+placeholder+'</option>'+list.map(([k,l])=>'<option value="'+E(k)+'"'+(String(k)===val?' selected':'')+'>'+E(l)+'</option>').join('')
}
function select(id,list,placeholder){return '<select data-filter="'+id+'" aria-label="'+placeholder+'">'+opts(list,currentFilter[id],placeholder)+'</select>'}
function library(){
 directory.hidden=false;$('atlas').hidden=true;document.body.classList.add('library');currentFilter=filters[section];
 const f=currentFilter,personMode=section==='people',both=section==='saved',gloss={orgs:'ORGANIZATIONS',people:'PEOPLE',saved:'BOOKMARKS'};
 const fields=uniq((both?[...O,...P]:personMode?P:O).map(k=>k.field)).sort((a,b)=>a.localeCompare(b,'zh-CN'));
 let area=[['open','在营与延续'],['prior','收购与改组'],['gone','停业与接管'],['cases','迷雾案件'],['ashes','遗迹复盘']];
 if(personMode)area=[['full','有履历时间线'],['edu','有教育经历'],['read','有著作与延伸阅读'],['multi','跨机构经历'],['past','曾任职'],['late','已故人物']];
 const locations=uniq(personMode?P.map(p=>p.hub):O.map(o=>o.city)).sort((a,b)=>a.localeCompare(b,'zh-CN'));
 directory.innerHTML='<aside class="side"><div class="side-title">星系导航</div><div class="side-items">'+hubFilter('')+H.map(h=>hubFilter(h.id)).join('')+'</div><button class="skyjump" data-action="toSky">'+icon('map',18)+' 进入星图 '+icon('jump',14)+'</button></aside>'+
 '<div class="shelf"><div class="shelf-heading"><div><div class="eyebrow">'+gloss[section]+'</div><h1>'+modes[section]+'</h1></div><div class="searchBox">'+icon('lens',18)+'<input id="query" value="'+E(f.q)+'" type="search" placeholder="在当前目录中搜索" aria-label="在当前目录中搜索"></div></div>'+
 '<div class="filterbar">'+(both?select('shelf',[['both','全部收藏'],['orgs','收藏的机构'],['people','收藏的人物']],'选择类型'):'')+
 (personMode?select('company',[...O].sort((a,b)=>a.name.localeCompare(b.name,'en')).map(o=>[o.id,bothName(o)]),'全部公司与机构'):'')+
 select('field',fields.map(t=>[t,t]),'全部领域')+(both?'':select('kind',area,personMode?'全部资料':'经营状态'))+
 (!both?select('city',locations.map(t=>[t,t]),'全部地点'):'')+
 select('sort',[['az','名称 A–Z'],['count',personMode?'关联机构最多':'相关人物最多'],['year',personMode?'履历节点最多':'首个节点最早']],'精选顺序')+
 '<button class="clear" data-action="clear">重置</button><button class="download" data-action="csv">'+icon('export',16)+' 导出 CSV</button></div>'+
 '<div class="summaryline"><span id="total"></span><span class="fine" id="limits"></span></div><div id="grid"></div><button class="btn" id="more" data-action="more">加载更多 '+icon('down',15)+'</button></div>';
 $('query').oninput=()=>{f.q=$('query').value;f.take=24;fillGrid()};
 all('[data-filter]',directory).forEach(b=>b.onchange=()=>{f[b.dataset.filter]=b.value;f.take=24;fillGrid()});
 fillGrid(true);directory.scrollTop=f.top;
}
function bothName(o){return both(o.name,o.zh)}
function orgCard(o){
 const h=hub(o.hub);
 return '<div class="card orgcard" style="--tint:'+orgGlow(o)+'"><a href="'+hrefO(o)+'">'+
 '<div class="cardline">'+asset(orgArt(o),62)+E(h.name)+'</div>'+
 '<h3>'+E(o.name)+'</h3><p class="alias">'+E(o.name===o.zh?o.field:o.zh+' · '+o.field)+'</p><p class="strap">'+E(o.title)+'</p>'+
 '<div class="cardend">'+photos(o.cast,4)+icon('arrow',19)+'</div><div class="last">'+state(o)+'<span>'+o.cast.length+' 位人物</span></div></a>'+mark('@'+o.id)+'</div>';
}
function pplCard(p){
 return '<div class="card pplcard" style="--tint:'+hub(p.home.hub).color+'"><a href="'+hrefP(p)+'"><div class="portrait">'+avatar(p,59)+'<div><h3>'+E(p.zh)+'</h3><p class="alias">'+E(p.name!==p.zh?p.name:p.field)+'</p></div></div><b>'+E(p.home.name)+'</b><p class="abstract">'+E(p.summary)+'</p><div class="last"><span>'+E(p.hub)+' · '+E(p.field)+'</span>'+icon('arrow',17)+'</div></a>'+mark(p.slug)+'</div>'
}
function filterBy(item,words,f){
 if(!words.every(s=>item.hay.includes(s)))return false;
 let p=!!item.slug;
 if(f.hub&&!(p?item.oids.some(i=>org(i).hub===f.hub):item.hub===f.hub))return false;
 if(f.city&&f.city!==(p?item.hub:item.city))return false;
 if(f.company&&p&&!item.oids.includes(+f.company))return false;
 if(f.field&&item.field!==f.field)return false;
 if(f.kind&&!(p?{full:item.timeline.length,edu:item.education,multi:item.oids.length>1,late:item.deceased,past:item.oids.some(i=>'^-!%'.includes(org(i).cast.find(a=>a.slug===item.slug).kind)),read:item.reading.length}:{open:!item.dead,prior:item.changed,gone:item.dead,cases:['veil','abyss'].includes(item.hub),ashes:item.hub==='ashes'})[f.kind])return false;
 return true
}
function fillGrid(restore=false){
 let f=filters[section],words=tokens(f.q);
 let first=section==='saved'?[...saved].reverse().map(s=>s.startsWith('@')?org(s.slice(1)):person(s)).filter(a=>a&&(!f.shelf||f.shelf==='both'||(a.slug?'people':'orgs')===f.shelf)):section==='people'?P:directoryO;
 filtered=first.filter(o=>filterBy(o,words,f));
 let numeric=o=>f.sort==='count'?(o.slug?o.oids.length:o.cast.length):o.slug?o.timeline.length:-(parseInt(o.events[0]?.[0])||9999);
 if(f.sort==='az')filtered.sort((a,b)=>a.name.localeCompare(b.name,'en'));
 else if(f.sort)filtered.sort((a,b)=>numeric(b)-numeric(a));
 else if(words.length)filtered.sort((a,b)=>score(b,words)-score(a,words));
 $('total').textContent=(f.hub?hub(f.hub).name+'　·　':'')+'共 '+filtered.length+({orgs:' 家机构',people:' 位人物',saved:' 项收藏'}[section]);
 $('limits').textContent=section==='saved'?'仅保存在本浏览器':'';
 $('grid').innerHTML=filtered.slice(0,f.take).map(o=>o.slug?pplCard(o):orgCard(o)).join('')||'<div class="nothing">'+icon(section==='saved'?'star':'lens',30)+'<h3>'+(section==='saved'&&!saved.size?'还没有收藏':'没有找到匹配的档案')+'</h3><p>'+(section==='saved'&&!saved.size?'点亮人物或机构卡片上的星标，就能在这里再次找到。':'换个关键词，或清除已选的筛选条件。')+'</p><button class="btn" data-action="'+(section==='saved'&&!saved.size?'explore':'clear')+'">'+(section==='saved'&&!saved.size?'去探索':'清除筛选')+'</button></div>';
 $('more').hidden=filtered.length<=f.take;qs('.download',directory).disabled=!filtered.length;
 all('[data-gal]',directory).forEach(b=>b.classList.toggle('active',b.dataset.gal===f.hub));
 if(!restore)directory.scrollTop=0;
}
function downloadCSV(){
 const table=[['类别','中文名','名称','星系','地点','领域','经营状态或身份','相关机构','摘要','教育','经历与转折','代表项目','著作与分享','时间线','人物与分工','指标摘要','公开来源','档案地址','机构关系','主题航线','大事记对应来源']];
 for(const it of filtered){
  let row=[],links=[];if(it.slug){
   let p=it;row=['人物',p.zh,p.name,uniq(p.oids.map(i=>hub(org(i).hub).name)).join('、'),p.hub,p.field,p.headline||p.role,p.oids.map(i=>org(i).name).join('、'),p.summary,p.education,p.focus,p.works.map(a=>a.join(' · ')).join('\n'),p.reading.map(r=>[r.type,r.title,r.desc,r.url].join(' · ')).join('\n'),p.timeline.map(a=>a.join(' · ')).join('\n'),p.oids.map(i=>org(i).name+' · '+org(i).cast.find(a=>a.slug===p.slug).role).join('\n'),''];
   links=uniq([...p.sources,...p.reading].map(s=>s.url))
  }else{
   let o=it;row=['机构',o.zh,o.name,hub(o.hub).name,o.city,o.field,o.state+o.until,o.links.map(i=>org(i).name).join('、'),o.title,'',o.story,'','',o.events.map(a=>a.join(' · ')).join('\n'),o.cast.map(a=>person(a.slug).zh+' · '+meta[a.kind][1]+' · '+a.role).join('\n'),o.metric];
   links=o.refs.map(s=>s.url)
  }
  row.push(links.join('\n'),'https://people.morganouyang.cn/'+(it.slug?hrefP(it):hrefO(it)));
  row.push(it.slug?'':it.pairs.filter(c=>!c.e.related).map(({o,e})=>[o.name,e.tag,e.note,...e.refs.map(v=>v.url)].join(' · ')).join('\n'),it.slug?'':it.tours.map(t=>t.name+' · https://people.morganouyang.cn/'+hrefJ(t)).join('\n'));
  row.push(it.slug?'':it.events.map(([y,t],i)=>[y,t,...(it.evidence?.[i]||[]).map(j=>it.refs[j].url)].join(' · ')).join('\n'));
  table.push(row);
 }
 csvFile(table,'人物经纬_'+modes[section]+'_'+filtered.length+'.csv');
}
function csvFile(table,fileName){
 const cell=v=>'"'+String(v||'').replace(/^(\s*[=+\-@])/,"'$1").replace(/"/g,'""')+'"';
 let csv='\ufeff'+table.map(row=>row.map(cell).join(',')).join('\r\n');
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));a.download=fileName;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
let hot=0;
const score=(o,parts)=>parts.reduce((s,t)=>s+(fmt(o.name)===t||fmt(o.zh)===t?160:o.key.startsWith(t)?80:o.key.includes(t)?60:fmt(o.title||o.role).includes(t)?21:fmt(o.summary||o.story).includes(t)?14:0),0);
function spotlight(){
 closeFloating();hideHint();
 $('needle').value='';hints();if(!spot.open)spot.showModal();$('needle').focus();
}
function hints(){
 let q=$('needle').value,keys=tokens(q);
 let rank=(a,b)=>score(b,keys)-score(a,keys);
 let hit=o=>keys.every(x=>o.hay.includes(x));
 let organizations=directoryO.filter(hit).sort(rank),ps=P.filter(hit).sort(rank);
 let clusters=H.filter(h=>keys.every(k=>fmt(h.name+h.en+h.desc).includes(k)));
 let rows=(arr,t,mode)=>{
  if(!arr.length)return '';
  let a=arr.slice(0,keys.length?8:4);
  return '<div class="topline"><b>'+t+'</b>'+(keys.length&&mode!=='hub'?'<button data-searchall="'+mode+'">全部 '+arr.length+' 项 '+icon('arrow',14)+'</button>':'')+'</div>'+a.map(it=>{
   let h=mode==='hub',p=mode==='people',name=h?it.name:both(p?it.zh:it.name,p?it.name:it.zh),sub=h?it.en+' · '+it.orgs.length+' 家机构':p?it.org+' · '+it.role:hub(it.hub).name+' · '+it.title;
   if(keys.length&&!h){
    let e=(p?[...it.timeline,...it.works,...it.reading.map(r=>[r.type,r.title])]:it.events).find(a=>keys.some(s=>fmt(a.join(' ')).includes(s)));
    if(e&&!keys.every(s=>fmt(sub+name).includes(s)))sub=e.join(' · ')
   }
   return '<a class="findrow" href="'+(p?hrefP(it):h?hrefH(it):hrefO(it))+'">'+(p?avatar(it,41):asset(h?it.id:orgArt(it),48))+'<span><b>'+E(name)+'</b><small>'+E(sub)+'</small></span>'+icon('arrow',16)+'</a>'
  }).join('')
 };
 let body='';
 if(keys.length){
  const y=q.trim().match(/^([0-9]{4})(?:年)?$/)?.[1];
  body=y&&eras.has(+y)?'<div class="topline"><b>历史年表</b></div><a class="findrow" href="'+eraHref(y)+'">'+icon('time',25)+'<span><b>'+y+' 年</b><small>查看这一年的 '+eras.get(+y).length+' 条机构事件</small></span>'+icon('arrow',16)+'</a>':'';
  body+=rows(clusters,'星系','hub');
  let A=rows(organizations,'机构与事件','orgs'),B=rows(ps,'人物','people');
  const C=timeHints(keys,q);
  const prioritizeEvent=C&&keys.length>1&&keys.some(t=>/^[0-9]{4}$/.test(t));
  const orgFirst=organizations.length&&(!ps.length||score(organizations[0],keys)>=score(ps[0],keys));
  body+=prioritizeEvent?C+A+B:orgFirst?A+C+B:B+C+A;
 }else{
  body='<div class="topline"><b>按星系探索</b></div><div class="quick">'+H.map(h=>'<a href="'+hrefH(h)+'">'+h.name+'</a>').join('')+'</div>'+rows(organizations,'机构精选','orgs')+rows(ps,'人物精选','people')
 }
 $('results').innerHTML=body||'<div class="nothing">暂无结果，试试公司简称、产品名或创始人的名字。</div>';
 $('results').scrollTop=0;hot=-1;hotKey(1,false)
}
function hotKey(delta,scroll=true){
 let a=all('.findrow',spot);if(!a.length)return;
 hot=(hot+delta+a.length)%a.length;a.forEach((b,i)=>b.classList.toggle('active',i===hot));if(scroll)a[hot].scrollIntoView({block:'nearest'})
}
function scan(){
 const panel=$('scan');panel.hidden=!panel.hidden;
 if(panel.hidden)return;
 panel.innerHTML='<div class="row"><b>'+focusHub.name+' · 机构索引</b>'+ib('scan','close','关闭索引')+'</div>'+
 '<div class="searchBox">'+icon('lens',15)+'<input id="here" placeholder="在本星系搜索" aria-label="在本星系搜索"></div><div id="match"></div>';
 let q=$('here');
 const fill=()=>{
  const parts=tokens(q.value);
  $('match').innerHTML=focusHub.orgs.filter(o=>parts.every(k=>o.hay.includes(k))).sort((a,b)=>score(b,parts)-score(a,parts)).map(o=>'<div class="scanrow">'+ib('locate','target','定位 '+E(o.name),'data-id="'+o.id+'"',16)+'<a href="'+hrefO(o)+'">'+E(o.name)+icon('right',14)+'</a></div>').join('')||'<p class="fine">没有找到匹配的机构。</p>'
 };
 q.oninput=fill;fill();q.focus()
}
