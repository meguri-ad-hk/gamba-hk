
(()=>{const root=document.documentElement,stage=document.querySelector('.service-stage'),zone=document.querySelector('.stack-zone'),panels=[...stage.querySelectorAll('.service-panel')],header=document.querySelector('.site-header');
const crops=[...stage.querySelectorAll('img[data-crop-src]')].map(img=>({img,original:img.getAttribute('src'),crop:img.dataset.cropSrc}));
function mode(){const on=root.classList.contains('global-field');crops.forEach(({img,original,crop})=>{const src=on?crop:original;if(img.getAttribute('src')!==src)img.setAttribute('src',src)});}
let queued=false;function paint(){queued=false;const on=root.classList.contains('global-field'),mobile=stage.classList.contains('is-mobile-stack'),kinetic=stage.classList.contains('is-kinetic');const r=stage.getBoundingClientRect(),z=zone.getBoundingClientRect(),top=parseFloat(getComputedStyle(stage).top);const pinned=kinetic&&Number.isFinite(top)&&Math.abs(r.top-top)<=2&&z.top<=top+2;
panels.forEach(panel=>{let current=false;if(on&&mobile){const p=panel.getBoundingClientRect(),t=parseFloat(getComputedStyle(panel).top);current=panel.classList.contains('mobile-current')&&Number.isFinite(t)&&Math.abs(p.top-t)<=2;}else if(on&&pinned){current=panel.classList.contains('is-active')}panel.classList.toggle('is-stuck-current',current)});}
function schedule(){if(!queued){queued=true;requestAnimationFrame(paint)}}
new MutationObserver(()=>{mode();schedule()}).observe(root,{attributes:true,attributeFilter:['class']});
const mo=new MutationObserver(schedule);panels.forEach(p=>mo.observe(p,{attributes:true,attributeFilter:['class']}));
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});if('ResizeObserver'in window){const ro=new ResizeObserver(schedule);ro.observe(stage)}mode();schedule();})();
