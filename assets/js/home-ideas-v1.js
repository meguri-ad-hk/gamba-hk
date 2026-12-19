(()=>{
'use strict';
const header=document.querySelector('.site-header'),menuBtn=document.querySelector('.menu-toggle'),menu=document.getElementById('nav-overlay'),body=document.body,reduced=matchMedia('(prefers-reduced-motion: reduce)');
let prevFocus=null;const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function toggleMenu(open){prevFocus=open?document.activeElement:prevFocus;menu.classList.toggle('is-open',open);menu.inert=!open;menu.setAttribute('aria-hidden',String(!open));menuBtn.setAttribute('aria-expanded',String(open));menuBtn.setAttribute('aria-label',open?(document.documentElement.lang==='zh-HK'?'關閉選單':'Close menu'):(document.documentElement.lang==='zh-HK'?'開啟選單':'Open menu'));header.classList.toggle('menu-is-open',open);body.classList.toggle('is-locked',open);if(open){menu.scrollTop=0;menu.querySelector('a').focus({preventScroll:true});}else(prevFocus||menuBtn).focus();updateHeader()}
document.addEventListener('keydown',e=>{if(e.key!=='Tab'||!menu.classList.contains('is-open'))return;const links=[menuBtn,...menu.querySelectorAll('a[href]')],i=links.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();links.at(-1).focus()}else if(!e.shiftKey&&i===links.length-1){e.preventDefault();menuBtn.focus()}});menuBtn.addEventListener('click',()=>toggleMenu(!menu.classList.contains('is-open')));menu.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>toggleMenu(false)));
// Featured Work: original 16:9 film in a modal, opened by an original-photo portrait teaser.
const modal=document.getElementById('video-modal'),trigger=document.querySelector('.featured-cover'),closeBtn=modal?.querySelector('.video-close'),modalVideo=modal?.querySelector('video');
let modalOpen=false, savedScroll=0;
function openVideo(){if(!modal||modalOpen)return;modalOpen=true;savedScroll=scrollY;modal.inert=false;modal.classList.add('is-open');modal.setAttribute('aria-hidden','false');body.classList.add('is-locked');closeBtn?.focus({preventScroll:true});modalVideo?.play().catch(()=>{});}
function closeVideo(){if(!modalOpen)return;modalOpen=false;modalVideo?.pause();if(modalVideo)modalVideo.currentTime=0;modal.classList.remove('is-open');modal.setAttribute('aria-hidden','true');modal.inert=true;body.classList.remove('is-locked');window.scrollTo({top:savedScroll,behavior:'instant'});trigger?.focus({preventScroll:true});}
trigger?.addEventListener('click',openVideo);closeBtn?.addEventListener('click',closeVideo);modal?.querySelector('.video-backdrop')?.addEventListener('click',closeVideo);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(modalOpen)closeVideo();else if(menu.classList.contains('is-open'))toggleMenu(false)}if(e.key==='Tab'&&modalOpen){const focusables=[closeBtn,modalVideo].filter(Boolean),i=focusables.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();focusables.at(-1)?.focus()}else if(!e.shiftKey&&i===focusables.length-1){e.preventDefault();focusables[0]?.focus()}}});
function updateHeader(){const experience=document.getElementById('experience'),approach=document.getElementById('about');const overOpening=window.scrollY<approach.offsetTop-5;const isDark=experience.getBoundingClientRect().top<=header.offsetHeight*.6&&approach.getBoundingClientRect().top>header.offsetHeight*.6;header.classList.toggle('is-transparent',overOpening&&(innerWidth>650||scrollY<8));header.classList.remove('is-dark')}
const experience=document.getElementById('experience'),frame=document.getElementById('experience-frame'),identity=experience.querySelector('.experience-identity');
function updateReveal(){if(innerWidth<=650)return;if(reduced.matches)return;const rect=experience.getBoundingClientRect(),room=Math.max(1,rect.height-innerHeight);const raw=clamp(-rect.top/room,0,1),t=raw*raw*(3-2*raw),gutter=Math.max(23,Math.min(48,innerWidth*.0335)),finalW=Math.min(1200,innerWidth-2*gutter,Math.max(176,innerHeight-150)*16/9),finalH=finalW*9/16,from=Math.min(260,innerWidth*.30);frame.style.setProperty('--reveal-width',(from+(finalW-from)*t)+'px');frame.style.setProperty('--reveal-height',(from+(finalH-from)*t)+'px');frame.style.setProperty('--reveal-radius',(50*(1-t))+'%');identity.style.opacity=String(1-clamp((t-.10)/.30,0,1))}
let queued=false;function onScroll(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;updateHeader();updateReveal()})}window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',()=>{onScroll()});
// Continuous right-to-left client logo belt, exactly one repeated set.
const marks=[...document.querySelectorAll('.client-mark')],carousel=document.querySelector('.carousel-viewport'),track=document.querySelector('.carousel-track');
let belt=null;const clones=marks.map(m=>{const c=m.cloneNode(true);c.setAttribute('aria-hidden','true');c.inert=true;track.append(c);return c});
function layoutBelt(){belt?.cancel();clones.forEach(c=>c.hidden=reduced.matches);track.classList.toggle('is-static',reduced.matches);if(reduced.matches)return;const distance=clones[0].offsetLeft-marks[0].offsetLeft;if(distance>0&&typeof track.animate==='function')belt=track.animate([{transform:'translateX(0px)'},{transform:`translateX(-${distance}px)`}],{duration:distance/18*1000,iterations:Infinity,easing:'linear'});}
window.addEventListener('resize',layoutBelt);(reduced.addEventListener?reduced.addEventListener.bind(reduced,'change'):reduced.addListener.bind(reduced))(layoutBelt);layoutBelt();window.addEventListener('load',layoutBelt);
const metricEls=[...document.querySelectorAll('.metric-number[data-count]')];
function runMetrics(){if(!metricEls.length||metricEls[0].dataset.done)return;metricEls.forEach(el=>el.dataset.done='1');if(reduced.matches)return;const heading=document.querySelector('.approach-intro h2');heading?.classList.add('gm-seen');const delay=350;setTimeout(()=>{const start=performance.now();function count(now){const p=clamp((now-start)/1050,0,1);metricEls.forEach(el=>el.textContent=Math.round((1-Math.pow(1-p,3))*Number(el.dataset.count)));if(p<1)requestAnimationFrame(count)}requestAnimationFrame(count)},delay)}
if('IntersectionObserver' in window){const metricsObserver=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){runMetrics();metricsObserver.disconnect()}},{threshold:.15,rootMargin:'0px 0px -12% 0px'});const target=document.querySelector('.philosophy-metrics');if(target)metricsObserver.observe(target)}
const form=document.getElementById('enquiry'),status=document.getElementById('form-status');form.addEventListener('submit',async e=>{e.preventDefault();if(!form.reportValidity())return;const btn=form.querySelector('button[type=submit]');btn.disabled=true;status.textContent=(document.documentElement.lang==='zh-HK'?'正在提交查詢…':'Sending enquiry…');try{const r=await fetch(form.action,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}});if(!r.ok)throw Error(String(r.status));status.textContent=(document.documentElement.lang==='zh-HK'?'感謝您的查詢，資料已成功提交。':'Thank you. Your enquiry has been submitted.');form.reset()}catch(e){status.textContent=(document.documentElement.lang==='zh-HK'?'未能確認提交結果，請重試或透過 WhatsApp 聯絡我們。':'We could not confirm submission. Please try again or reach us on WhatsApp.')}finally{btn.disabled=false}});
const swap=document.querySelector('.media-swap'),swapBtn=swap.querySelector('.media-toggle');swapBtn?.addEventListener('click',()=>{const on=swap.classList.toggle('is-alternate');swapBtn.setAttribute('aria-pressed',String(on))});
updateHeader();updateReveal();window.addEventListener('load',()=>{onScroll()});
})();




// GAMBA opening signature + 3R Motion Identity. Runs independently of service / FHJ.
(()=>{
 'use strict';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),zh=document.documentElement.lang==='zh-HK';
 // Layout is visible by default. Animate existing logo and canvas without gating navigation.
 function opening(){
  if(reduce.matches||scrollY>12||location.hash||!Element.prototype.animate)return;
  const logo=document.querySelector('.site-header .brand img'),hero=document.querySelector('.hero-grid'),field=document.querySelector('.opening-glow-field');
  if(!logo||!hero||!field||!logo.complete||!logo.naturalWidth)return;
  const r=logo.getBoundingClientRect(),clone=logo.cloneNode(true),root=document.documentElement;
  if(!r.width)return;
  clone.className='motion-opening-logo';clone.alt='';clone.setAttribute('aria-hidden','true');
  Object.assign(clone.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  document.body.append(clone);root.classList.add('motion-intro');
  const dx=innerWidth/2-r.left-r.width/2,dy=innerHeight*.45-r.top-r.height/2,scale=Math.min(2.7,innerWidth*.35/r.width);
  const easing='cubic-bezier(.22,1,.36,1)',animations=[];
  function animate(el,frames,options){if(el)animations.push(el.animate(frames,{fill:'both',...options}))}
  animate(clone,[{transform:'translate('+dx+'px,'+dy+'px) scale('+scale*.92+')',opacity:0,offset:0},{transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')',opacity:1,offset:.17},{transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')',opacity:1,offset:.68},{transform:'translate(0,0) scale(1)',opacity:1,offset:1}],{duration:1700,easing:'ease-in-out'});
  const targets=[hero.querySelector('.hero-eyebrow'),hero.querySelector('.art-title-lockup'),hero.querySelector('.hero-bottom')];
  targets.forEach((el,i)=>animate(el,[{opacity:0,transform:'translateY(17px)'},{opacity:1,transform:'translateY(0)'}],{duration:650,delay:1175+i*90,easing}));
  const menu=document.querySelector('.site-header .menu-toggle');
  animate(menu,[{opacity:0},{opacity:1}],{duration:350,delay:1380,easing});
  let done=false;
  function finish(){if(done)return;done=true;animations.forEach(a=>a.cancel());clone.remove();root.classList.remove('motion-intro');['wheel','touchstart','pointerdown','keydown','resize','scroll'].forEach(ev=>window.removeEventListener(ev,finish));reduce.removeEventListener?.('change',finish)}
  ['wheel','touchstart','pointerdown','keydown','resize','scroll'].forEach(ev=>window.addEventListener(ev,finish,{once:true,passive:true}));
  reduce.addEventListener?.('change',finish);setTimeout(finish,2050);
 }
 const brand=document.querySelector('.site-header .brand img');
 if(brand?.complete)opening();else brand?.addEventListener('load',opening,{once:true});

 // 3R: retain approved original text as static accessible content; one visual term at a time.
 // Continuous roll while visible; stop offscreen or with reduced motion.
 const parent=document.querySelector('.philosophy-principles'),original=parent?.querySelector('.three-r');
 if(!parent||!original||!('IntersectionObserver'in window)||!Element.prototype.animate)return;
 const terms=[...original.querySelectorAll('article')].map(a=>({word:a.querySelector('h3').textContent.trim(),description:a.querySelector('p').innerHTML}));
 if(terms.length!==3)return;
 const component=document.createElement('div');component.className='r-module';component.setAttribute('aria-hidden','true');
 const stage=document.createElement('div');stage.className='r-stage';component.append(stage);
 const slides=terms.map(t=>{const el=document.createElement('div');el.className='r-slide';el.innerHTML='<div class="r-word-mask"><strong class="r-word" lang="en"></strong></div><p class="r-description">'+t.description+'</p>';el.querySelector('strong').textContent=t.word;stage.append(el);return el});
 let current=0,timers=[],animations=[],generation=0,visible=false;
 function show(index){current=index;slides.forEach((s,i)=>s.classList.toggle('is-current',i===index))}
 function stop(){generation++;timers.forEach(clearTimeout);timers=[];animations.forEach(a=>a.cancel());animations=[]}
 function animate(el,frames,options){const a=el.animate(frames,{fill:'both',...options});animations.push(a);return a}
 async function transition(index,token){
   if(token!==generation||!visible||reduce.matches||document.hidden)return;
   const previous=slides[current],next=slides[index],word=previous.querySelector('.r-word'),description=previous.querySelector('.r-description');
   const out=[animate(word,[{transform:'translateY(0)',opacity:1},{transform:'translateY(-105%)',opacity:0}],{duration:200,easing:'cubic-bezier(.4,0,.4,1)'}),animate(description,[{opacity:1},{opacity:0}],{duration:190,easing:'ease-in'})];
   await Promise.allSettled(out.map(a=>a.finished));
   if(token!==generation||!visible||reduce.matches||document.hidden)return;
   // Hide the previous term before introducing the next: never cross-compose letters.
   show(index);out.forEach(a=>a.cancel());
   const incoming=[animate(next.querySelector('.r-word'),[{transform:'translateY(105%)',opacity:0},{transform:'translateY(0)',opacity:1}],{duration:300,easing:'cubic-bezier(.22,1,.36,1)'}),animate(next.querySelector('.r-description'),[{opacity:0},{opacity:1}],{duration:300,easing:'ease-out'})];
   await Promise.allSettled(incoming.map(a=>a.finished));
   if(token===generation)incoming.forEach(a=>a.cancel());
 }
 function play(){
   stop();show(0);
   if(!visible||reduce.matches||document.hidden)return;
   const token=generation;
   function schedule(){timers=[setTimeout(async()=>{timers=[];await transition((current+1)%terms.length,token);animations=[];if(token===generation&&visible&&!reduce.matches&&!document.hidden)schedule()},4000)];} schedule();
 }
 function staticMode(){stop();parent.classList.toggle('r-static',reduce.matches);if(!reduce.matches&&visible)play()}
 parent.append(component);parent.classList.add('kinetic-3r');show(0);staticMode();
 new IntersectionObserver(es=>{
   const entry=es[0];
   if(entry.isIntersecting&&entry.intersectionRatio>=.22&&!visible){visible=true;play()}
   else if((!entry.isIntersecting||entry.intersectionRatio<.22)&&visible){visible=false;stop()}
 },{threshold:.22}).observe(parent);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(visible)play()});
 reduce.addEventListener?.('change',staticMode);
})();


// GAMBA Motion Identity: independent, one-time reveal of content groups only.
(()=>{
 const mq=matchMedia('(prefers-reduced-motion: reduce)');
 if(mq.matches||!('IntersectionObserver' in window))return;
 const groups=[[".approach-intro h2","fade",0],[".kinetic-3r","up",0],[".philosophy-metrics","fade",1],[".clients-head","fade",0],[".services-intro h2","up",0],[".specialists-heading","fade",0],[".specialist-card","up",0,true],[".contact-copy","up",0],[".enquiry","fade",1]];
 const targets=[];
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)show(e.target)}),{threshold:0,rootMargin:'0px 0px -11% 0px'});
 function show(el){el.classList.add('gm-seen');observer.unobserve(el)}
 for(const [selector,direction,offset,stagger] of groups){document.querySelectorAll(selector).forEach((el,i)=>{el.dataset.gm=direction;el.style.setProperty('--gm-order',Math.min(2,offset+(stagger?i:0)));targets.push(el);observer.observe(el);el.addEventListener('focusin',()=>show(el),{once:true})})}
 const sync=()=>targets.forEach(el=>{if(el.getBoundingClientRect().bottom<=0)show(el)});
 sync();document.documentElement.classList.add('gm-ready');
 addEventListener('pageshow',sync);
 mq.addEventListener?.('change',e=>{if(e.matches){targets.forEach(show);document.documentElement.classList.remove('gm-ready')}});
})();
