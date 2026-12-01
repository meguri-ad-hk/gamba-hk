
// GAMBA directional reveal: one independent entrance per content group.
(()=>{
 const mq=matchMedia('(prefers-reduced-motion: reduce)');
 if(mq.matches||!('IntersectionObserver' in window))return;
 const groups=document.querySelector(".detail-hero-grid")?[[".detail-kicker", "fade", 0, false], [".detail-hero-grid > :first-child", "up", 0, false], [".detail-hero-grid > :nth-child(2)", "right", 1, false], [".detail-deliver .detail-heading", "up", 0, false], [".deliver-grid > article", "up", 0, true], [".detail-specialist-grid > *", "right", 0, true], [".detail-explore .detail-heading", "fade", 0, false], [".explore-list", "fade", 1, false], [".contact-copy", "up", 0, false], [".enquiry", "up", 1, false]]:[[".approach h2", "fade", 0, false], [".three-r", "right", 0, false], [".clients-head", "fade", 0, false], [".services-intro h2", "up", 0, false], [".specialists-heading", "fade", 0, false], [".specialists-grid > :first-child", "left", 0, false], [".specialists-grid > :nth-child(2)", "right", 1, false], [".contact-copy", "up", 0, false], [".enquiry", "up", 1, false]];
 const targets=[];
 for(const [selector,direction,offset,stagger] of groups){document.querySelectorAll(selector).forEach((el,i)=>{el.dataset.gm=direction;el.style.setProperty('--gm-order',Math.min(2,offset+(stagger?i:0)));targets.push(el)})}
 const show=el=>{el.classList.add('gm-seen');observer.unobserve(el)};
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)show(e.target)}),{threshold:0,rootMargin:'0px 0px -20% 0px'});
 targets.forEach(el=>{observer.observe(el);el.addEventListener('focusin',()=>show(el),{once:true})});
 document.documentElement.classList.add('gm-ready');
 const sync=()=>targets.forEach(el=>{const r=el.getBoundingClientRect();if(r.bottom<=0)show(el)});
 sync();window.addEventListener('pageshow',sync);
 mq.addEventListener?.('change',e=>{if(e.matches){targets.forEach(show);document.documentElement.classList.remove('gm-ready')}});
})();
