/* GAMBA Responsive Service Stack v3.0 — intrinsic mobile card sizing; desktop composition unchanged. */
(()=>{'use strict';
const stage=document.querySelector('.service-stage'),zone=document.querySelector('.stack-zone'),header=document.querySelector('.site-header');if(!stage||!zone||!header)return;
const panels=[...stage.querySelectorAll('.service-panel')],tabs=panels.map(p=>p.querySelector('.service-tab')),mains=panels.map(p=>p.querySelector('.service-panel-main')),buttons=tabs.map(t=>t.querySelector('button')),scopes=[...stage.querySelectorAll('.editorial-scope')],reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:650px)');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));let mode='',position=null,raf=0,layoutRaf=0,available=0,travel=0,head=0,lastLayoutKey='',visibleTabs=6,tabH=0,lastPaint=0,mobileBodies=[];
// Stable small viewport, not transient browser toolbar expansion.
const probe=document.createElement('div');probe.style.cssText='position:fixed;visibility:hidden;pointer-events:none;height:100svh;width:0;top:0';document.body.append(probe);
function viewport(){return probe.offsetHeight||innerHeight}
function state(i,selected,shown,pinned){const p=panels[i],m=mains[i];p.classList.toggle('is-active',selected);p.classList.toggle('is-stuck-current',pinned);buttons[i].setAttribute('aria-expanded',String(shown));m.hidden=!shown;m.inert=!shown||(!selected&&mode==='kinetic');}
const scopeWidths=new WeakMap();
function scopeLayout(force=false){for(const scope of scopes){if(!scope.clientWidth){scopeWidths.delete(scope);continue;}if(!force&&scopeWidths.get(scope)===scope.clientWidth)continue;scopeWidths.set(scope,scope.clientWidth);const spans=[...scope.children];spans.forEach(el=>{el.classList.remove('scope-join','scope-oversize');el.style.marginInlineEnd=''});const width=scope.clientWidth,gap=parseFloat(getComputedStyle(scope).columnGap)||0,w=spans.map(el=>el.getBoundingClientRect().width);spans.forEach(el=>{if(el.scrollWidth>width+1)el.classList.add('scope-oversize')});if(w.length===3&&w.reduce((a,b)=>a+b,0)+2*gap>width+.5){const a=w[0]+w[1]+gap,b=w[1]+w[2]+gap;if(b<=width+.5&&(a>width+.5||Math.abs(w[0]-b)<Math.abs(a-w[2])))spans[0].style.marginInlineEnd=Math.max(0,width-w[0])+'px';}let prev=null;spans.forEach(el=>{const y=el.getBoundingClientRect().top;el.classList.toggle('scope-join',prev!==null&&Math.abs(y-prev)<2);prev=y});}}
// Existing content-first crops, never stretch.
for(const img of stage.querySelectorAll('img[data-crop-src]'))if(img.dataset.cropSrc)img.src=img.dataset.cropSrc;
function schedule(){if(!raf)raf=requestAnimationFrame(paint)}
// A mobile rail is a continuously interpolated window into the six headers.
// Its total height is constant, even while the first and last headers trade places.
function windowStart(i){return Math.max(0,Math.min(panels.length-visibleTabs,i-Math.floor((visibleTabs-1)/2)))}
function mobilePaint(lo,hi,t,chosen,pinned){
 const first=windowStart(lo),next=windowStart(hi);
 // A shared rail count is stable across the scroll sequence; the body budget is not.
 const bodyTotal=(1-t)*mobileBodies[lo]+t*mobileBodies[hi];
 stage.style.setProperty('--stack-stage-height',(visibleTabs*(tabH+1)+bodyTotal+2)+'px');
 const span=(i,start)=>i>=start&&i<start+visibleTabs?1:0;
 panels.forEach((p,i)=>{
  const tabWeight=(1-t)*span(i,first)+t*span(i,next);
  const bodyWeight=i===lo?(lo===hi?1:1-t):i===hi?t:0;
  const collapsed=tabWeight<.0001&&bodyWeight<.0001;
  p.style.setProperty('--tab-share',(tabH*tabWeight)+'px');
  p.style.setProperty('--rail-line',tabWeight+'px');
  p.style.setProperty('--body-share',(mobileBodies[i]*bodyWeight)+'px');
  p.style.setProperty('--body-opacity',String(clamp(bodyWeight*3,0,1)));
  p.style.setProperty('--body-shift','0px');
  p.classList.toggle('stack-outside',collapsed);
  // Partial headers remain visual only; do not expose clipped tap targets.
  buttons[i].inert=tabWeight<.98;
  state(i,i===chosen,bodyWeight>.0001,pinned&&i===chosen);
 });
}
function paint(now=performance.now()){
 raf=0;
 if(mode==='kinetic'){
  const rect=zone.getBoundingClientRect(),target=clamp((head-rect.top)/travel,0,1)*(panels.length-1);
  const dt=lastPaint?Math.min(50,Math.max(1,now-lastPaint)):16.7;lastPaint=now;
  // Keep desktop's approved easing. Mobile uses time-based damping to avoid 60/120Hz differences.
  if(position===null||rect.bottom<0||rect.top>innerHeight)position=target;
  else position+=(target-position)*(mobile.matches?1-Math.exp(-dt/52):.24);
  if(Math.abs(target-position)<.002)position=target;else schedule();
  const lo=Math.floor(position),hi=Math.min(lo+1,panels.length-1),u=clamp((position-lo-.12)/.88,0,1),t=u*u*(3-2*u),chosen=t<.5?lo:hi,pinned=Math.abs(stage.getBoundingClientRect().top-head)<=2&&rect.top<=head+2;
  if(mobile.matches)mobilePaint(lo,hi,t,chosen,pinned);
  else panels.forEach((p,i)=>{p.classList.remove('stack-outside');const weight=i===lo?(lo===hi?1:1-t):i===hi?t:0;p.style.setProperty('--body-share',available*weight+'px');p.style.setProperty('--body-opacity',String(clamp((weight-.15)/.65,0,1)));p.style.setProperty('--body-shift',((1-weight)*12)+'px');state(i,i===chosen,weight>0,pinned&&i===chosen)});
  if(!mobile.matches)scopeLayout();
 }else if(mode==='flow'){
  let current=-1;tabs.forEach((tab,i)=>{const r=tab.getBoundingClientRect(),p=panels[i].getBoundingClientRect();if(Math.abs(r.top-head)<=2&&p.bottom>=head+r.height-2&&p.top<=head+2)current=i});panels.forEach((p,i)=>state(i,true,true,i===current));
 }
}
function setMode(next){panels.forEach((p,i)=>{p.classList.remove('stack-outside');p.style.removeProperty('--tab-share');p.style.removeProperty('--rail-line');p.style.removeProperty('--card-body-height');buttons[i].inert=false;});mode=next;stage.classList.toggle('is-kinetic',next==='kinetic');zone.classList.toggle('is-kinetic-zone',next==='kinetic');stage.classList.toggle('is-flow',next==='flow');stage.classList.add('stack-ready');position=null;lastPaint=0;}
function setup(){layoutRaf=0;const key=[innerWidth,viewport(),header.offsetHeight,reduced.matches,mobile.matches?0:innerHeight].join(':');if(key===lastLayoutKey){schedule();return;}lastLayoutKey=key;head=header.offsetHeight;stage.style.setProperty('--service-header-offset',head+'px');const vh=viewport(),height=vh-head-12;stage.style.setProperty('--stack-stage-height',height+'px');const isMobile=mobile.matches;tabH=mobile.matches?(parseFloat(getComputedStyle(stage).getPropertyValue('--tab'))||46):(tabs[0].offsetHeight||46);available=Math.max(0,height-panels.length*tabH-(panels.length-1)-2);stage.style.setProperty('--body-height',available+'px');
 // Measure complete mobile content at its approved typography and native image ratio.
 let fit=!reduced.matches&&available>=(isMobile?0:235);visibleTabs=panels.length;
 if(isMobile&&!reduced.matches){
  // Measure in natural flow, with the same width, image ratio and content spacing
  // as kinetic mode. The largest card determines how many tabs can safely fit.
  setMode('flow');zone.style.height='auto';
  panels.forEach((p,i)=>{state(i,true,true,false);p.style.removeProperty('--body-share');p.style.removeProperty('--body-opacity');p.style.removeProperty('--body-shift')});
  scopeLayout(true);
  mobileBodies=mains.map(m=>Math.ceil(m.getBoundingClientRect().height));
  const required=Math.max(...mobileBodies);
  visibleTabs=Math.min(panels.length,Math.floor((height-required-2)/(tabH+1)));
  fit=visibleTabs>=1;
 }
 if(fit&&!isMobile){setMode('kinetic');for(let i=0;i<panels.length;i++){state(i,true,true,false);panels[i].style.setProperty('--body-share',available+'px');}scopeLayout(true);fit=mains.every(m=>{const c=m.querySelector('.service-copy'),p=getComputedStyle(m);const room=available-parseFloat(p.paddingTop)-parseFloat(p.paddingBottom);return c.offsetHeight<=room+1&&c.scrollWidth<=c.clientWidth+1;});}
 if(fit){setMode('kinetic');const step=Math.max(260,Math.round((vh-head)*.72));
 travel=isMobile?step*(panels.length-1):Math.max(360,Math.round((innerHeight-head)*.72))*(panels.length-1)+vh-innerHeight;
 if(isMobile){
  panels.forEach((p,i)=>p.style.setProperty('--card-body-height',mobileBodies[i]+'px'));
  // Keep scroll distance independent of changing stage height. End the zone at
  // the final intrinsic card, so there is no extra empty scroll after the rail.
  const finalStage=visibleTabs*(tabH+1)+mobileBodies[mobileBodies.length-1]+2;
  zone.style.height=(travel+finalStage+1)+'px';
 }else{
  zone.style.height=`calc(100svh + ${Math.max(360,Math.round((innerHeight-head)*.72))*(panels.length-1)}px)`;
  travel=Math.max(1,zone.offsetHeight-innerHeight);
 }
 paint();}else{setMode('flow');zone.style.height='auto';panels.forEach((p,i)=>{p.style.removeProperty('--body-share');p.style.removeProperty('--body-opacity');p.style.removeProperty('--body-shift');state(i,true,true,false)});scopeLayout();paint();}}
function queueLayout(){if(!layoutRaf)layoutRaf=requestAnimationFrame(setup)}
buttons.forEach((button,i)=>button.addEventListener('click',()=>{const top=mode==='kinetic'?zone.getBoundingClientRect().top+scrollY-head+travel*i/(panels.length-1):panels[i].getBoundingClientRect().top+scrollY-head;window.scrollTo({top,behavior:reduced.matches?'auto':'smooth'})}));
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',queueLayout,{passive:true});reduced.addEventListener?.('change',queueLayout);if(document.fonts)document.fonts.ready.then(()=>{lastLayoutKey='';queueLayout()});if('ResizeObserver'in window)new ResizeObserver(queueLayout).observe(header);setup();if(document.readyState!=='complete')window.addEventListener('load',()=>{if(mobile.matches){lastLayoutKey='';queueLayout()}},{once:true});
})();
