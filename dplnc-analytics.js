'use strict';
// DPLNC GA4: basic consent mode. Only allow-listed identifiers/events; never read quote fields.
(() => {
  const ID = 'G-7XB4YZ05TQ';
  const KEY = 'dplnc_analytics_consent_v1';
  const CODES = new Set('P-03 P-04 P-06 P-01 P-02 B-02 B-03 S-01 T-01 L-01 B-01 PL-01 B-04 A-01 F-01 F-02 T-02 T-03 T-04 B-05'.split(' '));
  const READY = new Set([...CODES].filter(c => !['P-03','P-04','B-04'].includes(c)));
  const SOURCES = new Set(['cad','pdf','obj','catalog','showroom','bulk']);
  const ACTIONS = new Set(['email_open','draft_saved','text_copied','selection_saved','phone','email_link']);
  const path = location.pathname.toLowerCase();
  const file = path.split('/').pop() || 'index.html';
  const surface = file === 'index.html' ? 'showroom' : file === 'design.html' ? 'design' : file === 'quote.html' ? 'quote' : file === 'catalog.html' ? 'catalog' : /^product-/.test(file) ? 'product' : 'legal';
  const params = new URLSearchParams(location.search);
  function code(value) {
    const normalized = String(value || '').trim().toUpperCase().replace(/[–—]/g,'-');
    return CODES.has(normalized) ? normalized : '';
  }
  const quoteCode = code(params.get('product'));
  const source = SOURCES.has(params.get('from')) ? params.get('from') : 'direct';
  const productCode = code(file.replace(/^product-/,'').replace(/\.html$/,''));
  const safePath = ['index.html','design.html','quote.html','catalog.html','privacy.html','terms.html'].includes(file) ? (file === 'index.html' ? '/' : '/'+file) : productCode ? '/product-'+productCode.toLowerCase()+'.html' : '/';
  const pageLocation = location.origin + safePath;
  let referrer = '';
  try { const r = new URL(document.referrer); if (/^https?:$/.test(r.protocol)) referrer = r.origin + '/'; } catch {}
  let choice = '';
  try { choice = localStorage.getItem(KEY) || ''; } catch {}
  let active = false, lastProduct = '', lastCatalog = '', banner;
  const permitted = ['www.dplnc.com','dplnc.com','dplnc.github.io'].includes(location.hostname);
  const denied = {analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
  function currentProduct() { return code(document.querySelector('main h1')?.textContent); }
  function send(eventName, fields={}) {
    if (!active || !permitted || window['ga-disable-'+ID]) return;
    const event = {surface, page_location:pageLocation, page_referrer:referrer};
    const c = code(fields.product_code);
    if (c) event.product_code = c;
    else if (fields.product_code === 'ALL_17') event.product_code='ALL_17';
    if (['dxf','pdf','obj_zip','bulk_zip'].includes(fields.asset_type)) event.asset_type=fields.asset_type;
    if (ACTIONS.has(fields.action_type)) event.action_type=fields.action_type;
    if (SOURCES.has(fields.quote_source)||fields.quote_source==='direct') event.quote_source=fields.quote_source;
    window.gtag('event',eventName,event);
  }
  function quoteIntent(action) {
    if (!ACTIONS.has(action)) return;
    send('quote_intent',{product_code:surface==='quote'?quoteCode:'',quote_source:surface==='quote'?source:'showroom',action_type:action});
  }
  window.DPLNCAnalytics = Object.freeze({quoteIntent});
  function productView() {
    if (!active) return;
    const c = surface === 'product' ? productCode : surface === 'showroom' ? currentProduct() : surface==='catalog' ? code(location.hash.slice(1)) : '';
    if (!c || (surface==='catalog'?lastCatalog:lastProduct) === c) return;
    if(surface==='catalog') lastCatalog=c; else lastProduct=c;
    send('product_view',{product_code:c});
  }
  // Serverless site: analytics tag has no access to uploaded quote files or form values.
  function start() {
    if (active || !permitted) return;
    active=true;
    window['ga-disable-'+ID]=false;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments);};
    window.gtag('consent','default',denied);
    window.gtag('consent','update',{...denied,analytics_storage:'granted'});
    window.gtag('set',{allow_google_signals:false,allow_ad_personalization_signals:false,ads_data_redaction:true,page_location:pageLocation,page_referrer:referrer});
    window.gtag('js',new Date());
    window.gtag('config',ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:pageLocation,page_referrer:referrer});
    const script=document.createElement('script');
    script.async=true; script.src='https://www.googletagmanager.com/gtag/js?id='+ID; script.referrerPolicy='origin';
    document.head.append(script);
    send('page_view');
    productView();
    if(surface==='quote') send('quote_start',{product_code:quoteCode,quote_source:source});
  }
  function persist(value) {
    try { localStorage.setItem(KEY,value); } catch {}
    choice=value;
  }
  function clearCookies() {
    try {
      for(const part of document.cookie.split(';')){
        const name=part.trim().split('=')[0];
        if(name==='_ga'||/^_ga_[A-Z0-9]+$/.test(name)){
          for(const domain of ['',location.hostname,'.dplnc.com','.dplnc.github.io']) {
            document.cookie=name+'=; Max-Age=0; Path=/; SameSite=Lax'+(domain?'; Domain='+domain:'');
          }
        }
      }
    } catch {}
  }
  function decide(value) {
    const wasActive=active;
    persist(value);
    banner.hidden=true;
    if(value==='yes') start();
    else {
      active=false;
      window['ga-disable-'+ID]=true;
      clearCookies();
      if(wasActive) location.reload();
    }
  }
  function ui() {
    const el=(tag,txt,cls)=>{const e=document.createElement(tag); if(txt) e.textContent=txt; if(cls)e.className=cls; return e;};
    banner=el('section','','dplnc-consent-banner');banner.id='dplnc-consent-banner';banner.setAttribute('aria-label','방문 통계 동의');banner.hidden=choice==='yes'||choice==='no';
    const message=el('p','서비스 개선을 위해 Google Analytics로 방문·제품 조회·자료 다운로드 통계를 수집해도 될까요? 견적 내용과 첨부 파일은 수집하지 않습니다.');
    const detail=el('a','개인정보처리방침');detail.href='/privacy.html#analytics';message.append(' ',detail);
    const controls=el('div','','dplnc-consent-actions');
    for (const [label,value] of [['허용 안 함','no'],['통계 허용','yes']]){
      const button=el('button',label,value==='yes'?'dplnc-consent-yes':''); button.type='button';
      button.addEventListener('click',()=>decide(value));controls.append(button);
    }
    banner.append(message,controls);document.body.append(banner);
    const settings=el('div','','dplnc-consent-settings');
    const link=el('button','방문 통계 설정');link.type='button';link.setAttribute('aria-controls',banner.id);
    link.addEventListener('click',()=>{banner.hidden=!banner.hidden;if(!banner.hidden)controls.querySelector('button').focus();});
    settings.append(link);
    const footer=document.querySelector('#contact .footer-inner')||document.querySelector('.legal-page article')||document.querySelector('body > footer:last-of-type')||document.body;
    footer.append(settings);
    if(choice==='yes') start();
    else window['ga-disable-'+ID]=true;
  }
  // Listen without preventing any existing click or navigation. No raw href, dynamic text, or filenames are sent.
  document.addEventListener('click',e=>{
    const target=e.target instanceof Element?e.target.closest('a,button'):null;
    if(!target||!active) return;
    if(surface==='showroom'){
      if(target.id==='ask') send('quote_start',{quote_source:'showroom'});
      if(target.id==='mail') quoteIntent('email_open');
      if(target.id==='download') quoteIntent('selection_saved');
      if(target.id==='copy') quoteIntent('text_copied');
      if(target.id==='detail') send('product_detail_view',{product_code:currentProduct()});
    }
    if(target.tagName!=='A')return;
    const raw=target.getAttribute('href')||'';
    if(raw.startsWith('mailto:')){send('contact_click',{action_type:'email_link',product_code:productCode});return;}
    if(raw.startsWith('tel:')){send('contact_click',{action_type:'phone',product_code:productCode||quoteCode});return;}
    let url;try{url=new URL(raw,location.href);}catch{return;}
    if(url.origin!==location.origin)return;
    const name=url.pathname.split('/').pop();
    if(name==='DPLNC-PUBLIC-CAD-17-R1.zip'){send('cad_download',{product_code:'ALL_17',asset_type:'bulk_zip'});return;}
    const m=/^DPLNC-([A-Z]+-\d{2})-(ortho\.dxf|plan\.dxf|spec\.pdf|3D\.zip)$/i.exec(name);
    if(!m||!READY.has(code(m[1])))return;
    const kind=m[2].toLowerCase();
    if(kind.endsWith('.dxf'))send('cad_download',{product_code:code(m[1]),asset_type:'dxf'});
    else if(kind==='spec.pdf')send('spec_download',{product_code:code(m[1]),asset_type:'pdf'});
    else if(kind==='3d.zip')send('model_download',{product_code:code(m[1]),asset_type:'obj_zip'});
  },true);
  if(surface==='showroom'){
    const title=document.querySelector('main h1');
    if(title)new MutationObserver(productView).observe(title,{childList:true,characterData:true,subtree:true});
  }
  if(surface==='catalog')window.addEventListener('hashchange',productView);
  ui();
})();
