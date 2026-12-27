// Hash URLs remain usable from the original edition and in the portable HTML.
function closeFloating(){$('scan').hidden=true;$('layerPicker').hidden=true}
function decodeHash(){
 try{return decodeURIComponent(location.hash.slice(1))}catch{return ''}
}
function baseHash(){
 if(section==='era')return eraRestore;
 if(moment)return moment.url;
 if(cruise)return hrefJ(cruise,stopAt);
 if(section!=='map')return '#'+section;
 return tier===2?hrefO(focusOrg):tier===1?hrefH(focusHub):'#map'
}
function travel(hash,node,replace=false){
 if(spot.open)spot.close();
 if(!hash)hash='#map';
 if(hash===location.hash&&!detail.open){if(section==='map'&&hash==='#map')flyTo(initialCamera());return}
 let from=location.hash||'#map';
 if(!replace){backPath.push(from);history.pushState({pa:true},'',hash)}
 else history.replaceState({pa:true},'',hash);
 applyURL(node);
}
function back(){
 if(detail.open){dismissProfile();return}
 if(moment)return backPath.at(-1)===priorEra()?history.back():travel(priorEra());
 if(section==='era')return travel(eraFrom);
 if(cruise)return stopAt>=0?travel(hrefJ(cruise)):travel('#map');
 if(section==='map'&&tier>0)travel(tier===2?hrefH(focusHub):'#map');
 else if(section!=='map')travel('#map');
 else flyTo(initialCamera())
}
function dismissProfile(){
 if(spot.open){spot.close();return}
 if(!selected){detail.close();return}
 if(history.state?.pa&&backPath.length&&(!backPath.at(-1).startsWith('#p/'))){
   history.back()
 }else travel(baseHash(),null,true)
}
function applyURL(origin=null){
 hideHint();closeFloating();if(spot.open)spot.close();
 const path=decodeHash(),slash=path.indexOf('/'),type=slash>0?path.slice(0,slash):path,id=slash>0?path.slice(slash+1):'';
 const old=selected,pe=type==='p'&&person(id);detail.classList.remove('gallery');
 if(pe){
  if(!scope.includes(pe)||!old){
   let candidates=section==='map'?(tier===2?focusOrg.cast.map(a=>person(a.slug)):tier===1?focusHub.ps.map(person):P):filtered.filter(a=>a.slug);
   scope=candidates.includes(pe)?candidates:P
  }
  if(!activeMap&&!currentFilter&&section!=='era'){focusOrg=pe.home;focusHub=hub(pe.home.hub);tier=2;renderSky()}
  document.title=pe.zh+' · 人物经纬';profile(pe);return;
 }
 if(detail.open)detail.close();detail.classList.remove('gallery');selected=null;scope=[];
 if(old&&baseHash()===(location.hash||'#map')){
  document.title=(section==='era'?periodLabel(eraState.period)+' · 历史年表':inTrip()?cruise.name:tier===2?focusOrg.name:tier===1?focusHub.name:modes[section])+' · 人物经纬';return
 }
 const oldBase=baseHash();
 if(section==='era')eraTop=directory.scrollTop;
 if(type==='era'&&section!=='era'&&!moment)eraFrom=section==='map'?oldBase:'#map';
 if(type==='moment')eraOrigin=section==='era'?eraRestore:'';
 moment=null;
 directory.classList.remove('years');
 saveFilter();currentFilter=null;
 if(section==='map')collectView();
 let before=section;section=['orgs','people','saved','era'].includes(type)?type:'map';
 for(let el of nav.children){if(el.dataset.mode===(section==='era'?'map':section))el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')}
 focusOrg=null;focusHub=null;tier=0;fly=null;cruise=null;lens='';stopAt=-1;
 if(section==='era'){eraLibrary(id);return}
 if(section!=='map'){library();document.title=modes[section]+' · 人物经纬';return}
 if(type==='moment'&&momentIndex.has(id)){moment=momentIndex.get(id);focusOrg=moment.o}
 if(type==='org')focusOrg=O.find(o=>o.name===id)||O.find(o=>o.other.includes(id));
 if(focusOrg){focusHub=hub(focusOrg.hub);tier=2}
 else if(type==='hub'&&hubs.has(id)){focusHub=hub(id);tier=1}
 if(type==='voyage')navJ(id);
 renderSky(origin);
 if(moment)goToMoment();
 document.title=(moment?moment.label+' · '+focusOrg.name:inTrip()?cruise.name:tier===0?'全球星图':tier===1?focusHub.name:focusOrg.name)+' · 人物经纬';
}
function renderSky(origin=null){
 document.body.classList.remove('library');directory.hidden=true;$('atlas').hidden=false;
 collapsed=false;$('atlas').classList.remove('collapsed');inspector.hidden=tier!==2;inspector.classList.remove('expanded');
 $('atlas').dataset.tier=tier;
 if(qs('.reveal',view))qs('.reveal',view).hidden=true;
 if(tier===2)renderOrg();
 if(!nav.querySelector('[aria-current]'))nav.children[0].setAttribute('aria-current','page');
 let scaleBefore=activeMap==='root';
 updateSky();
 if(origin&&motion()&&origin.type!=='p'){
   // Orient the incoming map toward the star the reader selected.
   let target={...cam};cam.z*=.72;
   cam.x=target.x+(origin.sx-W/2)*.34;cam.y=target.y+(origin.sy-V/2)*.34;
   flyTo(target,520);draw();
   labels.animate([{opacity:0},{opacity:1}],{duration:540,easing:'ease-out'});
 }else if(motion()&&activeMap)labels.animate([{opacity:.1},{opacity:1}],{duration:270});
 if(tier===2&&motion())inspector.animate([{transform:'translateX(18px)',opacity:0},{transform:'translateX(0)',opacity:1}],{duration:320,easing:'ease-out'});
 if(!frame)runScene(performance.now())
}
function doAction(b,a){
 let id=b?.dataset.id;
 switch(a){
  case 'back':return back();
  case 'return-hub':return travel(hrefH(focusHub));
  case 'reset':return lens?throughLens(''):flyTo(initialCamera());
  case 'fit':return flyTo(initialCamera(true));
  case 'in':return zoomBy(1.32,W/2,V/2,true);
  case 'out':return zoomBy(.76,W/2,V/2,true);
  case 'motion':muted=!muted;put('atlas-quiet',muted);document.body.classList.toggle('quiet',muted);setHUD();return;
  case 'links':showLinks=!showLinks;put('atlas-ways',showLinks);setHUD();return;
  case 'expand':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>notice('当前浏览器未能进入全屏'));return;
  case 'journeys':return openTrips();
  case 'help':return helpAtlas();
  case 'save':return saveItem(id);
  case 'era-share':return copyLink(eraRestore);
  case 'share':return copyLink(selected?hrefP(selected):moment?moment.url:hrefO(focusOrg));
  case 'unfold':return togglePanel();
  case 'restore':return showPanel();
  case 'collapse':return showPanel(false);
  case 'close':if(spot.open){spot.close();return}return dismissProfile();
  case 'prev':return nextProfile(-1);
  case 'next':return nextProfile(1);
  case 'homeOrg':return travel(hrefO(selected.home));
  case 'scan':return scan();
  case 'lens':return throughLens(id||'',!!b?.matches(':focus-visible'));
  case 'locate':{
    if(inspector.classList.contains('expanded'))togglePanel();
    closeFloating();let n=nodes.find(n=>n.key===id);
    if(!n&&lens){throughLens('');n=nodes.find(n=>n.key===id)}
    if(!n)return;
    panTo(n);setTimeout(()=>{if(nodes.includes(n)&&!dragging)inspect(n)},310);return
  }
  case 'toSky':return travel(currentFilter.hub?hrefH(hub(currentFilter.hub)):'#map');
  case 'open-directory':filters.orgs={...blank(),hub:focusHub.id};return travel('#orgs');
  case 'explore':return travel('#orgs');
  case 'clear':filters[section]=blank();return library();
  case 'more':currentFilter.take+=36;return fillGrid(true);
  case 'csv':return downloadCSV()
 }
}
document.addEventListener('click',e=>{
 let a=e.target.closest('a,button');if(!a)return;const d=a.dataset;
 if(a.matches('.locator')){
  let b=a.getBoundingClientRect(),q=locateSize();
  flyTo({z:cam.z,x:(b.x+b.width/2-e.clientX)*cam.z/q.scale,y:(b.y+b.height/2-e.clientY)*cam.z/q.scale});return
 }
 if(d.node)return;
 if(d.jump){
  const sectionNode=$('section-'+d.jump),b=$('body');
  if(sectionNode)b.scrollTo({top:sectionNode.getBoundingClientRect().top-b.getBoundingClientRect().top+b.scrollTop-9,behavior:motion()?'smooth':'instant'});
  return
 }
 if(d.section)return readSection(d.section);
 if(d.action)return doAction(a,d.action);
 if(d.gal!==undefined){currentFilter.hub=d.gal;currentFilter.take=24;return fillGrid()}
 if(d.searchall){let key=d.searchall;filters[key]={...blank(),q:$('needle').value};if(section===key&&!selected){spot.close();library()}else travel('#'+key);return}
 const dest=a.getAttribute('href');
 if(dest?.startsWith('#')&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();travel(dest,null,!!(selected&&dest.startsWith('#p/')))}
});
$('find').onclick=spotlight;$('help').onclick=helpAtlas;$('needle').oninput=hints;
detail.addEventListener('close',()=>{if(!detail.open)detail.classList.remove('gallery')});
for(let dialog of [spot,detail]){
 dialog.addEventListener('cancel',e=>{e.preventDefault();if(dialog===spot)spot.close();else dismissProfile()});
 dialog.addEventListener('click',e=>{
  let b=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)){
   if(dialog===spot)spot.close();else dismissProfile()
  }
 });
}
document.addEventListener('keydown',e=>{
 if(spot.open){
  if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();hotKey(e.key==='ArrowDown'?1:-1)}
  if(e.key==='Enter'&&e.target===$('needle')){e.preventDefault();qs('.findrow.active',spot)?.click()}
  return
 }
 if(detail.open){if(!selected)return;if(e.key==='ArrowRight')nextProfile(1);if(e.key==='ArrowLeft')nextProfile(-1);return}
 if(e.target.closest('input,textarea,select')){if(e.key==='Escape'&&!$('scan').hidden)closeFloating();return}
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='/'){e.preventDefault();spotlight();return}
 if(section==='era'){
  if(e.key==='Escape')back();
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();$('epoch-'+(e.key==='ArrowLeft'?'prev':'next')).click()
  }
  return
 }
 if(section!=='map')return;
 if(e.key==='Escape'){if(!$('scan').hidden)closeFloating();else if(inspector.classList.contains('expanded'))togglePanel();else if(lens)throughLens('');else back();return}
 if(e.key==='0')doAction(null,'reset');
 if(e.key==='='||e.key==='+')doAction(null,'in');
 if(e.key==='-')doAction(null,'out');
 if(cruise&&stopAt>=0&&['ArrowLeft','ArrowRight'].includes(e.key)&&e.shiftKey){e.preventDefault();let i=stopAt+(e.key==='ArrowLeft'?-1:1);if(cruise.stops[i])travel(hrefJ(cruise,i));return}
 if(e.key.startsWith('Arrow')){
  if(e.target.closest('#contents'))return;
  e.preventDefault();let dir={ArrowLeft:[80,0],ArrowRight:[-80,0],ArrowUp:[0,75],ArrowDown:[0,-75]}[e.key];
  if(dir)flyTo({z:cam.z,x:cam.x+dir[0],y:cam.y+dir[1]},165)
 }
});
window.addEventListener('popstate',()=>{if(backPath.at(-1)===(location.hash||'#map'))backPath.pop();applyURL()});
document.addEventListener('fullscreenchange',()=>{if(section==='map')setHUD()});
let resizeTimer;
new ResizeObserver(()=>{
 if(section!=='map'||view.offsetWidth===0)return;
 if(Math.abs(view.offsetWidth-W)<1&&Math.abs(view.offsetHeight-V)<1)return;
 cancelAnimationFrame(resizeTimer);resizeTimer=requestAnimationFrame(()=>{fly=null;updateSky(true,false)})
}).observe(view);
applyURL();
$('boot').remove();
