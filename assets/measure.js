(()=>{
// The current catalogue predates the redesigned cart. Observe only rendered
// results and confirmed changes in item counts, never fields in the contact form.
function observeCurrentStore(tracker,signal){
 const q=document.getElementById('catalogSearch');
 const count=document.getElementById('resultsCount');
 const products=document.getElementById('products');
 const pending=[];
 const observe=(node,update)=>{
  const watcher=new MutationObserver(update);
  watcher.observe(node,{subtree:true,childList:true,characterData:true});
  signal.addEventListener('abort',()=>watcher.disconnect(),{once:true});
 };
 if(q&&count&&products){
  let landing=location.hash==='#td-search'&&!!q.value;
  let typed=false;
  if(landing)history.replaceState(history.state,'',location.pathname+location.search);
  function result(){
   if(!(landing||typed)||!count.textContent.startsWith('Найдено:'))return;
   const restricted=location.pathname!=='/catalog/'||!!document.getElementById('brandFilter')?.value||
    !!new URLSearchParams(location.search).get('view')||
    [...document.querySelectorAll('.td-options select,.mp-filter-panel select')].some(s=>s.value)||
    [...document.querySelectorAll('.type-picker [aria-pressed=true]')].some(b=>b.parentElement.firstElementChild!==b);
   tracker.search(q.value,!products.querySelector('.product-card'),restricted,landing);
   landing=false;typed=false;
  }
  observe(count,result);
  q.addEventListener('input',()=>{typed=true;landing=false;queueMicrotask(result)},{signal});
  result();
 }
 const cart=()=>{
  try{return new Map(JSON.parse(localStorage.getItem('td-cart')||'[]').map(x=>[x.key,Number(x.quantity)]))}
  catch{return new Map()}
 };
 document.addEventListener('click',event=>{
  const button=event.target.closest('button');
  const source=button?.matches('#products .product-add')?'catalog':
   button?.matches('#productDetail .td-order button')?'product':
   button?.matches('#review button')?'bulk':null;
  if(source)pending.push({button,source,before:cart()});
 },{capture:true,signal});
 document.addEventListener('click',event=>{
  const change=pending.pop();
  if(!change||event.target.closest('button')!==change.button)return;
  const keys=[];
  for(const [key,n] of cart())if(n>(change.before.get(key)||0))keys.push(key);
  if(keys.length)tracker.added(keys,change.source);
 },{signal});
 const form=document.getElementById('requestForm');
 const status=document.getElementById('requestStatus');
 if(form&&status){
  let waiting=false;
  form.addEventListener('submit',()=>{
   if(!waiting&&form.querySelector('button[type=submit]')?.disabled){
    waiting=true;tracker.order('start','inquiry','unspecified');
   }
  },{signal});
  observe(status,()=>{
   if(!waiting||!status.textContent||form.querySelector('button[type=submit]')?.disabled)return;
   waiting=false;
   const success=status.textContent.startsWith('Заявка успешно отправлена.');
   tracker.order(success?'confirmed':'unconfirmed','inquiry','unspecified');
  });
 }
}

// The private preview loads this script directly. The optional public bundle
// passes a separate transport, activated only for visitors who opt in.
(()=>{
 if(window.tdStats || navigator.globalPrivacyControl===true || navigator.doNotTrack==='1')return;
 function local(data){
  try{
   fetch('/metrics/event',{method:'POST',mode:'same-origin',credentials:document.body.hasAttribute('data-owner-preview')?'same-origin':'omit',
    keepalive:true,referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}).catch(()=>{});
  }catch{}
 }
 function clean(value){
  const q=value.normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ').replaceAll('⁄','/');
  if(!/^[a-zа-яё0-9][a-zа-яё0-9 ,"″°×ø/%().–-]{1,79}$/u.test(q) || q.split(' ').length>10 || q.replace(/\D/g,'').length>=10)return '';
  if(/(?:^|[^а-яa-z])(?:тел(?:ефон)?|почта|звон[а-я]*|адрес|улица|ул|кв|квартира|дом|проспект|паспорт|фио|инн|снилс|email|вотсап|whatsapp|https?|www|telegram)(?:$|[^а-яa-z])|[.](?:ru|рф|com|net|org|pro|me)\b/.test(q))return '';
  return q;
 }
 function start(sink){
  if(window.tdStats)return;
  const abort=new AbortController(), options={signal:abort.signal};
  let timer,pending=null;
  function flush(){
   clearTimeout(timer);
   const item=pending;
   pending=null;
   if(item&&!abort.signal.aborted)sink.search(item);
  }
  function search(term,empty,limited,immediate=false){
   clearTimeout(timer);pending=null;
   const q=clean(term);
   if(!q||abort.signal.aborted)return;
   pending={type:'search',term:q,empty,limited};
   if(immediate)flush();
   else timer=setTimeout(flush,1200);
  }
  function added(keys,source){
   try{
    flush();
    if(!abort.signal.aborted)sink.added(new Set(keys),source);
   }catch{}
  }
  window.tdStats={search,added,flush};
  if(sink.order)window.tdStats.order=(...args)=>{
   if(!abort.signal.aborted)sink.order(...args);
  };
  observeCurrentStore(window.tdStats,abort.signal);
  const changed=[];
  function attach(){
   const header=document.querySelector('.mp form');
   const forms=[document.querySelector('.hero-search')];
   if(header&&!document.querySelector('.mp-filters #catalogSearch'))forms.push(header);
   else header?.addEventListener('submit',flush,options);
   for(const form of forms)if(form){
    changed.push([form,form.action]);
    form.action='/catalog/#td-search';
   }
   document.getElementById('catalogSearch')?.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing)flush()},options);
   document.getElementById('products')?.addEventListener('click',flush,options);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attach,options);
  else attach();
  window.addEventListener('pagehide',flush,options);
  return ()=>{
   abort.abort();clearTimeout(timer);pending=null;
   for(const [form,action] of changed)form.action=action;
   delete window.tdStats;
  };
 }
 if(document.currentScript?.hasAttribute('data-counter')){
  window.tdStartOptIn=start;
  return;
 }
 start({
  search:local,
  added(keys,source){
   const codes=new Set();
   for(const key of keys){
    let h=2166136261;
    for(const b of new TextEncoder().encode(key))h=Math.imul(h^b,16777619)>>>0;
    codes.add(h);
   }
   if(codes.size)local({type:'add',source,codes:[...codes]});
  }
 });
})();

// Included by export-store.py only in a build with an explicit counter number.
// No tag on staging hosts, private previews or browsers signalling opt-out.
(()=>{
 const start=window.tdStartOptIn;
 delete window.tdStartOptIn;
 const id=Number(document.currentScript?.dataset.counter);
 if(!start||!Number.isSafeInteger(id)||id<1||window.top!==window||
    location.origin!=='https://www.technodom.pro'||document.body.matches('[data-owner-preview],[data-stock-demo]'))return;
 const key='td-analytics-v2-'+id;
 const stored=()=>{try{return localStorage.getItem(key)}catch{return 'deny'}};
 const allowed=()=>stored()==='allow'&&navigator.doNotTrack!=='1'&&navigator.globalPrivacyControl!==true;
 const labels={catalog:'Каталог',product:'Карточка',bulk:'Список'};
 const vocabulary=new Set(('кран краны шаровой шаровый шаровые труба трубы трубка ппр полипропилен полипропиленовая пнд '+
  'металлопластик металлопластиковая сшитый полиэтилен фитинг фитинги муфта муфты мувта угол уголок угольник тройник '+
  'отвод крестовина заглушка резьба переход переходник американка штуцер ниппель вентиль '+
  'насос насосы циркуляционный дренажный скважинный напор фильтр редуктор обратный клапан '+
  'вода воды отопление отопления радиатор радиаторы батарея батареи стальной биметалл алюминиевый '+
  'биметаллический панельный боковое нижнее секций секции котел котёл котлы электрический газовый '+
  'бойлер водонагреватель коллектор термостат крепление кронштейн манометр счетчик счётчик '+
  'канализация канализации внутренняя наружная серый белый гибкая подводка полотенцесушитель смеситель '+
  'вв вн нн вр нр бабочка рычаг ручка для на с без под из и м мм дюйм квт л бар '+
  'pro aqua про аква мви mvi valtec валтек вальтек rtp ртп rommer роммер kalde калде кальде '+
  'thermex термекс dendor shinhoo pn10 pn16 pn20 pn25 ppr pp-r').split(' '));
 const size=/^(?:[1-9]\d{0,2}(?:[.,]\d{1,2})?(?:[xх×]\d{1,3}(?:[.,]\d{1,2})?)?(?:мм|°)?|[1-7]\/[248])["″]?$/;
 function label(term,skus){
  const sku=skus.get(term);
  if(sku)return sku;
  const words=term.split(' ');
  // Never send arbitrary strings, even if they look like a model number.
  if(words.every(w=>vocabulary.has(w)||size.test(w))&&words.some(w=>vocabulary.has(w)&&w.length>=3))return term;
  return 'Другой запрос';
 }
 function page(){
  if(document.querySelector('[data-product]')||location.pathname.startsWith('/product/'))return '/product/';
  const section=location.pathname.split('/')[1];
  return ['request','catalog','library','solutions','contacts','brands','about'].includes(section)?'/'+section+'/':'/';
 }
 function connect(){
  const controller=new AbortController();
  const valid=()=>!controller.signal.aborted&&allowed();
  let skus,send,queue=[];
  function drain(){
   if(!valid()||!send)return;
   for(const event of queue.splice(0)){
    if(event.type==='order'){
     send(event.outcome,event.mode,event.method);
    }else if(!skus){
     queue.push(event);
    }else if(event.type==='search'){
     const scope=event.limited?'С отбором':'Весь каталог';
     send(event.empty?'Без результата':'Найдено',scope,label(event.term,skus));
    }else{
     if(event.codes.length>25){
      // A large order must not generate hundreds of requests on the buyer's device.
      send('Крупное добавление',labels[event.source],'Больше 25 позиций');
      continue;
     }
     for(const code of event.codes){
      const sku=skus.get(code);
      if(sku)send('В корзину',labels[event.source],sku);
     }
    }
   }
  }
  function push(event){
   if(!valid())return;
   if(queue.length===32&&event.type==='order')queue.shift();
   if(queue.length<32)queue.push(event);
   drain();
  }
  function order(outcome,mode,method){
   // A fixed vocabulary only. Never accept form fields, IDs, totals or error messages.
   const results={start:'Заявка · попытка',confirmed:'Заявка · подтверждена',unconfirmed:'Заявка · без подтверждения'};
   const prices={inquiry:'Форма заявки',site:'Цена сайта',trade:'Оптовый расчёт'};
   const ways={unspecified:'Способ получения не выбран',pickup:'Самовывоз',city:'Доставка по СПб',region:'Доставка по области'};
   if(!Object.hasOwn(results,outcome)||!Object.hasOwn(prices,mode)||!Object.hasOwn(ways,method))return;
   push({type:'order',outcome:results[outcome],mode:prices[mode],method:ways[method]});
  }
  const stop=start({search:push,order,added(keys,source){
   if(!Object.hasOwn(labels,source))return;
   const codes=Array.from(keys,k=>String(JSON.parse(k)[0]).toLowerCase());
   if(codes.length)push({type:'add',source,codes});
  }});
  // Only public catalog codes are accepted. Nothing from the order form or
  // a manually uploaded list is forwarded to the tag.
  fetch('/assets/td-stats/skus.json',{signal:controller.signal,referrerPolicy:'no-referrer'})
   .then(r=>r.ok?r.json():[]).then(list=>{
    if(!valid())return;
    skus=new Map(list.map(s=>[s.toLowerCase(),s]));
    drain();
   }).catch(()=>{});
  // Run the vendor tag in its own document with a fixed, query-free URL.
  // Removing the frame cancels the tag even if the script is still loading.
  const frame=document.createElement('iframe');
  frame.title='Яндекс Метрика';frame.hidden=true;
  frame.referrerPolicy='no-referrer';
  frame.src='/assets/td-stats/';
  frame.addEventListener('load',()=>{
   if(!valid())return;
   const w=frame.contentWindow;
   const doc=frame.contentDocument;
   if(!doc?.querySelector('meta[name="td-counter-frame"]'))return;
   w.ym=function ym(){(ym.a=ym.a||[]).push(arguments)};
   w.ym.l=Date.now();
   const tag=doc.createElement('script');
   tag.async=true;tag.referrerPolicy='no-referrer';
   tag.src='https://mc.yandex.ru/metrika/tag.js?id='+id;
   tag.onload=()=>{
    if(!valid())return;
    send=(event,source,value)=>{
     if(valid())try{w.ym(id,'params',{'Технодом':{[event]:{[source]:value}}})}catch{}
    };
    drain();
   };
   w.ym(id,'init',{ssr:true,defer:true,clickmap:false,trackLinks:false,trackHash:false,disableYtm:true,
    webvisor:false,accurateTrackBounce:false,sendTitle:false,ecommerce:false});
   w.ym(id,'hit',page(),{referer:'/',title:'Технодом'});
   doc.head.append(tag);
  },{once:true});
  document.body.append(frame);
  return ()=>{
   controller.abort();queue=[];stop?.();frame.remove();
  };
 }
 let stop;
 const notice=document.createElement('aside');
 notice.id='td-consent';
 notice.setAttribute('aria-label','Статистика сайта');
 notice.innerHTML='<div class="wrap"><div><strong>Помочь улучшить магазин?</strong>'+
  '<p>С вашего разрешения Яндекс Метрика использует cookie для статистики посещений, поиска товаров, корзины и отправки заявок. Отказ не влияет на работу магазина.</p>'+
  '<details><summary>Какие данные передаются</summary>'+
  '<p>Метрика может получать IP-адрес, идентификаторы cookie, сведения о браузере и устройстве. Мы передаём раздел сайта, результат поиска, знакомые каталогу артикулы и товарные термины, добавления в корзину и статус заявки.</p>'+
  '<p>Мы не включаем в события поля контактной формы, адрес доставки, комментарий или содержимое загруженного файла. Запись сеансов отключена.</p>'+
  '<p>Выбор хранится в этом браузере. Изменить его можно через «Настройки статистики» внизу страницы. '+
  '<a href="https://yandex.ru/legal/confidential/" rel="noopener noreferrer" target="_blank">Политика Яндекса</a></p></details></div>'+
  '<div class="td-consent-options"><button type="button" value="allow">Разрешить</button><button type="button" value="deny">Без статистики</button></div></div>';
 const settings=document.createElement('button');
 settings.type='button';settings.id='td-stats-settings';
 function sync(){
  const active=allowed();
  if(active&&!stop)stop=connect();
  else if(!active&&stop){stop();stop=null}
  notice.hidden=['allow','deny'].includes(stored());
  settings.textContent='Настройки статистики'+(notice.hidden?(active?' · включена':' · выключена'):'');
 }
 const show=()=>{
  document.querySelector('.site-header')?.after(notice);
  const footer=document.querySelector('body > footer');
  (footer?.querySelector('.wrap')||footer||document.body).append(settings);
  settings.onclick=()=>{
   notice.hidden=false;
   notice.querySelector('button').focus({preventScroll:true});
   notice.scrollIntoView({block:'center'});
  };
  notice.querySelectorAll('button').forEach(button=>button.onclick=()=>{
   try{localStorage.setItem(key,button.value)}catch{
    stop?.();stop=null;notice.hidden=true;settings.textContent='Статистика выключена';return;
   }
   sync();
  });
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',show);
 else show();
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null)sync()});
 window.addEventListener('pageshow',e=>{if(e.persisted)sync()});
 sync();
})();

})();
