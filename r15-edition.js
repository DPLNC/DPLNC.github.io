const groups=[["가든 돔", [["field071.webp", "정원 전경"], ["field080.webp", "데크와 출입구"], ["field082.webp", "내부 좌석"], ["field046.webp", "프레임 가조립"]]], ["공원 쉼터", [["built205.webp", "쉼터와 산책로"], ["built206.webp", "측면 진입로"]]], ["휴게 데크", [["detail101.webp", "데크와 벤치"], ["built100.webp", "놀이터 주변 배치"]]], ["수경시설 사인", [["built302.webp", "야간 조명"], ["built296.webp", "주간 전경"]]], ["박공형 파고라", [["gable.webp", "디자인 렌더링"], ["layout.svg", "가구 배치도"], ["front.svg", "정면도"]]], ["디자인 시안", [["teahouse.jpg", "티하우스"], ["pergola.jpg", "파고라"], ["dome.jpg", "가든 돔"], ["wall.jpg", "경관 벽체"], ["gate.jpg", "진입 게이트"], ["bike.jpg", "자전거보관소"]]],["시공 사진", [["built100.webp", "물놀이장과 데크 전경"], ["built302.webp", "야간 수경시설 사인"], ["detail101.webp", "목재 휴게 데크"], ["field046.webp", "가든 돔 프레임 조립"]]]];(()=>{
const toggle=document.querySelector('#menu'),nav=document.querySelector('header nav');
function menu(on){nav.classList.toggle('open',on);toggle.setAttribute('aria-expanded',String(on));toggle.setAttribute('aria-label',on?'메뉴 닫기':'메뉴 열기')}
toggle.onclick=()=>menu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!toggle.contains(e.target))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
const d=document.querySelector('#portfolio'),[exit,zoom,prev,next]=d.querySelectorAll('button'),img=zoom.querySelector('img'),pane=zoom.parentElement;
let index=0,title,pics;
function enlarge(flag){
 zoom.setAttribute('aria-pressed',String(flag));zoom.setAttribute('aria-label',flag?'원래 크기':'두 배 확대');
 pane.scrollLeft=flag?(pane.scrollWidth-pane.clientWidth)/2:0;pane.scrollTop=flag?(pane.scrollHeight-pane.clientHeight)/2:0
}
function show(n){
 index=(n+pics.length)%pics.length;const [src,alt]=pics[index];
 img.alt=alt;img.src='r15-'+src;
 d.querySelector('span').textContent=title+'　 '+(index+1)+' / '+pics.length;
 d.querySelector('output').textContent=alt;enlarge(false)
}
document.querySelectorAll('[data-set]').forEach(t=>t.onclick=()=>{[title,pics]=groups[+t.dataset.set];show(Number(t.dataset.at||0));d.showModal()});
exit.onclick=()=>d.close();zoom.onclick=()=>enlarge(zoom.getAttribute('aria-pressed')!=='true');
prev.onclick=()=>show(index-1);next.onclick=()=>show(index+1);
d.onclick=e=>{if(e.target===d)d.close()};
d.onkeydown=e=>{e.stopPropagation();if(e.key==='ArrowLeft')prev.click();if(e.key==='ArrowRight')next.click()};
let start;
pane.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null};
pane.ontouchend=e=>{if(!start||zoom.getAttribute('aria-pressed')==='true')return;
const p=e.changedTouches[0],dx=p.clientX-start.clientX;
if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(p.clientY-start.clientY)*1.6)show(index+(dx<0?1:-1));start=null};
})();
