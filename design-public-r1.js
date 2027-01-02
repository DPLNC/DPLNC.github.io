'use strict';
(async()=>{
 const grid=document.querySelector('#catalog'),heldGrid=document.querySelector('#held-catalog'),heldSection=document.querySelector('#held-section');
 const q=document.querySelector('#search'),cat=document.querySelector('#category'),count=document.querySelector('#count');
 const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
 const link=(text,url,cls='btn',download=false)=>{const a=node('a',text,cls);a.href=url;if(download)a.download='';return a};
 const quote=(code,source)=>'quote.html?'+new URLSearchParams({product:code,from:source}).toString();
 const params=new URLSearchParams(location.search);if(params.has('product'))q.value=params.get('product').slice(0,40);
 try{
  const res=await fetch('design-catalog-public-r1.json');if(!res.ok)throw Error();const data=await res.json();
  function card(p){
   const art=node('article','','product');art.id='product-'+p.code;
   const pic=link('', 'product-'+p.code.toLowerCase()+'.html','product-image'),img=node('img');img.src=p.image;img.alt=p.name;img.loading='lazy';pic.append(img);
   art.append(pic,node('div',p.code,'code'),node('h2',p.name),node('p',p.dimensions.join(' × ')+' mm'),node('p',p.material,'material'));
   const actions=node('div','','links'),ready=p.download_status==='ready';
   const feedback=node('div','','download-next');feedback.hidden=true;
   const feedbackText=node('p','다운로드 후 규격이나 수량을 확인해 견적을 요청할 수 있습니다.','subtle');
   const next=link('이 제품으로 견적 요청',quote(p.code,'catalog'),'btn primary');feedback.append(feedbackText,next);
   if(ready){
    for(const [label,url,kind] of [['CAD DXF (삼면도)',p.dxf,'cad'],['A3 PDF',p.pdf,'pdf'],['3D OBJ',p.obj,'obj']]){
     if(!url)continue;
     const a=link(label,url,'btn',true);a.addEventListener('click',()=>{next.href=quote(p.code,kind);feedback.hidden=false;feedbackText.textContent='다운로드 링크를 열었습니다. 규격과 수량을 확인한 뒤 견적을 요청하세요.'});
     actions.append(a);
    }
   }else{art.append(node('p','CAD 공개 보류 · 규격 확인 중','hold-label'))}
   actions.append(link('상세 사양','product-'+p.code.toLowerCase()+'.html'),link('견적 요청',quote(p.code,'catalog'),'btn primary'));art.append(actions,feedback);return art;
  }
  function render(){
   const term=q.value.toLowerCase().trim().replace(/[–—]/g,'-');
   const found=data.filter(p=>(!cat.value||p.code.split('-')[0]===cat.value)&&[p.code,p.name,p.material,p.description].join(' ').toLowerCase().includes(term));
   const ready=found.filter(p=>p.download_status==='ready'),held=found.filter(p=>p.download_status==='held');
   count.textContent='CAD 제공 '+ready.length+'종'+(held.length?' · 검토 중 '+held.length+'종':'');
   grid.replaceChildren(...ready.map(card));heldGrid.replaceChildren(...held.map(card));heldSection.hidden=!held.length;
   if(!found.length)grid.append(node('p','검색 결과가 없습니다.','empty'));
  }
  q.addEventListener('input',render);cat.addEventListener('change',render);render();
  document.querySelector('#bulk-download').addEventListener('click',()=>{document.querySelector('#bulk-quote').hidden=false});
 }catch(e){grid.textContent='자료를 불러오지 못했습니다. 새로고침 후 다시 시도해 주세요.'}
})();
