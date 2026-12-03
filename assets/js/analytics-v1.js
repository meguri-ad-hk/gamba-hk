(() => {
  'use strict';
  const ID = 'G-2XGZJNM6YV';
  const KEY = 'gamba-analytics-consent-v1';
  const production = ['www.gambahk.com', 'gambahk.com'].includes(location.hostname);
  const tc = document.documentElement.lang.toLowerCase().startsWith('zh');
  const copy = tc ? {title:'Cookie 使用設定',body:'我們使用 Google Analytics 分析網站流量及瀏覽情況。只有在你接受後才會啟用分析 Cookie。你可隨時於頁尾修改設定。',accept:'接受',decline:'拒絕'} : {title:'Cookie Preferences',body:'We use Google Analytics to understand website traffic and browsing activity. Analytics cookies are enabled only with your permission. You can change your choice at any time in the footer.',accept:'Accept',decline:'Decline'};
  let choice = null, started = false, opener = null;
  try { const saved = localStorage.getItem(KEY); if (['accepted','declined'].includes(saved)) choice = saved; } catch (_) {}
  window['ga-disable-' + ID] = true;
  const panel = document.createElement('section');
  panel.className = 'gamba-cookie-panel'; panel.hidden = true;
  panel.setAttribute('aria-labelledby','gamba-cookie-title');
  panel.innerHTML = `<h2 id="gamba-cookie-title">${copy.title}</h2><p>${copy.body}</p><div class="gamba-cookie-actions"><button type="button" data-choice="declined">${copy.decline}</button><button type="button" data-choice="accepted">${copy.accept}</button></div>`;
  document.body.append(panel);
  function start() {
    if (!production || choice !== 'accepted' || started) return;
    started = true; window['ga-disable-' + ID] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());
    window.gtag('config',ID,{allow_google_signals:false,allow_ad_personalization_signals:false,send_page_view:true});
    const script = document.createElement('script'); script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.append(script);
  }
  function clearCookies(){
    document.cookie.split(';').map(x=>x.split('=')[0].trim()).filter(x=>/^_ga(?:_|$)/.test(x)).forEach(name=>{
      for(const domain of ['',location.hostname,'.gambahk.com']) document.cookie = name+'=; Max-Age=0; Path=/'+(domain?'; Domain='+domain:'')+'; SameSite=Lax';
    });
  }
  function setChoice(value){
    choice=value; try{localStorage.setItem(KEY,value);}catch(_){}
    panel.hidden=true; document.body.classList.remove('gamba-cookie-open');
    if(value==='accepted') start(); else {
      window['ga-disable-'+ID]=true;
      if(started && window.gtag) window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      if(production) clearCookies();
      if(started){location.reload();return;}
    }
    if(opener){opener.focus();opener=null;}
  }
  function show(trigger){opener=trigger||null;panel.hidden=false;document.body.classList.add('gamba-cookie-open');if(trigger)panel.querySelector('button').focus();}
  panel.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>setChoice(b.dataset.choice)));
  document.querySelectorAll('[data-cookie-preferences]').forEach(b=>b.addEventListener('click',()=>show(b)));
  if(choice==='accepted')start(); else if(choice===null)show();
})();
