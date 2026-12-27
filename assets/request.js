(()=>{
 const get=id=>document.getElementById(id);
 const demo=document.body.hasAttribute('data-stock-demo');
 const items=get('requestItems'), form=get('requestForm'), status=get('requestStatus');
 const ways=get('ways'),pay=get('payPanel'),reserve=get('reserve'),modal=get('payment');
 const read=()=>JSON.parse(localStorage.getItem('td-cart')||'[]');
 const money=cents=>(cents/100).toLocaleString('ru-RU',{style:'currency',currency:'RUB'});
 let cart=read(),version=0,expected=null,token=null,mode='site',catalogIndex=null,lastRemoved=null;
 const undo=get('cartUndo'),mobileBar=get('cartMobileBar');
 let checkoutVisible=false;
 const syncBar=()=>{mobileBar.hidden=!cart.length||checkoutVisible||sending};
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{checkoutVisible=entry.isIntersecting;syncBar()},{threshold:.03}).observe(get('checkout'));
 const recap=get('checkoutRecap'),extras=get('orderExtras');
 function showRecap(){
  const label=mode==='trade'?'По ценам сайта':mobileBar.querySelector('small').textContent;
  recap.querySelector('span').textContent=label+' · '+cart.length+' поз.';
  recap.querySelector('strong').textContent=mobileBar.querySelector('strong').textContent;
  recap.querySelector('small').textContent=[
   mobileBar.querySelector('small').textContent==='По известным ценам'?'Часть цен уточняется.':'',
   method()==='pickup'?'Самовывоз на Якорной, 14А.':'Доставка оплачивается отдельно.',
   mode==='trade'?'Оптовую сумму рассчитает менеджер.':''
  ].filter(Boolean).join(' ');
 }
 window.tdUpdateCartTotal=(sum,missing,valid=true)=>{
  mobileBar.querySelector('small').textContent=missing?'По известным ценам':'За товары';
  mobileBar.querySelector('strong').textContent=valid&&Number.isSafeInteger(sum)?money(sum):'Сумма уточняется';
  showRecap();syncBar();
 };
 const create=(tag,text,cls)=>{
  const el=document.createElement(tag);
  if(text)el.textContent=text;
  if(cls)el.className=cls;
  return el;
 };
 const recovery=get('orderRecovery'),manual=get('manualCopy'),copyStatus=get('copyStatus');
 const live=['https://www.technodom.pro','https://technodom.pro'].includes(location.origin)&&!demo;
 let sending=false;
 function resetRecovery(){
  recovery.hidden=true;copyStatus.textContent='';manual.hidden=true;manual.querySelector('textarea').value='';
 }
 function reveal(el){
  el.focus({preventScroll:true});
  el.scrollIntoView({block:'center',behavior:'instant'});
 }
 function recover(simulated=false){
  resetRecovery();
  get('recoveryTitle').textContent=simulated?'Пример сбоя отправки':'Отправка не подтверждена';
  get('recoveryNote').textContent=simulated
   ?'Тестовая страница. Заявка не отправлена. Список товаров можно скопировать или скачать.'
   :'Корзина сохранена. Уточните у менеджера, дошла ли заявка, прежде чем отправлять её повторно.';
  recovery.hidden=false;
  reveal(recovery);
 }
 function orderText(){
  const description=mode==='trade'?'Запрос оптового расчёта':'Запрос по ценам сайта';
  return ['Технодом · '+description,methods[method()],'',
   ...cart.map((p,i)=>(i+1)+'. Арт. '+(p.sku||'—')+' · '+p.name+' — '+p.quantity+' '+(p.unit||'шт.'))].join('\n');
 }
 get('copyOrder').onclick=async()=>{
  const text=orderText();
  manual.hidden=true;
  try{
   await navigator.clipboard.writeText(text);
   copyStatus.textContent='Список скопирован. Вставьте его в письмо и добавьте свои контакты.';
  }catch{
   copyStatus.textContent='';
   manual.hidden=false;
   const field=manual.querySelector('textarea');
   field.value=text;field.focus();field.select();
  }
 };
 get('downloadOrder').onclick=()=>{
  const file=new Blob(['\uFEFF',orderText()],{type:'text/plain;charset=utf-8'});
  const link=document.createElement('a');
  link.href=URL.createObjectURL(file);
  link.download='Technodom-list.txt';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
 };
 get('tryFailure').onclick=()=>recover(true);
 const save=()=>{
  localStorage.setItem('td-cart',JSON.stringify(cart));
  window.dispatchEvent(new Event('td-update'));
  draw();
 };
 function hideUndo(){lastRemoved=null;undo.hidden=true}
 get('undoRemove').onclick=()=>{
  if(!lastRemoved||sending)return;
  const {item,index}=lastRemoved;
  const existing=cart.find(x=>x.key===item.key);
  if(existing){
   const sum=Number(existing.quantity)+Number(item.quantity);
   if(!Number.isSafeInteger(sum)||sum>2147483647)return;
   existing.quantity=sum;
  }else cart.splice(Math.min(index,cart.length),0,item);
  hideUndo();save();
 };
 function syncNames(){
  if(!catalogIndex)return;
  let renamed=false;
  for(const item of cart){const current=catalogIndex.byKey.get(item.key);if(current?.official&&item.name!==current.official){item.name=current.official;renamed=true}}
  if(renamed)localStorage.setItem('td-cart',JSON.stringify(cart));
 }
 async function stock(action,body){
  if(!demo)throw Error('Проверка отключена');
  const response=await fetch('/demo/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!response.ok)throw Error('Остатки недоступны');
  const data=await response.json();
  if(!data.demo)throw Error('Ожидался тестовый ответ');
  return data;
 }
 const lines=()=>cart.map(({key,quantity})=>({key,quantity:Number(quantity)}));
 const shipping=get('shippingFields'),address=get('address'),district=get('district');
 const methods={pickup:'Самовывоз',city:'Доставка по Санкт-Петербургу',region:'Доставка по Ленинградской области'};
 const method=()=>shipping.hidden?'pickup':district.value;
 function describe(includeAddress=false){
  if(method()==='pickup')return 'Самовывоз со склада. Санкт-Петербург, ул. Якорная, 14А.';
  return methods[method()]+'. '+(includeAddress?address.value.trim()+'. ':'')+'Стоимость доставки менеджер рассчитает отдельно.';
 }
 function checkAddress(){
  if(shipping.hidden)return true;
  address.setCustomValidity(address.value.trim()?'':'Укажите адрес объекта');
  return address.reportValidity();
 }
 address.oninput=()=>{address.setCustomValidity('');status.textContent=''};
 if(!live){
  get('demoAddress').hidden=false;
  address.autocomplete='off';
  address.placeholder='Например, Тестовая улица, 1';
 }
 get('fulfil').onchange=e=>{
  if(e.target===address)return;
  const delivery=document.querySelector('[name=receive]:checked').value==='delivery';
  get('pickupNote').hidden=delivery;
  shipping.hidden=!delivery;
  address.required=delivery;
  status.textContent='';
  draw();
 };

 const installer=get('installer'),memberAlert=get('memberAlert');
 function renderMember(profile){
  get('memberIntro').hidden=profile.registered;
  get('memberPanel').hidden=!profile.registered;
  if(!profile.registered)return;
  get('volume').textContent=money(profile.volume);
  const pending=get('pendingOrders');
  pending.replaceChildren();
  for(const order of profile.pending){
   const line=create('article');
   line.append(create('strong','Ожидает получения · '+money(order.goods)),create('small',methods[order.method]+' · Тестовый заказ № '+order.id));
   for(const [event,label] of [['receive','Подтвердить получение'],['cancel','Отменить заказ']]){
    const button=create('button',label,'text-action');
    button.type='button';
    button.onclick=async()=>{
     for(const el of line.querySelectorAll('button'))el.disabled=true;
     try{
      const data=await stock(event,{order:order.id});
      renderMember(data.profile);
      memberAlert.textContent=!data.changed?'Заказ уже обработан.':event==='receive'?'Заказ учтён в сумме покупок.':'Заказ отменён. Накопления не изменились.';
     }catch{
      memberAlert.textContent='Не удалось обновить заказ. Повторите попытку.';
      for(const el of line.querySelectorAll('button'))el.disabled=false;
     }
    };
    line.append(button);
   }
   pending.append(line);
  }
 }
 async function loadMember(action='profile'){
  if(!demo)return;
  try{
   const data=await stock(action,{});
   renderMember(data.profile);
   memberAlert.textContent=action==='register'?'Тестовый профиль создан. Можно проверить заказ.':'';
  }catch{memberAlert.textContent='Кабинет временно недоступен. Обновите страницу.'}
 }
 if(demo){
  get('installerTitle').textContent='Кабинет монтажника';
  get('memberBadge').hidden=false;
  get('memberTools').hidden=true;
  get('memberIntro').hidden=false;
 }
 get('join').onclick=async()=>{
  get('join').disabled=true;
  await loadMember('register');
  get('join').disabled=false;
 };
 loadMember();
 function switchWay(next){
  resetRecovery();
  mode=next;
  extras.hidden=!live;
  if(mode==='trade')extras.open=true;
  showRecap();
  const online=demo&&mode==='site';
  pay.hidden=!online;
  form.hidden=online;
  for(const input of ways.querySelectorAll('input'))input.checked=input.value===mode;
  if(!demo&&!live){
   get('formHelp').textContent='Тестовая страница. Можно проверить оформление без передачи контактов в магазин.';
   form.querySelectorAll('label').forEach(el=>{el.hidden=true;el.querySelector('input,textarea').disabled=true});
   form.querySelector('button').textContent='Проверить оформление';
  }else if(!demo){
   get('formHelp').textContent=mode==='trade'
    ?'Менеджер проверит наличие и подготовит оптовое предложение по всему списку.'
    :'Менеджер подтвердит наличие и сумму. Без онлайн-оплаты.';
   form.querySelector('button').textContent=mode==='trade'?'Запросить оптовый расчёт':'Отправить заявку';
  }else{
   get('formHelp').textContent=mode==='trade'
    ?'Менеджер проверит наличие и подготовит оптовое предложение по всему списку. Предоплата не требуется.'
    :'Менеджер уточнит остатки и сроки по всему списку. Предоплата не требуется.';
   form.querySelector('button').textContent=mode==='trade'?'Проверить оптовый запрос':'Проверить запрос';
   form.querySelectorAll('input,textarea').forEach(el=>el.disabled=true);
   get('formHelp').textContent+=' В демоверсии контакты не нужны.';
  }
  status.textContent='';
 }
 function row(p,i){
  const block=create('article',null,'cart-line');
  const current=catalogIndex?.byKey?.get(p.key),url=current?.url;
  const product=create('div',null,'cart-product');
  const media=create(url?'a':'div',null,'cart-thumb');
  if(url){media.href=url;media.setAttribute('aria-label','Открыть товар '+p.sku)}
  const image=current?.image;
  if(image&&(/^(?:https:\/\/|\/assets\/|\/images\/)/i.test(image))){
   const img=create('img');img.src=image;img.alt='';img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';
   img.onerror=()=>{if(current.imageFallback&&img.getAttribute('src')!==current.imageFallback){img.src=current.imageFallback;return}media.replaceChildren(create('span','Фото уточняется'))};
   media.append(img);
  }else media.append(create('span',catalogIndex?'Фото уточняется':''));
  const main=create('div',null,'cart-product-name');
  const sku=create('small',(current?.brand&&current.brand!=='Бренд не указан'?current.brand+' · ':'')+'Арт. '+(p.sku||'—'));
  const name=create(url?'a':'strong',current?.name||p.name,'cart-name');if(url)name.href=url;
  let availability=demo?'Проверка…':'Наличие уточняется';
  if(!demo&&current){
   const stock=current.offerStock;
   if(current.offerAvailability==='many')availability='В наличии: много';
   if(current.offerAvailability==='out')availability='Нет в наличии';
   if(current.offerAvailability==='available'&&Number.isFinite(stock)&&stock>0){
    availability='В наличии: '+stock+' '+current.unit;
    if(p.quantity>stock)availability+=' · Срок поставки ещё '+(p.quantity-stock)+' '+current.unit+' уточнит менеджер';
   }
  }
  main.append(sku,name,create('span',availability,'availability'));
  if(current?.priceWarning)main.append(create('small',current.priceWarning));
  product.append(media,main);
  const controls=create('div',null,'quantity');
  const step=create('div',null,'cart-stepper');
  const qty=create('input');
  qty.type='number';qty.min='1';qty.step='1';qty.max='2147483647';qty.required=true;
  qty.value=p.quantity;qty.setAttribute('aria-label','Количество '+p.sku);
  const minus=create('button','−'),plus=create('button','+');
  minus.type=plus.type='button';minus.setAttribute('aria-label','Уменьшить количество '+p.sku);plus.setAttribute('aria-label','Увеличить количество '+p.sku);
  minus.disabled=Number(p.quantity)<=1||sending;plus.disabled=Number(p.quantity)>=2147483647||sending;qty.disabled=sending;
  function change(n,selector){
   if(sending||!Number.isSafeInteger(n)||n<1||n>2147483647)return;
   p.quantity=n;save();
   items.children[i]?.querySelector(selector)?.focus({preventScroll:true});
  }
  minus.onclick=()=>change(Number(p.quantity)-1,'.cart-stepper button:first-child');
  plus.onclick=()=>change(Number(p.quantity)+1,'.cart-stepper button:last-child');
  qty.onchange=()=>{
   if(!qty.checkValidity()){qty.reportValidity();qty.value=p.quantity;return}
   change(qty.valueAsNumber,'input');
  };
  step.append(minus,qty,plus);controls.append(step,create('span',p.unit||'шт.'));
  const remove=create('button','Убрать','text-action cart-remove');remove.type='button';remove.disabled=sending;
  remove.setAttribute('aria-label','Убрать '+p.sku);
  remove.onclick=()=>{
   if(sending)return;
   lastRemoved={item:{...p},index:i};cart.splice(i,1);
   undo.querySelector('span').textContent='Убрана позиция '+p.sku;undo.hidden=false;save();
  };
  block.append(product,controls,create('div','Расчёт…','line-price'),remove);
  return block;
 }
 function unavailable(message){
  reserve.disabled=true;
  reserve.textContent='Онлайн-оплата недоступна';
  get('stockSummary').textContent=message;
 }
 const balanceNote=create('p');
 balanceNote.hidden=true;
 balanceNote.setAttribute('role','status');
 items.before(balanceNote);
 function summarizeStock(){
  balanceNote.hidden=!cart.length||demo||!catalogIndex;
  if(balanceNote.hidden)return;
  let complete=0,short=0;
  const dates=new Set();
  for(const row of cart){
   const item=catalogIndex.byKey.get(row.key);
   if(item?.offerDate)dates.add(item.offerDate);
   if(item?.offerAvailability==='available'&&Number.isFinite(item.offerStock)){
    if(row.quantity<=item.offerStock)complete++;else short++;
   }else if(item?.offerAvailability==='out')short++;
  }
  const unknown=cart.length-complete-short;
  const parts=['Хватает на складе — '+complete+' из '+cart.length];
  if(short)parts.push('не хватает — '+short);
  if(unknown)parts.push('количество уточняется — '+unknown);
  if(dates.size===1)parts.push('остатки на '+[...dates][0].split('-').reverse().join('.'));
  balanceNote.textContent=parts.join(' · ')+'. '+(short||unknown?'Срок поставки уточнит менеджер.':'Наличие подтвердит менеджер при оформлении.');
 }
 async function draw(){
  resetRecovery();
  get('tryFailure').hidden=!demo||!cart.length;
  const stamp=++version;
  expected=null;
  get('checkout').hidden=!cart.length;
  syncBar();
  if(!demo)syncNames();
  get('requestCount').textContent=cart.length?'Позиций в корзине — '+cart.length:'Корзина пуста';
  items.replaceChildren(...cart.map(row));
  if(!cart.length){
   const empty=create('div',null,'cart-empty');
   empty.append(create('h3','Добавьте товары в корзину'),create('p','Найдите товары по артикулу или загрузите список для объекта.'));
   for(const [text,href] of [['В каталог','/catalog/'],['Заказ по списку','#bulk']]){const link=create('a',text,text==='В каталог'?'btn':'text-action');link.href=href;empty.append(link)}
   items.append(empty);
  }
  // Catalogue, cart and import use the same exact identities and current manufacturer names.
  if(cart.length&&!catalogIndex&&window.sitePrices){
   try{catalogIndex=await window.sitePrices()}catch{}
   if(stamp!==version)return;
   if(catalogIndex){if(!demo)syncNames();items.replaceChildren(...cart.map(row))}
  }
  summarizeStock();
  const total=window.showEstimate(cart,describe());
  if(!cart.length||!demo)return total;
  reserve.disabled=true;reserve.textContent='Проверяем остатки…';
  get('stockSummary').textContent='';
  try{
   const [amount,quote]=await Promise.all([total,stock('quote',{lines:lines()})]);
   if(stamp!==version)return;
   const labels={unknown:'Наличие уточняется',out:'Нет в наличии',short:'Недостаточно на складе',ok:'Есть на складе'};
   quote.status.forEach((value,i)=>{
    const el=items.children[i].querySelector('.availability');
    el.dataset.state=value;
    el.textContent=labels[value]||labels.unknown;
   });
   if(!quote.total||quote.status.some(v=>v!=='ok')){
    unavailable('Не все позиции доступны. Измените количество, уберите недоступные товары или уточните поставку у менеджера.');return;
   }
   if(!amount||quote.total!==amount){
    unavailable('Сумму нужно перепроверить. Обновите страницу.');return;
   }
   expected=amount;
   get('stockSummary').textContent='Все позиции доступны по данным тестового склада.';
   reserve.disabled=false;
   reserve.textContent='Оплатить '+money(expected)+' · тест';
  }catch{
   if(stamp!==version)return;
   items.querySelectorAll('.availability').forEach(el=>el.textContent='Наличие уточняется');
   unavailable('Не удалось проверить склад. Обновите страницу или запросите расчёт.');
  }
 }
 get('demoInfo').hidden=!demo;
 ways.hidden=false;
 ways.onchange=e=>switchWay(e.target.value);
 get('ask').onclick=()=>switchWay('inquiry');
 get('sampleCart').onclick=()=>{
  const area=get('quick').querySelector('textarea');
  if(area.value&&!confirm('Заменить введённый список примером? Товары в корзине останутся.'))return;
  get('quick').open=true;
  area.value='PA11008 10\nHC-1057260 2';
  area.dispatchEvent(new Event('input'));
  get('checkRows').click();
  get('quick').scrollIntoView();
 };
 reserve.onclick=async()=>{
  if(!demo||!expected||token||reserve.disabled||!checkAddress())return;
  const stamp=version;
  reserve.disabled=true;
  try{
   const result=await stock('hold',{lines:lines(),expected,method:method()});
   if(!result.token||result.total!==expected||stamp!==version||mode!=='site'){
    if(result.token)await stock('release',{token:result.token});
    if(stamp===version){await draw();status.textContent='Состав или наличие изменились. Проверьте корзину ещё раз.'}
    return;
   }
   token=result.token;
   get('payTitle').textContent='Тестовая оплата';
   get('paymentAmount').textContent='За товары '+money(result.total);
   get('paymentMethod').textContent=describe(true);
   get('paymentNote').textContent='Тестовый резерв действует 2 минуты. Карта не нужна, деньги не спишутся.';
   get('finishPayment').hidden=false;
   get('finishPayment').disabled=false;
   get('cancelPayment').disabled=false;
   modal.showModal();
  }catch{unavailable('Склад не подтвердил резерв. Обновите корзину.')}
 };
 async function release(complete=false){
  const current=token;token=null;
  if(!current)return false;
  try{return await stock(complete?'complete':'release',{token:current})}catch{return null}
 }
 get('finishPayment').onclick=async()=>{
  get('finishPayment').disabled=true;
  get('cancelPayment').disabled=true;
  const result=await release(true);
  const ok=result?.released;
  get('finishPayment').hidden=true;
  get('cancelPayment').disabled=false;
  get('payTitle').textContent=ok?'Проверка завершена':'Резерв не подтверждён';
  get('paymentNote').textContent=ok?'Тестовый резерв снят. Реального заказа и списания не было. Корзина сохранена.':'Деньги не списаны. Закройте окно и проверьте наличие ещё раз.';
  if(result?.recorded){
   get('paymentNote').textContent='Тестовый заказ ждёт получения в кабинете монтажника. Подтвердите получение, чтобы увидеть сумму покупок. Реального заказа и списания не было.';
   get('cancelPayment').textContent='Перейти в кабинет';
   modal.dataset.member='yes';
   await loadMember();
  }
 };
 get('cancelPayment').onclick=()=>modal.close();
 modal.onclose=async()=>{
  await release();
  draw();
  if(modal.dataset.member){
   delete modal.dataset.member;
   get('cancelPayment').textContent='Вернуться в корзину';
   installer.scrollIntoView({block:'center'});
  }
 };
 const phone=form.elements.namedItem('phone');
 const customer=form.elements.namedItem('name');
 function validateContacts(){
  const digits=phone.value.replace(/[^0-9]/g,'');
  phone.setCustomValidity(phone.value&&(!/^\+?[0-9() .-]+$/.test(phone.value.trim())||digits.length<10||digits.length>15)?'Проверьте телефон. Введите от 10 до 15 цифр с кодом города или оператора.':'');
  customer.setCustomValidity(customer.value&&!customer.value.trim()?'Укажите имя или название компании.':'');
 }
 if(live){
  form.addEventListener('input',validateContacts);
  form.addEventListener('invalid',event=>{if(extras.contains(event.target))extras.open=true},true);
 }
 form.onsubmit=async e=>{
  if(live){validateContacts();if(!form.reportValidity()){e.preventDefault();return}}
  e.preventDefault();
  if(sending||!cart.length||!checkAddress())return;
  if(!demo&&!live){recover(true);return}
  if(demo){
   status.textContent=(mode==='trade'?'Оптовый запрос':'Запрос наличия')+' · позиций — '+cart.length+'. '+describe(true)+' Это пример. Данные не отправлены.';
   status.scrollIntoView({block:'nearest'});return;
  }
  const button=form.querySelector('button[type=submit]');
  const submitted=JSON.stringify(cart);
  const trade=mode==='trade';
  const f=new FormData(form);
  const channel=method(),priceMode=trade?'trade':'site';
  // Keep the outcome tied to this submission and this consent, even across a settings change.
  const tracker=window.tdStats;
  const track=outcome=>{
   if(tracker&&tracker===window.tdStats)try{tracker.order?.(outcome,priceMode,channel)}catch{}
  };
  const fields=[...form.querySelectorAll('input,textarea'),...ways.querySelectorAll('input'),get('fulfil')];
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),15000);
  resetRecovery();
  sending=true;syncBar();
  items.querySelectorAll('button,input').forEach(el=>el.disabled=true);
  get('undoRemove').disabled=true;
  fields.forEach(el=>el.disabled=true);
  button.disabled=true;button.textContent='Отправляем…';status.textContent='';
  let confirmed=false;
  track('start');
  try{
   const response=await fetch('https://technodom-order-form.r6v5v62m2h.workers.dev/',{
    method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,referrerPolicy:'no-referrer',
    body:JSON.stringify({name:f.get('name').trim(),phone:f.get('phone').trim(),email:f.get('email'),comment:[trade?'Запрос оптового расчёта.':'',describe(true),f.get('comment'),
     ...cart.map(x=>{const current=catalogIndex?.byKey?.get(x.key);return current?.priceWarning?'Проверить '+x.sku+' ('+x.name+'): '+current.priceWarning:''})].filter(Boolean).join('\n'),
     items:cart.map(x=>({sku:x.sku,name:x.name,unit:x.unit,quantity:x.quantity,category:x.retail?'Подбор по заявке':x.category}))})
   });
   const data=await response.json().catch(()=>({}));
   confirmed=response.ok&&data?.success===true;
  }catch{
   // A network timeout can occur after acceptance. Never retry automatically.
  }finally{
   clearTimeout(timeout);
   sending=false;syncBar();
   get('undoRemove').disabled=false;
   items.querySelectorAll('button,input').forEach(el=>el.disabled=false);
   items.querySelectorAll('.cart-stepper').forEach(step=>{const n=step.querySelector('input').valueAsNumber;step.firstElementChild.disabled=n<=1;step.lastElementChild.disabled=n>=2147483647});
   fields.forEach(el=>el.disabled=false);
   button.disabled=false;button.textContent=trade?'Запросить оптовый расчёт':'Отправить заявку';
  }
  track(confirmed?'confirmed':'unconfirmed');
  if(!confirmed){recover();return}
  // A cart changed in a different tab while waiting belongs to the customer.
  const same=JSON.stringify(read())===submitted;
  if(same){cart=[];hideUndo();save()}
  form.reset();address.value='';
  status.textContent=(trade?'Запрос оптового расчёта отправлен.':'Заявка отправлена.')+' Мы свяжемся с вами.'+
    (same?'':' Изменения в корзине сохранены отдельно.');
  reveal(status);
 };
 window.addEventListener('storage',e=>{
  if(e.key==='td-cart'){if(modal.open)modal.close();hideUndo();cart=read();draw()}
 });
 window.addEventListener('td-cart-import',()=>{hideUndo();cart=read();draw()});
 switchWay('site');
 draw().then(()=>{
  if(location.hash==='#checkout'&&cart.length&&!document.activeElement.closest('#checkout input,#checkout textarea,#checkout select,#checkout button')){
   get('checkout').scrollIntoView({block:'start',behavior:'instant'});
  }
 });
})();
