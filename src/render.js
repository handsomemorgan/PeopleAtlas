// The background is redrawn only when the camera moves. Transit points and specks use a lighter layer.
function halo(c,x,y,r,color,intensity=.35){
 let g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(.44,color+'50');g.addColorStop(1,color+'00');
 c.globalAlpha=intensity;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=1;
}
function sprite(c,name,x,y,w,h,theta=0,alpha=1){
 let pic=texture(name);if(!pic?.naturalWidth||w<1)return;
 c.globalAlpha=alpha;
 if(theta){c.save();c.translate(x,y);c.rotate(theta);c.drawImage(pic,-w/2,-h/2,w,h);c.restore()}
 else c.drawImage(pic,x-w/2,y-h/2,w,h);
 c.globalAlpha=1
}
function ellipse(c,x,y,rx,ry,rot,col,dash=[],start=0,stop=TAU){
 c.strokeStyle=col;c.setLineDash(dash);c.beginPath();c.ellipse(x,y,rx,ry,rot,start,stop);c.stroke();c.setLineDash([])
}
function skyPaint(){
 let z=cam.z;
 ctx.globalCompositeOperation='source-over';ctx.fillStyle='#020715';ctx.fillRect(0,0,W,V);
 let s=Math.max(W/2560,V/1600)*Math.max(1.08,1.08+.075*(z-1));
 let xx=W/2+clamp(cam.x*.08,-(2560*s-W)*.48,(2560*s-W)*.48),yy=V/2+clamp(cam.y*.08,-(1600*s-V)*.48,(1600*s-V)*.48);
 ctx.globalCompositeOperation='lighter';
 sprite(ctx,'sky',xx,yy,2560*s,1600*s,0,.97);
 if(!tier){
  halo(ctx,W*.205+cam.x*.13,V*.39+cam.y*.13,Math.max(W*.39,V*.54),'#123e93',.24);
  halo(ctx,W*.64+cam.x*.17,V*.45+cam.y*.16,W*.39,'#472268',.13);
  for(let k=0;k<nodes.length;k++){let n=nodes[k];if(n.visible)halo(ctx,n.sx,n.sy,n.d*.57,n.glow,n.major?.076:.049)}
 }else{
  let d=clamp(Math.max(W*1.55,V*2.18)*Math.pow(z,.14),900,5500),name=focusOrg?orgArt(focusOrg):focusHub.id;
  sprite(ctx,name,W*.44+cam.x*.18,tier===1?V*.56+cam.y*.18:V*.53+cam.y*.15,d,d*.75,tier===2?-.32:.12,tier===1?.203:.225);
  halo(ctx,W*.51,V*.45,V*.87,focusHub.color,.07);
  if(hazy(focusHub.id)){
   // Different scale and parallax for the two gas clouds.
   let abyss=focusHub.id==='abyss';
   sprite(ctx,'veil',W*.12+cam.x*.29,V*.83+cam.y*.29,d*.68,d*.46,-.54,abyss?.13:.22);
   sprite(ctx,abyss?'wisp':'ashes',W*.86+cam.x*.24,V*.24+cam.y*.31,d*.46,d*.33,.59,abyss?.27:.19);
   halo(ctx,W*.33,V*.4,V*.61,abyss?'#481964':'#781c32',.16)
  }
  if(tier===2)systemDust();
  if(tier===2&&focusOrg.cast.every(c=>c.kind==='?')){
   const w=Math.min(Math.min(W,V)*.46,294)*z;
   sprite(ctx,orgArt(focusOrg),W/2+cam.x,V/2+cam.y,w,.75*w,0,.79);
  }
 }
 ctx.globalCompositeOperation='source-over';
 let v=ctx.createLinearGradient(0,0,0,V);
 v.addColorStop(0,'#03081874');v.addColorStop(.2,'#02051400');v.addColorStop(.72,'#02051400');v.addColorStop(1,'#0205109d');
 ctx.fillStyle=v;ctx.fillRect(0,0,W,V);
}
// Render one field of debris in the same coordinate space as the company orbits.
function systemDust(){
 const o=focusOrg,dead=o.dead,r=gen(Math.imul(o.id+71,613)),seed=r();
 const g=W/2+cam.x,h=V/2+cam.y+V*.008,flat=V/W,rot=(seed-.51)*.85;
 const w=clamp(Math.min(W*1.17,V*1.29),425,1540)*cam.z;
 const ob=orbits.at(-1);
 if(dead){
  const blue=o.hub==='abyss'||o.hub!=='veil'&&o.id%3===0;
  let wisp=blue?'wisp':'ejecta';
  sprite(ctx,wisp,g,h,w*1.15,w*(.70+.15*r()),rot,.34);
  sprite(ctx,wisp,g,h,w*1.02,w*(.61+.13*r()),rot+2.56,.115);
  halo(ctx,g,h,w*.23,blue?'#6bcaf9':'#ff9460',.106);
  if(ob)sprite(ctx,'belt',g,h,ob.rx*2.26*cam.z,ob.ry*2.27*cam.z,ob.rot,.60);
 }else if(ob&&o.cast.length<10){
  const mult=orbits.length>1?2.06:1.99;
  sprite(ctx,'belt',g,h,ob.rx*mult*cam.z,ob.ry*mult*cam.z,ob.rot,.29);
 }
}
function transit(){
 if(tier===2){
  const x=W/2+cam.x,y=V/2+cam.y;
  ctx.lineWidth=.85;
  const orbitColor=focusOrg.dead?'#cfbabb':'#8eb3e2';
  for(const [i,o] of orbits.entries()){
   let a=o.rx*cam.z,b=o.ry*cam.z,ox=o.x*cam.z+x,oy=o.y*cam.z+y;
   ellipse(ctx,ox,oy,a,b,o.rot,orbitColor+'61');
   if(showLinks)ellipse(ctx,ox,oy,a+5,b+4,o.rot,orbitColor+'38',[1,6]);
   ellipse(ctx,ox,oy,a,b,o.rot,orbitColor+'bb',[],2+i,2.17+i);
  }
  if(orbits.length<=1){
   const a=(orbits[0]?.rx||W*.4)*cam.z;
   ellipse(ctx,x,y,a*1.55,a*.75,-.3,orbitColor+'36',[2,9]);
   ellipse(ctx,x,y,a*.52,a*.28,-.3,orbitColor+'42',[1,6]);
  }
  return;
 }
 if(!showLinks)return;
 ctx.lineWidth=.85;
 for(let i=0;i<trails.length;i++){
  const t=trails[i],{a,b,bend}=t;
  const x=(a.sx+b.sx)/2+(a.sy-b.sy)*bend,y=(a.sy+b.sy)/2+(b.sx-a.sx)*bend;
  t.x=x;t.y=y;
  const lit=a===hover||b===hover||inTrip();
  t.off=a.recessed||b.recessed||!!t.relation&&!lit&&(!t.near||!!hover);
  if(t.off)continue;
  let g=ctx.createLinearGradient(a.sx,a.sy,b.sx,b.sy);
  g.addColorStop(0,a.glow+'14');g.addColorStop(.44,a.glow+(lit?'e6':tier===1?'52':'73'));g.addColorStop(.98,b.glow+'33');
  ctx.strokeStyle=g;ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.quadraticCurveTo(x,y,b.sx,b.sy);
  ctx.lineWidth=lit?(inTrip()?1.45:1.25):.85;ctx.setLineDash(lit?[]:[2.5,5]);ctx.stroke();ctx.setLineDash([]);if(inTrip())pathMark(t)
 }
}
function groupLight(n){
 const {sx:x,sy:y,d:w,glow}=n;
 const on=n===hover;
 if(tier===0){
  const pale=glow+(on?'92':'39'),a=[-.3,.35,-.42,-.21,.38,-.52,.076,.12,-.3,.2,-.23][n.i];
  ctx.lineWidth=.8;
  const rx=w*.445,ry=w*(n.i===6?.128:.221);
  if(n.major||on){
   ellipse(ctx,x,y,rx,ry,a,pale,[2,6]);
   ellipse(ctx,x,y,rx+10,ry+5,a,glow+(on?'65':'28'),[],1.27,2.97);
   ellipse(ctx,x,y,rx+10,ry+5,a,glow+(on?'65':'28'),[],4.44,5.83);
   for(let rad of [.085,3.71,4.042,5.98]){
    let dx=rx*Math.cos(rad),dy=ry*Math.sin(rad);
    let px=x+dx*Math.cos(a)-dy*Math.sin(a),py=y+dy*Math.cos(a)+dx*Math.sin(a);
    halo(ctx,px,py,6.5,glow,.56);ctx.fillStyle='#f4fcff';ctx.beginPath();ctx.arc(px,py,1.23,0,TAU);ctx.fill()
   }
  }
  sprite(ctx,n.key,x,y,w,w*.75,0,.99);
  if(n.major||on)sprite(ctx,n.key,x,y,w,w*.75,0,on?.58:.21);
  if(n.key!=='abyss'){halo(ctx,x,y,w*.092,glow,.38)}
 }else if(tier===1){
  let dark=n.item.dead,idx=n.i;
  ctx.lineWidth=.95;
  const u=n.hue;
  if(idx<16||on)ellipse(ctx,x,y,w*.428,w*.223,n.angle,u+(on?'ae':'50'),dark?[2,4]:[]);
  if(idx<8||on)ellipse(ctx,x,y,w*.477,w*.318,n.angle+.35,u+(on?'82':'36'),[1,4]);
  if(dark){
   const veil=hazy(n.item.hub),disc=n.art==='horizon',shell=n.art==='wisp'||n.art==='ejecta';
   const spin=n.angle+(n.item.id%5-2)*(disc?.06:n.art==='wings'?.17:.35);
   const scale=disc?1.23:shell?1.43:n.art==='iris'?1.14:n.art==='wings'?1.05:1.17;
   if(veil)sprite(ctx,n.item.hub,x,y,w*1.61,w*1.16,-n.angle,disc?.52:.66);
   else if(!disc)sprite(ctx,n.art==='iris'?'india':n.art==='wings'?'south':n.art==='ashes'?'orbit':'asia',x,y,w*.85,w*.5,spin-.43,.17);
   if(shell)sprite(ctx,n.art==='wisp'?'veil':'ashes',x-w*.064,y,w*1.28,w*.78,.72+spin,.62);
   if(disc){
    ctx.save();ctx.globalCompositeOperation='source-over';ctx.fillStyle='#030512';ctx.beginPath();ctx.arc(x,y,w*scale*.071,0,TAU);ctx.fill();ctx.restore();
   }
   sprite(ctx,n.art,x,y,w*scale,w*scale*(shell?.61:.75),spin,disc?1:veil?.90:.98);
   if(!disc){
    let rad=Math.max(3.6,w*(n.art==='wings'?.050:n.art==='iris'?.069:.061));
    ctx.save();ctx.globalCompositeOperation='source-over';ctx.beginPath();ctx.arc(x,y,rad,0,TAU);ctx.fillStyle='#030511';ctx.fill();ctx.restore();
    sprite(ctx,['ember','obsidian','magma','cinder','slate'][n.item.id%5],x,y,rad*3.61,rad*3.61,n.angle,.78);
    ellipse(ctx,x,y,rad,rad,0,u+'9a',[],3.1+n.angle,5.85+n.angle);
   }
  }else{
   sprite(ctx,n.art,x,y,w,w*.75,n.angle,.91);
   halo(ctx,x,y,w*.27,u,.22);
   let sz=Math.max(7,w*(idx<5?.235:.187));
   sprite(ctx,n.item.id%3===0?'sol':n.item.id%3===1?'nova':'rose',x,y,sz,sz);
  }
  let count=clamp(n.item.cast.length,1,6);
  for(let i=0;i<count;i++){
   let r=(i/count)*TAU+.15,dx=w*.428*Math.cos(r),dy=w*.223*Math.sin(r);
   let px=x+dx*Math.cos(n.angle)-dy*Math.sin(n.angle),py=y+dy*Math.cos(n.angle)+dx*Math.sin(n.angle);
   halo(ctx,px,py,5,u,.65);ctx.fillStyle=u;ctx.beginPath();ctx.arc(px,py,1.5,0,TAU);ctx.fill();
  }
 }else{
  if(n.old||!n.sun){
   if(n.old){
    ellipse(ctx,x,y,w*.34,w*.34,0,glow+'50',[1.5,4]);
    if('!^'.includes(n.kind)){
     ctx.lineWidth=1.12;ellipse(ctx,x,y,w*.369,w*.369,0,glow+'a9',[],3.09,5.68);
     ellipse(ctx,x,y,w*.369,w*.369,0,glow+'ae',[],.21,1.03);
     ctx.lineWidth=.85;
    }
   }
   // Occlude the background behind the solid part of the sphere.
   ctx.globalCompositeOperation='source-over';ctx.beginPath();ctx.arc(x,y,w*(n.art==='gas'?.19:.265),0,TAU);ctx.fillStyle='#000';ctx.fill();ctx.globalCompositeOperation='lighter';
  }else{
   halo(ctx,x,y,w*.55,glow,.106);
   ellipse(ctx,x,y,w*.226,w*.226,0,glow+'55',[1,6])
  }
  sprite(ctx,n.art,x,y,w,w,n.tilt);
  if(n.sun&&n.major){
   // The photosphere is opaque. The outer corona still adds light to the surrounding dust.
   ctx.save();ctx.globalCompositeOperation='source-over';ctx.beginPath();ctx.arc(x,y,w*.128,0,TAU);ctx.clip();sprite(ctx,n.art,x,y,w,w);ctx.restore();
  }
 }
 if(on){
  let r=n.hit*.52;
  ctx.lineWidth=1.3;
  for(let i=0;i<4;i++){let ang=TAU*(i+.5)/4;ellipse(ctx,x,y,r,r,0,'#e6faff',[],ang-.23,ang+.23)}
  halo(ctx,x,y,r*1.7,n.glow,.076)
 }
}
// Store measured controls in local canvas coordinates once per HUD layout.
let protectedAreas=[];
function measureControls(){
 protectedAreas=[];
 if(tier!==1||inTrip())return;
 const b=stage.getBoundingClientRect();
 for(const el of all('#chud>*,#zoom>*,#lower>*')){
  const r=el.getBoundingClientRect();if(r.width<1||r.height<1)continue;
  protectedAreas.push({x:r.x-b.x-8,x2:r.right-b.x+8,y:r.y-b.y-5,y2:r.bottom-b.y+5})
 }
}
function spatial(){
 const rects=[];
 const tiny=tier===2&&(W<660||V<530);
 const crowded=tier===2&&nodes.length>15;
 document.body.toggleAttribute('data-busy-orbit',crowded);
 const panelTop=cruise?78:small?53:75;
 const panelBottom=small?44:67;
 document.body.toggleAttribute('data-tiny',tiny);
 const projected=nodes.map(n=>{
  let d=n.w*cam.z;
  return {n,x:W/2+cam.x+n.x*cam.z,y:V/2+cam.y+n.y*cam.z,r:Math.max(8,d*(tier===1?.186:n.sun?.17:n.art==='gas'?.29:.27))};
 });
 for(let n of nodes){
  let x=W/2+cam.x+n.x*cam.z,y=V/2+cam.y+n.y*cam.z;
  let d=n.w*(tier===0?Math.pow(cam.z,.91):cam.z);
  if(tier===2&&W<670)d=Math.max(d,n.sun?69:n.art==='gas'?42:38);
  if(tier===1&&cam.z<.5)d=Math.max(22,d);
  n.d=d;n.sx=x;n.sy=y;
  n.visible=x+d*.68>=0&&y+d*.65>=0&&x-d*.68<W&&y-d*.65<V;
  n.hit=clamp(d*(!tier?n.major?.377:.452:tier===1?.55:n.sun?.41:.65),tier===2?36:46,tier===0?(tall?142:248):173);
  let el=n.el;
  if(tier===1&&!inTrip()){
   n.recessed=protectedAreas.some(r=>x>r.x&&x<r.x2&&y>r.y&&y<r.y2);
   if(n.recessed){el.hidden=true;el.tabIndex=-1;n.labelOn=false;n.caption.hidden=true;continue}
  }
  if(!n.visible){el.hidden=true;el.tabIndex=-1;continue}
  el.hidden=false;el.tabIndex=0;
  let side=n.hit,hw=side/2,lh=d/n.w*n.cap,top=hw+Math.max(14,lh);
  el.style.width=el.style.height=side+'px';el.style.transform='translate3d('+(x-hw).toFixed(2)+'px,'+(y-hw).toFixed(2)+'px,0)';
  el.style.zIndex=n===hover?'9':String(3+(n.major?2:0));
  let topY=y+Math.max(14,lh);
  if(tier&&n.caption){
   let cn=(tier===1?(n.major?16.7:14.2):tiny?(n.major?13:11.2):n.major?17:14.4);
   let w=n.label.split('').reduce((t,e)=>t+(e.charCodeAt(0)>255?cn:cn*.563),0)+14;
   let h=tier===1?n.lh||26:tiny?17:45;
   let bx=Math.max(tiny?27:56,Math.min(192,w-(tiny?7:0)))/2,lower=topY+h;
   if(tier===1&&n.lw)bx=n.lw/2+1;
   const clear=(topY,lower)=>!rects.some(r=>r.x-r.bx<x+bx&&r.x+r.bx>x-bx&&r.y<lower&&r.y2>topY)
     &&!projected.some(p=>p.n!==n&&p.x-p.r<x+bx&&p.x+p.r>x-bx&&p.y-p.r<lower&&p.y+p.r>topY);
   let show=clear(topY,lower);
   if(tier===2){
    const room=topY=>topY>(x<(small?Math.min(W*.69,274):Math.min(W*.68,362))||x>W-65||cruise?panelTop:7)
     && topY+h<V-panelBottom && x-bx>2 && x+bx<W-2
     && !(x+bx>W-77&&topY+h>V-214&&!small);
    const gap=tiny?Math.max(11,Math.min(lh,d*(n.sun?.18:.32))):Math.max(13.5,lh);
    let lineLost=false;
    const tryPos=()=>{
     // Reserve the actual projected star and the nav controls on both sides.
     for(const requested of [y+gap,y-gap-h]){
      if(room(requested)&&clear(requested,requested+h)){
       top=hw+requested-y;topY=requested;lower=requested+h;return true;
      }
     }
     return false
    };
    show=tryPos();
    if(!show&&!tiny&&!n.major){
     h=25;lineLost=true;show=tryPos()
    }
    n.caption.classList.toggle('short',lineLost&&hover!==n);
    if(!show&&n.major&&y>35&&y+gap+h<V-42&&clear(y+gap,y+gap+h)){
     top=hw+gap;topY=y+gap;lower=topY+h;show=true
    }
    if(!show&&hover===n&&y>V*.65)top=hw-gap-h;
   }
   if(tier===1&&!inTrip()){
    // Name tags must not run through the mini-map, breadcrumbs, or zoom bar.
    const room=ty=>ty>=7&&ty+h<V-(small?52:72)&&x-bx>4&&x+bx<W-4&&
     !protectedAreas.some(r=>x+bx>r.x&&x-bx<r.x2&&ty+h>r.y&&ty<r.y2);
    const y2=y-Math.max(13,lh)-h,anchor=x;
    show=false;
    if(!n.recessed&&y>6&&y<V-(small?44:66)){
     const shifts=n.arranged?[0,4,-4,8,-8,12,-12,16,-16]:[0,5,-5,10,-10];
     for(const dy of [topY,y2]){
      for(const dx of shifts){
       x=anchor+dx;
       if(!room(dy)||!clear(dy,dy+h))continue;
       topY=dy;lower=dy+h;top=hw+dy-y;show=true;break
      }
      if(show)break
     }
    }
    n.caption.style.marginLeft=show?(x-anchor)+'px':'';
   }
   n.labelOn=inTrip()||show||(tier===2&&n===hover);
   if(n.labelOn)rects.push({x,bx,y:topY,y2:lower});
  }else n.labelOn=true;
  n.caption.style.top=top.toFixed(2)+'px';n.caption.hidden=!n.labelOn;
 }
}
function draw(){
 if(!W||section!=='map'||!nodes.length)return;
 spatial();skyPaint();transit();ctx.globalCompositeOperation='lighter';
 const list=hover?nodes.filter(n=>n!==hover).concat(hover):nodes;
 for(let n of list)if(n.visible&&!n.recessed)groupLight(n);

 ctx.globalCompositeOperation='source-over';dirty=false;
 if($('ratio'))$('ratio').textContent=Math.round(cam.z*100)+'%';
 const offset=qs('.locator rect.window');
 if(offset){const a=locateSize();let w=W/cam.z*a.scale,b=V/cam.z*a.scale;offset.setAttribute('x',a.width/2-cam.x/cam.z*a.scale-w/2);offset.setAttribute('y',a.height/2-cam.y/cam.z*a.scale-b/2);offset.setAttribute('width',w);offset.setAttribute('height',b)}
}
function twinkle(t){
 fx.clearRect(0,0,W,V);fx.globalCompositeOperation='lighter';
 for(let p of particles){
  let a=(Math.sin(t*p.spd+p.r)+1)/2;
  let x=(p.x*W+cam.x*p.s*.14+(motion()?pointerX:0)*p.s*12)%W,y=(p.y*V+cam.y*p.s*.14+(motion()?pointerY:0)*p.s*10)%V;
  if(x<0)x+=W;if(y<0)y+=V;
  let r=p.s*(.66+a*.36);
  if(p.bright&&r>.62){halo(fx,x,y,r*9,p.c,.26);fx.lineWidth=.55;fx.strokeStyle=p.c+'9d';fx.beginPath();starPath(x,y,r*3.51,fx);fx.stroke()}
  fx.fillStyle=p.c;fx.globalAlpha=.23+.6*a;fx.beginPath();fx.arc(x,y,r,0,TAU);fx.fill()
 }
 fx.globalAlpha=1;
 if(showLinks&&tier!==2)for(let i=0;i<trails.length;i++){
  if(trails[i].off||tier===1&&!inTrip()&&i%4!==0&&!hover)continue;
  let {a,b,x,y}=trails[i],q=(t*(inTrip()?.132:.042)+i*.618)%1,u=1-q;
  let sx=u*u*a.sx+2*u*q*x+q*q*b.sx,sy=u*u*a.sy+2*u*q*y+q*q*b.sy;
  if(sx<0||sy<0||sx>W||sy>V)continue;
  halo(fx,sx,sy,inTrip()?8:4,a.glow,inTrip()?.92:.58);fx.fillStyle='#d4edffda';fx.beginPath();fx.arc(sx,sy,1.1,0,TAU);fx.fill();
 }
 for(const n of nodes){
  if(!n.visible||n.recessed||!n.sun&&tier===2||n.key==='abyss'||tier===1&&n.item.dead)continue;
  let a=.5+.5*Math.sin(t*.86+n.seed%31);
  halo(fx,n.sx,n.sy,n.d*(tier===0?.095:.175),n.glow,.072+a*.158);
 }
}
function runScene(now){
 frame=requestAnimationFrame(runScene);
 if(section!=='map'||spot.open||detail.open||document.hidden)return;
 if(!dirty&&!fly&&(!motion()||now-prior<42))return;
 clock+=motion()?Math.min(70,now-prior)*.001:0;prior=now;
 if(fly){
  let s=clamp((now-fly.start)/fly.time,0,1),k=1-(1-s)**3;
  for(const p of ['x','y','z'])cam[p]=fly.from[p]*(1-k)+fly.to[p]*k;
  if(s>=1)fly=null;limitCamera();dirty=true;
 }
 if(dirty)draw();twinkle(clock);
}
function locateSize(){
 let {x,y}=bounds(),width=138,height=75;
 return {width,height,scale:Math.min(124/Math.max(2*x,100),63/Math.max(2*y,100))}
}
function locator(){
 const a=locateSize();
 return '<button class="locator" aria-label="微缩星图，点选平移"><svg width="138" height="75" viewBox="0 0 138 75">'+
 nodes.map(n=>'<circle cx="'+(69+n.x*a.scale)+'" cy="'+(37.5+n.y*a.scale)+'" r="'+(n.major?1.85:1.1)+'" fill="'+n.glow+'"/>').join('')+
 '<rect class="window" fill="#98ceff1c" stroke="#9edaff" stroke-width=".7" rx="2"/></svg></button>'
}
function legend(keys){
 const standard='<button class="legend" data-action="help" aria-label="查看星图图例">'+keys.map(([l,c,k])=>'<span><i class="'+(k||'')+'" style="color:'+c+'"></i>'+l+'</span>').join('')+'</button>';
 if(tier!==2)return standard;
 const counts=families.map((_,i)=>focusOrg.cast.filter(c=>family(c)===String(i)).length);
 if(counts.filter(Boolean).length<2)return standard;
 const entry=(id,label,color,key,count)=>{
  let desc=(id===''?'查看全部人物':'只看'+label)+' · '+count+' 位';
  return '<button data-action="lens" data-id="'+id+'" aria-pressed="'+(lens===id)+'" aria-label="'+desc+'" title="'+desc+'">'+(color?'<i class="'+(key||'')+'" style="color:'+color+'"></i>':'')+label+'<small>'+count+'</small></button>'
 };
 return '<div class="legend filtersky" role="group" aria-label="按星体类型筛选图上人物">'+entry('','全部','','',focusOrg.cast.length)+keys.map(([l,c,k],i)=>counts[i]?entry(String(i),l,c,k,counts[i]):'').join('')+'</div>'
}
function setHUD(){
 const bc=(h,label)=>'<a href="'+h+'">'+E(label)+'</a>';
 $('atlas').dataset.voyage=inTrip()?'overview':cruise?'stop':'';
 $('chud').innerHTML=moment?timeContext():cruise?journeyNav():tier?
 '<div class="path">'+ib('back','back','返回上一层')+bc('#map','全域星图')+icon('right',13)+(tier===1?'<b>'+E(focusHub.name)+'</b>':bc(hrefH(focusHub),focusHub.name)+icon('right',13)+'<b>'+E(focusOrg.name)+'</b>')+'</div>'+
 (tier===1?'<div class="hubActions">'+ib('scan','menu','星系机构索引')+'<button data-action="scan">'+focusHub.orgs.length+' 家机构</button><i></i><button data-action="open-directory">目录浏览 '+icon('jump',13)+'</button></div>':''):
 '<div class="maptitle">全域星图<button class="lanes" aria-label="主题航线" data-action="journeys">'+icon('trail',15)+' <span><span class="extendedTitle">主题</span>航线</span></button><a class="lanes enterEra" aria-label="历史年表" href="'+eraHref()+'">'+icon('time',15)+' <span><span class="extendedTitle">历史</span>年表</span></a></div><div class="counts"><span><b>'+H.length+'</b> 星系</span><i></i><span><b>'+O.length+'</b> 机构</span><i></i><span><b>'+P.length+'</b> 人物</span></div>';
 $('zoom').innerHTML=(tier===1&&nodes.length>20?locator():'')+'<div class="glass">'+ib('reset','target','复位视角 · 0')+'</div><div class="glass">'+ib('in','plus','放大 · +')+'<button id="ratio" title="适配全图" aria-label="适配全图" data-action="fit">'+Math.round(cam.z*100)+'%</button>'+ib('out','minus','缩小 · −')+'</div>';
 const guides=[['hand','拖动平移'],['mouse','滚轮缩放'],['cursor',tier===0?'点击进入星系':'点击查看档案']];
 const keys=tier===2?[['恒星','#ffca7c'],['行星','#8cd5ff'],['历史星','#bbbcca','old'],['伴星','#6dd9c5']]:tier===1?[['在营与延续','#91ccfa'],['停运与清算','#dfb098','old']]:[['产业星系','#8ed5ff'],['迷雾星系','#f197c8','mist'],['遗迹星系','#e4b490','old']];
 $('lower').innerHTML=legend(keys)+
 (inTrip()?tripCta():tier!==2?'<div class="guide">'+guides.map(([g,l])=>'<span>'+icon(g,15)+l+'</span>').join('')+'</div>':'')+
 '<div class="actions">'+ib('links','trail',showLinks?'隐藏航线':'显示航线')+ib('motion',muted?'play':'pause',muted?'播放星光':'暂停星光')+(document.fullscreenEnabled?ib('expand',document.fullscreenElement?'shrink':'expand',document.fullscreenElement?'退出全屏':'进入全屏'):'')+'</div>';
 if(!showLinks)qs('[data-action=links]').classList.add('off');
 measureControls();
 dirty=true;
}
