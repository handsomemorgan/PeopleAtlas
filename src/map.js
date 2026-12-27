// Camera, chart geometry and orbital layout.
const TAU=2*Math.PI,ctx=chart.getContext('2d',{alpha:false}),fx=stars.getContext('2d');
const cam={x:0,y:0,z:1},savedViews=new Map();
let W=1,V=1,scale=1,small=false,tall=false,nodes=[],orbits=[],trails=[],hover=null,dirty=true,backgroundDirty=true,particles=[],frame=0;
let clock=0,prior=0,fly=null,pointerX=0,pointerY=0,activeMap='',gridLinks=[];
const places={
 // x,y, diameter relative to stage width, label offset as fraction of width, portrait x,y,w,label
 valley:[.287,.363,.394,.192, .29,.282,.60,.205],
 street:[.681,.361,.331,.216, .704,.425,.547,.22],
 asia:[.866,.59,.221,.255, .295,.597,.395,.244],
 europe:[.479,.14,.201,.198, .577,.117,.364,.187],
 india:[.091,.279,.145,.243, .123,.458,.304,.227],
 south:[.106,.64,.182,.247, .12,.762,.33,.224],
 pacific:[.296,.776,.199,.134, .415,.844,.415,.133],
 orbit:[.863,.163,.157,.249, .87,.242,.277,.25],
 ashes:[.489,.756,.2,.216, .63,.687,.345,.207],
 veil:[.694,.784,.172,.22, .858,.814,.31,.227],
 abyss:[.484,.462,.149,.193, .876,.591,.295,.204]
};
const routesOnSky=[
 [4,0,.05],[0,3,-.081],[3,1,-.08],[3,7,-.107],[0,5,.09],[1,7,.077],
 [5,6,.15],[0,6,-.09],[6,8,.16],[8,9,.135],[9,2,.07],[1,2,.08],
 [2,7,.104],[10,0,.084],[1,10,.106],[8,10,-.14],[9,1,.12],[10,3,.12],[10,2,-.044]
];
function keyMap(){if(inTrip())return 'voyage/'+cruise.id;return tier===0?'root':tier===1?focusHub.id:'@'+focusOrg.id+(lens?'?lens='+lens:'')}
function sizeCanvas(){
 let b=stage.getBoundingClientRect();
 if(!b.width||!b.height)return;
 W=b.width;V=b.height;small=innerWidth<760;tall=V>W*1.12;
 scale=clamp(devicePixelRatio||1,1,Math.min(2.5,Math.max(1,Math.sqrt(5700000/(W*V)))));
 for(let [c,p] of [[chart,ctx],[stars,fx]]){c.width=W*scale;c.height=V*scale;p.setTransform(scale,0,0,scale,0,0);p.imageSmoothingEnabled=true;p.imageSmoothingQuality='high'}
 const rnd=gen(150);
 particles=Array.from({length:Math.floor(clamp(W*V/3450,90,680))},(_,i)=>({x:rnd(),y:rnd(),s:.25+rnd()**4*1.26,r:rnd()*TAU,spd:rnd()*.85+.25,bright:i%17===0,c:['#93cbff','#fdf2d4','#d6caff','#cbdfff'][i%4]}));
 dirty=true;backgroundDirty=true;
}
function node(item,key,x,y,w,h,cap,label,glow,major=false){
 let el=document.createElement('button');
 let n={item,key,x,y,w,h,cap,label,glow,major,el,seed:hashkey(key),type:['hub','org','p'][tier]};
 el.className='node-'+n.type+(major?' major':'');el.dataset.node=key;
 el.style.setProperty('--glow',glow);el.setAttribute('aria-label',label);
 let en=tier===0?item.en:tier===1?'':meta[item.kind][1];
 el.innerHTML='<span class="caption"><strong>'+E(label)+'</strong>'+(en?'<small>'+E(en)+'</small>':'')+'</span>';
 n.caption=el.firstElementChild;labels.append(el);nodes.push(n);
 el.addEventListener('focus',()=>{
  if(el.matches(':focus-visible')&&(!n.visible||!n.labelOn))panTo(n);
  if(el.matches(':focus-visible'))inspect(n);
 });
 el.addEventListener('blur',()=>{if(hover===n)hideHint()});
 el.addEventListener('pointerenter',ev=>{if(ev.pointerType==='mouse'&&!dragging&&!fly)inspect(n)});
 el.addEventListener('pointerleave',()=>{if(hover===n)hideHint()});
 return n
}
function universe(){
 let narrow=tall,uw=narrow?Math.min(W,V*.62):Math.min(W,V*1.87);
 let uH=narrow?V-Math.max(116,V*.15):Math.min(V,V*.93+64), y0=narrow?Math.max(64,V*.076):0;
 for (const h of H){
  let [x,y,w,off]=places[h.id].slice(narrow?4:0),big=w>(narrow?.52:.3);
  if(!narrow&&W<1050){off*=.95}
  let sx=W*x,sy=y0+uH*y,d=w*uw;
  if(narrow&&h.id==='europe'){sy-=Math.min(22,uH*.035)}
  if(!narrow&&V<640){sy=V*(.035+.88*y);off*=.89}
  if(!narrow&&W/V<1.37){d*=1.02}
  let n=node(h,h.id,sx-W/2,sy-V/2,d,d*.75,Math.max(d*off,big?33:20),h.name,h.color,big);
  n.i=H.indexOf(h)
 }
 for(const [j,k,bend] of routesOnSky){
  let a=nodes[j],b=nodes[k];trails.push({a,b,bend});
 }
}
function constellation(){
 if(cruise)return makeJourney();
 let h=focusHub,rows=h.orgs,count=rows.length,wide=W>750;
 let spacing=wide?clamp(Math.min(W*.143,V*.245),147,236):139;
 let aspect=clamp((W-50)/(V-145),.61,2.18);
 let angles=[],g=gen(hashkey(h.id)),cols=Math.max(3,Math.round(Math.sqrt(count*aspect*.88)));
 let vr=V*.027,pack=[];
 // Hexagonal cells are perturbed along rings. Closest cells hold the main companies.
 let radius=Math.ceil(Math.sqrt(count)*1.45);
 for(let a=-radius;a<=radius;a++)for(let b=-radius;b<=radius;b++){
   let dx=a+(Math.abs(b)%2)*.5,dy=b*.88,s=Math.hypot(dx,dy);
   pack.push({dx,dy,r:Math.hypot(dx/aspect,dy)+(s?.17*g():0),a:Math.atan2(dy,dx)});
 }
 pack=pack.sort((a,b)=>a.r-b.r).slice(0,count);
 let spanX=Math.max(...pack.map(p=>Math.abs(p.dx)),.5),spanY=Math.max(...pack.map(p=>Math.abs(p.dy)),.5);
 if(count<=23)spacing=Math.min(W*1.1/(spanX*2+1), (V-104)*1.06/(spanY*1.65+1.06),wide?265:161);
 spacing=Math.max(spacing,wide?133:102);
 const slim=W<670,skew=wide?.80:.96;
 for(let i=0;i<count;i++){
  let o=rows[i],p=pack[i],size=clamp(spacing*(i===0?.86:i<5?.69:i<12?.58:.47),57,185);
  if(slim)size*=.9;
  let x=(p.dx+(i?(g()-.5)*.22:0))*spacing;
  let y=(p.dy+(i?(g()-.5)*.21:0))*spacing*skew+vr;
  // Gentle winding around the central company preserves a clear distance between neighbours.
  if(i){
   let r=Math.hypot(x,y-vr),theta=Math.atan2(y-vr,x)+Math.sin(r/spacing*.67)*.22+.09;
   x=r*Math.cos(theta);y=vr+r*Math.sin(theta);
  }
  const title=W<=760?({197:'贝尔斯登',198:'德崇证券',274:'百视达',260:'九头蛇市场',262:'丝绸之路二代',264:'汉萨市场',326:'美客多',320:'硅谷银行',217:'雷曼兄弟',257:'斯坦福国际银行',9:'斯坦福大学',342:'哈佛大学',185:'思维机器实验室'}[o.id]||shortName(o)):(o.name.length>20&&o.zh.length<15?o.zh:o.name);
  const n=node(o,String(o.id),x,y,size,size*.75,Math.round(size*.224),title,hub(o.hub).color,i<4);
  n.angle=(g()-.5)*.83;n.i=i;
  n.art=orgArt(o);n.hue=orgGlow(o);
 }
 // Read the actual dimensions once. A small region can fit on one phone screen.
 for(const n of nodes){n.lw=n.caption.offsetWidth;n.lh=n.caption.offsetHeight}
 if(count<=23&&(W<=850&&V>=W*.93||W>=850&&V>590&&W/V<2.3))packSmall();
 const present=new Map(nodes.map(n=>[n.item.id,n]));
 for(const a of nodes)for(const {o,e} of a.item.pairs){
  if(e.related||!present.has(o.id)||o.id<=a.item.id)continue;
  let b=present.get(o.id),bend=(g()-.5)*.3;
  trails.push({a,b,bend,relation:e,near:Math.hypot(a.x-b.x,a.y-b.y)<spacing*1.88})
 }
}
function packSmall(){
 const padTop=small?103:123,padBot=small?62:94;
 const bw=Math.max(100,W-(small?16:135)),bh=Math.max(130,V-padTop-padBot);
 const N=nodes.length,step=Math.max(44,Math.min(small?155:216,Math.sqrt(bw*bh/N)));
 const centre=(padTop-padBot)/2-.102*step;
 const span=bounds(),sx=(bw/2-Math.min(53,.43*step))/Math.max(span.x,1),sy=(bh/2-Math.min(60,.395*step))/Math.max(span.y,1);
 for(const n of nodes){
  n.w=step*(n.i===0?1.06:n.i<5?.90:.79)*(small?(N>=14?.827:.91):1);
  n.cap=Math.max(13,n.w*.234);
  n.hx=Math.max(n.lw/2+(N>=16?4:7),n.w*.421);
  n.ht=n.w*.26+3;
  n.hb=n.cap+n.lh+3;
  n.x=n.x*Math.min(sx,small?1.28:1.11);
  n.y=centre+(n.y-V*.027)*Math.min(sy,small?2.42:1.32);
  n.arranged=true;
 }
 for(let pass=0;pass<79;pass++){
  for(const n of nodes)for(const m of nodes){
   if(n.i<=m.i)continue;
   let dx=n.x-m.x,dy=n.y-m.y;
   let u=n.hx+m.hx-Math.abs(dx),v=(dy<0?n.hb+m.ht:m.hb+n.ht)-Math.abs(dy);
   if(u<0||v<0)continue;
   let k=(m.i===0?.88:.53);
   if(u<1.18*v){let d=(Math.sign(dx)||1)*(u+.35);n.x+=d*k;m.x-=d*(1-k)}
   else {let d=(Math.sign(dy)||1)*(v+.35);n.y+=d*k;m.y-=d*(1-k)}
  }
  for(const n of nodes){
   n.x=clamp(n.x,-bw/2+n.hx,bw/2-n.hx);
   n.y=clamp(n.y,padTop-V/2+n.ht,V/2-padBot-n.hb)
  }
 }
}
// Filter the map only. The historical narrative remains complete in the inspector.
let lens='';
const families=['*','+','^!-%','?'];
const family=c=>String(families.findIndex(s=>s.includes(c.kind)));
function throughLens(id,keyboard=false){
 if(tier!==2)return;
 lens=id===lens?'':id;
 if(lens&&!focusOrg.cast.some(c=>family(c)===lens))lens='';
 closeFloating();fly=null;updateSky(true,false);
 if(keyboard)qs('[data-action=lens][data-id="'+lens+'"]')?.focus({preventScroll:true});
 if(motion())labels.animate([{opacity:0},{opacity:1}],{duration:260});
}
function system(){
 const o=focusOrg,a=lens?o.cast.filter(c=>family(c)===lens):o.cast;
 let centers=a.filter(x=>x.kind==='*');
 if(!centers.length)centers=a.filter(x=>'^!'.includes(x.kind));
 if(!centers.length)centers=a.filter(x=>x.kind!=='?').slice(0,1);
 if(!centers.length&&lens)centers=a.slice(0,1);
 centers=centers.slice(0,3);
 let moons=a.filter(x=>!centers.includes(x)).sort((a,b)=>'+^!-?%'.indexOf(a.kind)-'+^!-?%'.indexOf(b.kind));
 let ww=clamp(W,320,1600),unit=Math.min(ww*.48,V*.629),compact=small||W<650;
 const seed=gen(o.id*707);
 let mid=compact?V*.022:V*.008,mainSize=clamp(unit*.61,125,344),starCount=centers.length;
 if(starCount===2)mainSize*=.79;
 if(starCount>=3)mainSize*=.64;
 if(moons.length>=9)mainSize*=.72;
 if(lens&&!['0','2'].includes(lens))mainSize*=.78;
 const make=(c,x,y,w,i,center)=>{
  let p=person(c.slug),kind=c.kind,sun=kind==='*',old='-^!%'.includes(kind);
  let art=skin(o,c);
  let tilt=(!center||x||y)&&!sun?Math.atan2(-y,-x)+2.373:0;
  if(art==='gas')tilt=Math.min(.53,Math.max(-.64,Math.sin(tilt)*.49));
  if(old&&center)w*=.79;
  if(!center&&'^!'.includes(kind))w*=1.22;
  if(!center&&'-%'.includes(kind))w*=.93;
  let off=art==='gas'?.248:sun?.178:old?.332:.309;
  let lab=p.zh.length>12?p.name.split(' ').slice(-1)[0]:p.zh;
  if(W<690&&lab.includes('·')&&lab.length>=5){
   const short=lab.split('·').at(-1);
   if(short.length>=2&&!nodes.some(n=>n.label===short))lab=short
  }
  let n=node(c,p.slug,x,y+mid,w,w,Math.max(w*off,14),lab,palette[kind],center);
  Object.assign(n,{art,i,kind,old,sun,tilt,angular:seed()*TAU});n.el.setAttribute('aria-label',p.zh+' · '+meta[kind][1]+'，'+p.name)
 };
 for(let i=0;i<starCount;i++){
  let x=0,y=0;
  if(starCount===2){x=(i-.5)*Math.max(mainSize*.76,compact?106:142);y=(.5-i)*mainSize*.28}
  if(starCount===3){x=[0,-1,1][i]*Math.max(76,mainSize*.73);y=[-.69,.27,.27][i]*Math.max(114,mainSize*.79)}
  make(centers[i],x,y,mainSize,i,true);
 }
 let total=moons.length;
 // Distribute stars over nested projected orbital planes. Select angles by screen-space clearance.
 let groups=total<=4?[total]:total<=8?[3,total-3]:total<=13?[4,total-4]:[3,5,total-8];
 if(total>17){
  const inner=starCount===3?4:Math.max(4,Math.min(6,Math.round(total*.175)));
  const middle=Math.floor((total-inner)*.39);
  groups=[inner,middle,total-inner-middle]
 }
 let i=0;
 if(!total)orbits.push({x:0,y:mid,rx:unit*.72,ry:unit*.41,rot:-.3});
 for(let gi=0;gi<groups.length&&total;gi++){
  let n=groups[gi],u=groups.length===1?.86:groups.length===2?[.55,.94][gi]:[.43,.73,1.06][gi];
  let rx=Math.max(unit*u,(starCount>1?202:151)+gi*117);
  if(compact)rx=Math.max(unit*u,(starCount>1?151:130)+gi*105);
  let ry=rx*clamp(V/W*.83,.49,compact&&V>W*1.32?1.09:.83);
  ry=Math.max(ry,gi*85+108);
  if(gi===0&&starCount===3)ry+=35;
  if(total>17&&compact&&V<350){
   rx*=.98;ry*=.93;
  }
  let rot=-.34+gi*.208+seed()*.15;
  const ob={x:0,y:mid,rx,ry,rot};orbits.push(ob);
  let pts=t=>[rx*Math.cos(t)*Math.cos(rot)-ry*Math.sin(t)*Math.sin(rot),rx*Math.cos(t)*Math.sin(rot)+ry*Math.sin(t)*Math.cos(rot)];
  let best=-1,start=seed()*TAU;
  for(let k=0;k<72;k++){
   let ang=k/72*TAU,score=100;
   let pool=nodes.map(n=>[n.x,n.y-mid,n.major?1.2:1]);
   for(let j=0;j<n;j++){
    let [x,y]=pts(ang+j*TAU/n);
    for(const [a,b,e] of pool){
     score=Math.min(score,Math.hypot((x-a)/139,(y-b)/110)/e);
    }
    pool.push([x,y,1]);
    if(n===1)score-=.105*Math.abs(Math.sin(ang));
    if(n>1&&Math.abs(x)>.9*rx)score-=.009;
   }
   if(score>best){best=score;start=ang}
  }
  for(let j=0;j<n;j++){
   let [x,y]=pts(start+TAU*j/n);
   let d=clamp(unit*(.255+seed()*.086),75,160)*(moons[i].kind==='?'?.75:1)*(total>9?.77:1);
   make(moons[i],x,y,d,i+1,false);i++
  }
 }
}
function collectView(){
 if(activeMap)savedViews.set(activeMap,{...cam});
}
function updateSky(reset=true,remember=true){
 hideHint();sizeCanvas();labels.replaceChildren();nodes=[];orbits=[];trails=[];
 tier===0?universe():tier===1?constellation():system();
 if(reset){activeMap=keyMap();let prev=savedViews.get(activeMap);Object.assign(cam,remember&&prev?prev:initialCamera())}
 limitCamera();setHUD();draw(true)
}
function bounds(){
 let x=0,y=0;
 for(let n of nodes){x=Math.max(x,Math.abs(n.x));y=Math.max(y,Math.abs(n.y))}
 return {x,y};
}
function initialCamera(fit=false){
 if(inTrip()||tier===1&&nodes[0]?.arranged)return {x:0,y:0,z:1};
 let z=1;
 if(tier===1||tier===2){
  const {x,y}=bounds();
  let marginX=tier===1?100:113;
  let space=W<650?(V>440?107:96):152;
  let zfit=Math.min((W-38)/(2*x+marginX),(V-space)/(2*y+88));
  if(tier===1)z=fit?Math.min(1.1,zfit):clamp(zfit,W<700?.81:.8,1.08);
  else {z=Math.min(1.03,Math.max(.30,zfit));if(!fit&&nodes.length>=9&&W<550){
   const maxz=Math.min((W-31)/(2*x),(V-96)/(2*y));
   z=Math.max(Math.min(.49,maxz),z)
  }}
 }
 return {x:0,y:tier===2?(V>500?-5:4):0,z:clamp(z,.18,1.12)}
}
const minZoom=()=>tier===1?.15:tier===2?.3:.67;
function limitCamera(){
 cam.z=clamp(cam.z,minZoom(),tier===0?3.3:4.5);
 const {x,y}=bounds(),a=x*cam.z+60,b=y*cam.z+65;
 cam.x=clamp(cam.x,-a,a);cam.y=clamp(cam.y,-b,b);
}
function flyTo(obj,time=350){
 hideHint();if(!motion()) {Object.assign(cam,obj);limitCamera();dirty=true;draw();return}
 fly={from:{...cam},to:obj,start:performance.now(),time}
}
function panTo(n){const z=tier===2?Math.max(1,Math.min(cam.z,1.66)):1;flyTo({x:-n.x*z,y:-n.y*z,z},230)}
function zoomBy(k,x=W/2,y=V/2,ani=false){
 let z=clamp(cam.z*k,minZoom(),tier?4.5:3.3),r=z/cam.z;
 let next={z,x:(cam.x-x+W/2)*r+x-W/2,y:(cam.y-y+V/2)*r+y-V/2};
 if(ani){flyTo(next,200);return}
 hideHint();fly=null;Object.assign(cam,next);limitCamera();dirty=true
}
const pointers=new Map();let dragging=false,dragged=false,down=null,pinch=null,lastNode=null;
stage.addEventListener('wheel',e=>{
 if(spot.open||detail.open)return;e.preventDefault();
 let box=stage.getBoundingClientRect();
 zoomBy(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?12:1)*(e.ctrlKey?.007:.0018),-.5,.5)),e.clientX-box.x,e.clientY-box.y);
},{passive:false});
stage.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 if(!pointers.size){dragging=dragged=false;down=[e.clientX,e.clientY];lastNode=e.target.closest('[data-node]')?.dataset.node}
 pointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(pointers.size>1){dragged=true;pinch=null}
 fly=null;
});
function minmax(p){let [[a,b],[x,y]]=p,box=stage.getBoundingClientRect();return {d:Math.hypot(a-x,b-y),x:(a+x)/2-box.x,y:(b+y)/2-box.y}}
stage.addEventListener('pointermove',e=>{
 let b=stage.getBoundingClientRect(),sx=e.clientX-b.x,sy=e.clientY-b.y;
 pointerX=sx/W-.5;pointerY=sy/V-.5;
 if(!pointers.has(e.pointerId))return;
 let old=pointers.get(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(!dragged&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<5)return;
 if(!dragging){dragging=dragged=true;hideHint();stage.classList.add('dragging');try{stage.setPointerCapture(e.pointerId)}catch{}}
 if(pointers.size>1){
  let nxt=minmax([...pointers.values()]);
  if(pinch&&pinch.d>2){zoomBy(nxt.d/pinch.d,pinch.x,pinch.y);cam.x+=nxt.x-pinch.x;cam.y+=nxt.y-pinch.y}
  pinch=nxt;
 }else{cam.x+=e.clientX-old[0];cam.y+=e.clientY-old[1]}
 limitCamera();dirty=true;
});
function endPan(e){
 pointers.delete(e.pointerId);pinch=null;
 if(!pointers.size){dragging=false;stage.classList.remove('dragging')}
}
for(let event of ['pointerup','pointercancel'])window.addEventListener(event,endPan);
stage.addEventListener('click',e=>{
 if(dragged&&e.detail){dragged=false;return}
 let el=e.target.closest('[data-node]');
 if(!el){closeFloating();return}
 let n=nodes.find(n=>n.el===el);if(!n)return;
 hideHint();closeFloating();
 travel(tier===0?hrefH(n.item):tier===1?(cruise?hrefJ(cruise,n.i):hrefO(n.item)):hrefP(person(n.item.slug)),n);
});
function inspect(n){
 if(spot.open||detail.open||dragging||fly||!n.visible)return;
 if(hover===n)return;
 hideHint();hover=n;n.el.classList.add('on');dirty=true;
 let t=n.item,subtitle,description,title,link,after='';
 if(tier===0){
  title=t.name;subtitle=t.style+' · '+t.orgs.length+' 家机构 · '+t.ps.length+' 位人物';description=t.desc;link='进入星系';
 }else if(tier===1){
  title=t.name+(t.zh!==t.name?' · '+t.zh:'');subtitle=t.field+' · '+t.city+' · '+t.state;
  description=cruise?cruise.stops[n.i].note:ell(t.story,82);after=photos(t.cast);link='查看机构与 '+t.cast.length+' 位人物';
  if(!cruise&&showLinks){
   let neighbours=t.pairs.filter(v=>!v.e.related&&v.o.hub===t.hub);
   if(neighbours.length)after+='<div class="neigh">'+neighbours.slice(0,3).map(v=>'<span>'+E(v.e.tag)+' · '+E(shortName(v.o))+'</span>').join('')+'</div>'
  }
 }else{
  const p=person(t.slug);title=p.zh;subtitle=meta[t.kind][0]+' · '+meta[t.kind][1];description=t.role;link='打开人物档案';
  if(p.pic)after='<div class="miniBio">'+avatar(p,36)+'<span>'+E(p.name)+'</span></div>';
 }
 hint.style.setProperty('--glow',n.glow);
 hint.innerHTML='<h3>'+E(title)+'</h3><small>'+E(subtitle)+'</small><p>'+E(description)+'</p>'+after+'<div class="jump">'+E(link)+icon('arrow',16)+'</div>';
 hint.hidden=false;
 let r=n.el.getBoundingClientRect(),b=stage.getBoundingClientRect(),w=hint.offsetWidth,h=hint.offsetHeight;
 let x=r.right-b.left+19;if(x+w>W-15)x=r.left-b.left-w-18;
 let y=r.top-b.top+r.height/2-h/2;
 if(x<9){x=(W-w)/2;y=r.top-b.top>h+20?r.top-b.top-h-10:r.bottom-b.top+18}
 hint.style.transform='translate('+clamp(x,8,W-w-8)+'px,'+clamp(y,8,V-h-8)+'px)';
}
function hideHint(){if(hover){hover.el.classList.remove('on');dirty=true}hover=null;hint.hidden=true}
