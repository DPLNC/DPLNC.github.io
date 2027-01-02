'use strict';
// Adds only two product-detail links. The showroom renderer, catalogue and enquiry basket are untouched.
(()=>{
 const panel=document.getElementById('panel');if(!panel)return;
 function addLinks(){
  const h=location.hash.match(/^#([A-Z]+-\d{2})-spec$/);const article=panel.querySelector('article');
  if(!h||!article||!article.querySelector('#viewBag')||article.querySelector('[data-design-bridge]'))return;
  const code=h[1],row=document.createElement('div');row.className='actions';row.dataset.designBridge='1';
  for(const [label,url] of [['설계 자료 / CAD','design.html?product='+encodeURIComponent(code)],['이 제품 견적 요청','quote.html?product='+encodeURIComponent(code)+'&from=showroom']]){
   const a=document.createElement('a');a.href=url;a.textContent=label;a.style.cssText='display:inline-flex;align-items:center;justify-content:center;border:1px solid currentColor;padding:12px 16px;min-height:44px;text-decoration:none;font-size:14px;';row.append(a);
  }
  article.querySelector('#viewBag').parentElement.after(row);
 }
 new MutationObserver(addLinks).observe(panel,{childList:true,subtree:true});window.addEventListener('hashchange',addLinks);addLinks();
})();
