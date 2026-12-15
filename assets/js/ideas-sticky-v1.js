(()=>{
'use strict';
const root=document.documentElement,stage=document.querySelector('.service-stage'),zone=document.querySelector('.stack-zone'),header=document.querySelector('.site-header');
if(!stage||!zone||!header)return;
const panels=[...stage.querySelectorAll('.service-panel')],tabs=panels.map(p=>p.querySelector('.service-tab'));
const crops=[...stage.querySelectorAll('img[data-crop-src]')].map(img=>({img,original:img.getAttribute('src'),crop:img.dataset.cropSrc}));
const scopes=[...stage.querySelectorAll('.editorial-scope')];
function mode(){const on=root.classList.contains('global-field');crops.forEach(({img,original,crop})=>{const src=on?crop:original;if(img.getAttribute('src')!==src)img.setAttribute('src',src)});}
let queued=false,scopeQueued=false;
function paint(){queued=false;const on=root.classList.contains('global-field'),mobile=stage.classList.contains('is-mobile-stack'),kinetic=stage.classList.contains('is-kinetic');
const h=header.offsetHeight;const r=stage.getBoundingClientRect(),z=zone.getBoundingClientRect(),top=parseFloat(getComputedStyle(stage).top);const pinned=kinetic&&Number.isFinite(top)&&Math.abs(r.top-top)<=2&&z.top<=top+2;
let current=-1;
if(on&&mobile){tabs.forEach((tab,i)=>{const t=tab.getBoundingClientRect(),p=panels[i].getBoundingClientRect();if(Math.abs(t.top-h)<=2&&p.bottom>=h+t.height-2&&p.top<=h+2)current=i;});}
else if(on&&pinned)current=panels.findIndex(p=>p.classList.contains('is-active'));
panels.forEach((p,i)=>p.classList.toggle('is-stuck-current',i===current));}
function schedule(){if(!queued){queued=true;requestAnimationFrame(paint)}}
function layoutScopes(){scopeQueued=false;for(const scope of scopes){const width=scope.clientWidth;if(!width)continue;const spans=[...scope.children];if(!spans.length)continue;
spans.forEach(el=>{el.style.marginInlineEnd='';el.classList.remove('scope-join','scope-oversize')});
const gap=parseFloat(getComputedStyle(scope).columnGap)||0;const widths=spans.map(el=>el.getBoundingClientRect().width);
spans.forEach((el,i)=>{if(el.scrollWidth>width+1)el.classList.add('scope-oversize')});
// Three semantic phrases: choose the less ragged feasible two-line layout.
if(spans.length===3&&widths.reduce((a,b)=>a+b,0)+gap*2>width+.5){const first=widths[0],second=widths[1],third=widths[2];const a=first+second+gap,b=second+third+gap;if(b<=width+.5&&(a>width+.5||Math.abs(first-b)<Math.abs(a-third))){spans[0].style.marginInlineEnd=Math.max(0,width-first)+'px';}}
let prev=null;spans.forEach(el=>{const y=el.getBoundingClientRect().top;el.classList.toggle('scope-join',prev!==null&&Math.abs(y-prev)<2);prev=y});}}
function scheduleScopes(){if(!scopeQueued){scopeQueued=true;requestAnimationFrame(layoutScopes)}}
function measureHeader(){stage.style.setProperty('--service-header-offset',header.offsetHeight+'px');schedule();scheduleScopes()}
new MutationObserver(()=>{mode();measureHeader()}).observe(root,{attributes:true,attributeFilter:['class']});
const mo=new MutationObserver(()=>{schedule();scheduleScopes()});panels.forEach(p=>mo.observe(p,{attributes:true,attributeFilter:['class']}));
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',measureHeader,{passive:true});
if('ResizeObserver'in window){const ro=new ResizeObserver(measureHeader);ro.observe(header);ro.observe(stage);const textRO=new ResizeObserver(scheduleScopes);scopes.forEach(s=>textRO.observe(s));}
if(document.fonts)document.fonts.ready.then(measureHeader);mode();measureHeader();
})();
