/* RAM ONLINE storefront enhancements — presentation only; existing Supabase/order/admin flows remain untouched. */
(()=>{'use strict';
const ready=fn=>document.readyState==='loading'?document.addEventListener('DOMContentLoaded',fn,{once:true}):fn();
ready(()=>{
 if(document.getElementById('roMobileDock'))return;
 const progress=document.createElement('div');progress.id='roScrollProgress';progress.setAttribute('aria-hidden','true');document.body.appendChild(progress);
 const top=document.createElement('button');top.id='roScrollTop';top.type='button';top.setAttribute('aria-label','بازگشت به بالای صفحه');top.textContent='↑';document.body.appendChild(top);
 const dock=document.createElement('nav');dock.id='roMobileDock';dock.setAttribute('aria-label','دسترسی سریع فروشگاه');
 dock.innerHTML='<a href="#home"><span aria-hidden="true">⌂</span><small>خانه</small></a><a href="#categories"><span aria-hidden="true">✦</span><small>دسته‌ها</small></a><a href="#products"><span aria-hidden="true">◇</span><small>محصولات</small></a><button type="button" id="roDockCart"><span aria-hidden="true">🛍</span><small>سبد خرید</small><b id="roDockCartCount">۰</b></button><button type="button" id="roDockAccount"><span aria-hidden="true">♙</span><small>حساب من</small></button>';
 document.body.appendChild(dock);
 const paint=()=>{const root=document.documentElement,max=root.scrollHeight-root.clientHeight;progress.style.width=(max>0?Math.min(100,root.scrollTop/max*100):0)+'%';top.classList.toggle('is-visible',root.scrollTop>420)};
 let ticking=false;addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(()=>{paint();ticking=false});ticking=true}},{passive:true});paint();
 top.addEventListener('click',()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
 const cartCount=document.getElementById('cartCount'),mirror=document.getElementById('roDockCartCount');
 const syncCart=()=>{if(cartCount&&mirror)mirror.textContent=cartCount.textContent.trim()||'۰'};
 syncCart();if(cartCount)new MutationObserver(syncCart).observe(cartCount,{childList:true,subtree:true,characterData:true});
 document.getElementById('roDockCart').addEventListener('click',()=>document.getElementById('cartBtn')?.click());
 document.getElementById('roDockAccount').addEventListener('click',()=>document.getElementById('customerAccountOpen')?.click());
 const active=()=>{const hash=location.hash||'#home';dock.querySelectorAll('a').forEach(a=>a.classList.toggle('is-active',a.getAttribute('href')===hash))};
 addEventListener('hashchange',active);active();
 const search=document.getElementById('productSearch');
 const searchWrap=search?.closest('.search-wrap,.catalog-search-wrap')||search?.parentElement;
 if(searchWrap&&!document.getElementById('roPurchaseAdvisor')){
  const trigger=document.createElement('button');trigger.type='button';trigger.id='roPurchaseAdvisor';trigger.innerHTML='<span aria-hidden="true">✦</span> برای انتخاب زیورآلات راهنمایی می‌خواهم';
  searchWrap.insertAdjacentElement('afterend',trigger);
  const dialog=document.createElement('div');dialog.id='roAdvisorDialog';
  dialog.innerHTML='<section class="ro-advisor-panel" role="dialog" aria-modal="true" aria-labelledby="roAdvisorTitle"><div style="font-size:11px;font-weight:900;color:#a98748">RAMIN JAVAHER • راهنمای انتخاب</div><h2 id="roAdvisorTitle">دنبال چه نوع زیورآلاتی هستید؟</h2><p>گروه موردنظر را انتخاب کنید تا محصولات مرتبط در فروشگاه نمایش داده شوند.</p><div class="ro-advisor-options"><button class="ro-advisor-choice" data-query="گوشواره" type="button">✨ گوشواره</button><button class="ro-advisor-choice" data-query="انگشتر" type="button">💍 انگشتر</button><button class="ro-advisor-choice" data-query="دستبند" type="button">🌟 دستبند</button><button class="ro-advisor-choice" data-query="گردنبند" type="button">📿 گردنبند</button><button class="ro-advisor-choice" data-query="ست" type="button">🎁 ست زیورآلات</button><button class="ro-advisor-choice" data-query="زنانه" type="button">🌸 مدل‌های زنانه</button></div><div class="ro-advisor-footer"><button class="ro-advisor-close" type="button">بستن</button><button class="ro-advisor-submit" type="button" disabled>نمایش محصولات</button></div></section>';
  document.body.appendChild(dialog);let chosen='';
  const submit=dialog.querySelector('.ro-advisor-submit');
  trigger.addEventListener('click',()=>dialog.classList.add('open'));
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.classList.remove('open')});
  dialog.querySelector('.ro-advisor-close').addEventListener('click',()=>dialog.classList.remove('open'));
  dialog.querySelectorAll('.ro-advisor-choice').forEach(b=>b.addEventListener('click',()=>{chosen=b.dataset.query;dialog.querySelectorAll('.ro-advisor-choice').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));submit.disabled=false}));
  submit.addEventListener('click',()=>{if(!chosen||!search)return;search.value=chosen;search.dispatchEvent(new Event('input',{bubbles:true}));dialog.classList.remove('open');document.getElementById('products')?.scrollIntoView({behavior:'smooth',block:'start'});});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')dialog.classList.remove('open')});
 }
 const detail=document.getElementById('productDetail');
 if(detail&&!document.getElementById('roProductAssurance')){
  const add=()=>{if(detail.classList.contains('hidden')||detail.querySelector('.ro-product-assurance'))return;const panel=document.createElement('section');panel.className='ro-product-assurance';panel.innerHTML='<article><i aria-hidden="true">🛡️</i><span><b>ثبت سفارش مطمئن</b><small>بررسی سفارش پیش از نهایی‌سازی</small></span></article><article><i aria-hidden="true">📦</i><span><b>ارسال به سراسر کشور</b><small>هماهنگی روش و هزینه ارسال</small></span></article><article><i aria-hidden="true">💬</i><span><b>پشتیبانی رام‌آنلاین</b><small>پیگیری سفارش از راه‌های ارتباطی فروشگاه</small></span></article>';detail.appendChild(panel)};
  new MutationObserver(add).observe(detail,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});add();
 }
});
})();