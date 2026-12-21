'use strict';
const escapeHtml = value => String(value ?? '').replace(/[&<>"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[char]));
const viewer = document.querySelector('#viewer');
let imageTrigger;
function visual(item, label) {
 if (!item.images.length) return '<div class="editorial"><span>'+escapeHtml(label)+'</span><p>'+escapeHtml(item.editorial || item.title)+'</p></div>';
 const first = item.images[0];
 return '<button class="main-image" data-enlarge aria-label="참고 이미지 확대"><img src="'+first[0]+'" alt="'+escapeHtml(first[1])+'" loading="lazy"></button><p class="image-caption">'+escapeHtml(first[1])+' · 클릭하여 확대</p><div class="thumbnails" role="group" aria-label="참고 이미지 선택">'+item.images.map((im,n)=>'<button class="thumbnail" data-image="'+n+'" aria-label="'+escapeHtml(im[1])+' 보기" aria-pressed="'+(n===0)+'"><img src="'+im[0]+'" alt="" loading="lazy"></button>').join('')+'</div>';
}
document.querySelector('#workSections').innerHTML = PORTFOLIO.map(section => {
 const slides=section.cases.map((item,index)=>'<article class="slide" id="'+section.id+'-slide-'+index+'" role="tabpanel" aria-labelledby="'+section.id+'-tab-'+index+'" '+(index?'hidden':'')+'><div class="case-visual">'+visual(item,section.label)+'</div><div class="case-copy"><h3>'+escapeHtml(item.title)+'</h3><p class="case-desc">'+escapeHtml(item.desc)+'</p><p class="role">담당 역할 · '+escapeHtml(item.role)+'</p>'+(item.contribution===100?'<div class="contribution" aria-label="기획 기여도 100퍼센트">기획 기여도 <span class="squares" aria-hidden="true">'+ '<i></i>'.repeat(5)+'</span><strong>100%</strong></div>':'')+'<dl class="case-points">'+item.points.map(([k,v])=>'<dt>'+escapeHtml(k)+'</dt><dd>'+escapeHtml(v)+'</dd>').join('')+'</dl>'+(item.links?'<div class="video-links">'+item.links.map(([label,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+escapeHtml(label)+'</a>').join('')+'</div>':'')+'</div></article>').join('');
 return '<section class="work-section" id="'+section.id+'"><div class="wrap"><div class="section-head"><div><p class="eyebrow">'+escapeHtml(section.label)+'</p><h2>'+escapeHtml(section.title)+'</h2></div><div class="scope"><p>'+escapeHtml(section.intro)+'</p><ul>'+section.scope.map(s=>'<li>'+escapeHtml(s)+'</li>').join('')+'</ul></div></div><div class="slider" role="region" aria-roledescription="사례 슬라이더" aria-label="'+escapeHtml(section.label)+'" tabindex="0">'+slides+'</div><div class="slider-controls"><span class="slide-position" aria-live="polite">1 / '+section.cases.length+'</span><div class="dots" role="tablist" aria-label="사례 선택">'+section.cases.map((item,n)=>'<button class="dot" id="'+section.id+'-tab-'+n+'" role="tab" aria-selected="'+(n===0)+'" aria-controls="'+section.id+'-slide-'+n+'" tabindex="'+(n?-1:0)+'" aria-label="'+escapeHtml(item.title)+'" data-slide="'+n+'"></button>').join('')+'</div><div class="arrows"><button class="arrow" data-direction="-1" aria-label="이전 사례">‹</button><button class="arrow" data-direction="1" aria-label="다음 사례">›</button></div></div></div></section>';
}).join('');
PORTFOLIO.forEach(section => {
 const root = document.getElementById(section.id);
 const slides = [...root.querySelectorAll('.slide')];
 const tabs = [...root.querySelectorAll('.dot')];
 let current = 0;
 function select(index, focusTab = false) {
  current = (index + slides.length) % slides.length;
  slides.forEach((slide, number) => { slide.hidden = number !== current; });
  tabs.forEach((tab, number) => {
   tab.setAttribute('aria-selected', String(number === current));
   tab.tabIndex = number === current ? 0 : -1;
  });
  root.querySelector('.slide-position').textContent = (current + 1)+' / '+slides.length;
  if (focusTab) tabs[current].focus();
 }
 root.querySelectorAll('[data-direction]').forEach(button => button.addEventListener('click', () => select(current + Number(button.dataset.direction))));
 tabs.forEach((tab, number) => tab.addEventListener('click', () => select(number)));
 root.addEventListener('keydown', event => {
  if (event.target.closest('a') || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
  event.preventDefault();
  if (event.key === 'Home') select(0, true);
  else if (event.key === 'End') select(slides.length - 1, true);
  else select(current + (event.key === 'ArrowRight' ? 1 : -1), true);
 });
 let touchX, touchY;
 root.querySelector('.slider').addEventListener('touchstart', event => {touchX=event.changedTouches[0].clientX;touchY=event.changedTouches[0].clientY;}, {passive:true});
 root.querySelector('.slider').addEventListener('touchend', event => {
  const dx=event.changedTouches[0].clientX-touchX, dy=event.changedTouches[0].clientY-touchY;
  if (Math.abs(dx)>65 && Math.abs(dx)>Math.abs(dy)) select(current+(dx<0?1:-1));
 }, {passive:true});
 slides.forEach((slide, index) => {
  const item = section.cases[index];
  slide.querySelectorAll('[data-image]').forEach(button => button.addEventListener('click', () => {
   const [src, caption] = item.images[Number(button.dataset.image)];
   const image = slide.querySelector('.main-image img');
   image.src=src;image.alt=caption;
   slide.querySelector('.image-caption').textContent=caption+' · 클릭하여 확대';
   slide.querySelectorAll('[data-image]').forEach(other => other.setAttribute('aria-pressed', String(other===button)));
  }));
 });
});
document.addEventListener('click', event => {
 const trigger=event.target.closest('[data-enlarge]');
 if (!trigger) return;
 imageTrigger=trigger;
 const original=trigger.querySelector('img');
 viewer.querySelector('img').src=original.src;
 viewer.querySelector('img').alt=original.alt;
 viewer.querySelector('p').textContent=original.alt;
 viewer.showModal();
});
viewer.querySelector('button').addEventListener('click',()=>viewer.close());
viewer.addEventListener('click',event=>{if(event.target===viewer)viewer.close();});
viewer.addEventListener('close',()=>imageTrigger?.focus());
