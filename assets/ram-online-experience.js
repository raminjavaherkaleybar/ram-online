/* RAM ONLINE — extended storefront experience. Presentation-only; preserves existing checkout, Supabase, admin and Rubika logic. */
(()=>{'use strict';
const ready=fn=>document.readyState==='loading'?document.addEventListener('DOMContentLoaded',fn,{once:true}):fn();
const safeRead=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||'null')||fallback}catch(_){return fallback}};
const safeWrite=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch(_){}};
ready(()=>{
 const root=document.documentElement;
 const progress=document.createElement('div');progress.id='roScrollProgress';progress.setAttribute('aria-hidden','true');document.body.appendChild(progress);
 const top=document.createElement('button');top.id='roScrollTop';top.type='button';top.setAttribute('aria-label','بازگشت به بالای صفحه');top.textContent='↑';document.body.appendChild(top);
 let ticking=false;const paint=()=>{const max=root.scrollHeight-root.clientHeight;progress.style.width=(max>0?Math.min(100,root.scrollTop/max*100):0)+'%';top.classList.toggle('is-visible',root.scrollTop>420);ticking=false};
 addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(paint);ticking=true}},{passive:true});paint();
 top.addEventListener('click',()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
 // Enhance the existing mobile dock; do not create a duplicate navigation bar.
 const dock=document.querySelector('.ram-mobile-dock');
 if(dock){
  const cart=dock.querySelector('#ramDockCart');if(cart){cart.setAttribute('aria-label','باز کردن سبد خرید');cart.addEventListener('click',()=>document.getElementById('cartOpen')?.click());}
  const account=dock.querySelector('#ramDockAccount');if(account){account.setAttribute('aria-label','ورود به حساب مشتری');account.addEventListener('click',()=>document.getElementById('customerAccountOpen')?.click());}
 }
 const cartCount=document.getElementById('cartCount');
 if(cartCount&&dock){const cartButton=dock.querySelector('#ramDockCart');if(cartButton&&!cartButton.querySelector('.ro-dock-count')){const b=document.createElement('b');b.className='ro-dock-count';b.textContent=cartCount.textContent.trim();cartButton.appendChild(b);const sync=()=>b.textContent=cartCount.textContent.trim()||'۰';new MutationObserver(sync).observe(cartCount,{childList:true,subtree:true,characterData:true});}}
 // Purchase advisor uses the existing product search input and its input event.
 const search=document.getElementById('productSearch'),tools=search?.closest('.catalog-tools');
 if(search&&tools&&!document.getElementById('roPurchaseAdvisor')){
  const trigger=document.createElement('button');trigger.type='button';trigger.id='roPurchaseAdvisor';trigger.innerHTML='<span aria-hidden="true">✦</span> راهنمای انتخاب زیورآلات';
  tools.insertAdjacentElement('afterend',trigger);
  const dialog=document.createElement('div');dialog.id='roAdvisorDialog';
  dialog.innerHTML='<section class="ro-advisor-panel" role="dialog" aria-modal="true" aria-labelledby="roAdvisorTitle"><div class="ro-advisor-brand">RAMIN JAVAHER</div><h2 id="roAdvisorTitle">چه نوع زیورآلاتی می‌خواهید؟</h2><p>یک گروه را انتخاب کنید تا محصولات مرتبط در فروشگاه جست‌وجو شوند.</p><div class="ro-advisor-options"><button class="ro-advisor-choice" data-query="گوشواره" type="button">✨ گوشواره</button><button class="ro-advisor-choice" data-query="انگشتر" type="button">💍 انگشتر</button><button class="ro-advisor-choice" data-query="دستبند" type="button">🌟 دستبند</button><button class="ro-advisor-choice" data-query="گردنبند" type="button">📿 گردنبند</button><button class="ro-advisor-choice" data-query="ست" type="button">🎁 ست زیورآلات</button><button class="ro-advisor-choice" data-query="پابند" type="button">🌸 پابند</button></div><div class="ro-advisor-footer"><button class="ro-advisor-close" type="button">بستن</button><button class="ro-advisor-submit" type="button" disabled>نمایش محصولات</button></div></section>';
  document.body.appendChild(dialog);let chosen='';const submit=dialog.querySelector('.ro-advisor-submit');
  trigger.addEventListener('click',()=>dialog.classList.add('open'));dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.classList.remove('open')});
  dialog.querySelector('.ro-advisor-close').addEventListener('click',()=>dialog.classList.remove('open'));
  dialog.querySelectorAll('.ro-advisor-choice').forEach(b=>b.addEventListener('click',()=>{chosen=b.dataset.query;dialog.querySelectorAll('.ro-advisor-choice').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));submit.disabled=false}));
  submit.addEventListener('click',()=>{if(!chosen)return;search.value=chosen;search.dispatchEvent(new Event('input',{bubbles:true}));dialog.classList.remove('open');document.getElementById('shop')?.scrollIntoView({behavior:'smooth'});});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')dialog.classList.remove('open')});
 }
 // Favorites and recently viewed are private to this browser and never sent to the server.
 const FAV='ramOnlineFavoritesV1',REC='ramOnlineRecentlyViewedV1';
 const detail=document.getElementById('productDetail');let lastProductKey='';
 const getDetail=()=>{if(!detail||detail.classList.contains('hidden'))return null;const title=detail.querySelector('.detail-info h2');const image=detail.querySelector('.detail-main-image');const price=detail.querySelector('.detail-price');const name=(title?.textContent||'').trim();if(!name)return null;const code=detail.querySelector('.detail-code b')?.textContent?.trim()||name;return {id:code,name,image:image?.currentSrc||image?.src||'',price:(price?.textContent||'').trim(),url:location.href}};
 const addRecent=item=>{let rows=safeRead(REC,[]).filter(x=>x.id!==item.id);rows.unshift(item);safeWrite(REC,rows.slice(0,8));renderPersonalLists()};
 const renderPersonalLists=()=>{
  const section=document.getElementById('roPersonalLists');if(!section)return;
  const favorites=safeRead(FAV,[]),recent=safeRead(REC,[]);
  const render=(arr,empty)=>arr.length?arr.map(x=>'<article class="ro-mini-card">'+(x.image?'<img loading="lazy" src="'+String(x.image).replace(/"/g,'&quot;')+'" alt="">':'')+'<span><b>'+String(x.name).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))+'</b><small>'+String(x.price||'').replace(/[<>]/g,'')+'</small></span></article>').join(''):'<p class="ro-personal-empty">'+empty+'</p>';
  section.innerHTML='<div class="ro-personal-block"><h3>♥ علاقه‌مندی‌های من</h3><div class="ro-mini-grid">'+render(favorites,'هنوز محصولی به علاقه‌مندی‌ها اضافه نکرده‌اید.')+'</div></div><div class="ro-personal-block"><h3>◷ آخرین بازدیدها</h3><div class="ro-mini-grid">'+render(recent,'هنوز محصولی را مشاهده نکرده‌اید.')+'</div></div>';
 };
 if(detail){
  const update=()=>{const item=getDetail();if(!item)return;const actions=detail.querySelector('.detail-actions');if(item.id!==lastProductKey){lastProductKey=item.id;addRecent(item)}
  if(actions&&!actions.querySelector('.ro-favorite-toggle')){const b=document.createElement('button');b.type='button';b.className='btn light ro-favorite-toggle';b.textContent='♡ افزودن به علاقه‌مندی‌ها';actions.appendChild(b);const sync=()=>{const fav=safeRead(FAV,[]).some(x=>x.id===item.id);b.textContent=fav?'♥ حذف از علاقه‌مندی‌ها':'♡ افزودن به علاقه‌مندی‌ها';b.setAttribute('aria-pressed',String(fav))};b.addEventListener('click',()=>{let arr=safeRead(FAV,[]);arr=arr.some(x=>x.id===item.id)?arr.filter(x=>x.id!==item.id):[item,...arr].slice(0,30);safeWrite(FAV,arr);sync();renderPersonalLists()});sync();}};
  new MutationObserver(update).observe(detail,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});update();
 }
 const shop=document.getElementById('shop');
 if(shop&&!document.getElementById('roPersonalLists')){const s=document.createElement('section');s.id='roPersonalLists';s.className='ro-personal-lists';shop.appendChild(s);renderPersonalLists()}
 // Existing product search remains authoritative; only scroll helper.
 const searchLink=document.querySelector('.ram-mobile-dock [data-focus-search]');searchLink?.addEventListener('click',()=>setTimeout(()=>search?.focus(),150));
 // Keep zoom bound to the detail image only; product-card clicks remain untouched.
});
})();