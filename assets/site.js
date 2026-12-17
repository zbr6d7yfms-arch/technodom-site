(()=>{
 const header=document.querySelector('.site-header');
 if(!header)return;
 const icons={
  home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',
  menu:'M3 5H21M3 12H21M3 19H21',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  favorites:'M12 21 3 12C-2 5 7 0 12 7 17 0 26 5 21 12Z',
  compare:'M5 20V10M12 20V4M19 20V13',
  cart:'M2 3H5L8 16H19L22 7H6M10 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0M20 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  close:'M5 5L19 19M19 5L5 19'
 };
 const icon=k=>'<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
 const links=[['favorites','Избранное','/catalog/?view=favorites#selection'],['compare','Сравнение','/catalog/?view=compare#selection'],['cart','Заявка','/request/']];
 const actions=links.map(([k,label,url])=>'<a href="'+url+'">'+icon(k)+label+'<small data-count="'+k+'"></small></a>').join('');
 const catalog='<button type="button" class="mp-open" aria-haspopup="dialog">'+icon('menu')+'Каталог</button>';
 header.classList.add('mp');
 header.innerHTML=`<div class="wrap mp-row"><a href="/"><img class="logo" src="/assets/brand/technodom-logo.png" alt="TECHNODOM — главная"></a>${catalog}
 <form action="/catalog/" role="search"><input aria-label="Поиск по каталогу" type="search" name="q" required placeholder="Товар, бренд или артикул"><button aria-label="Найти">${icon('search')}</button></form>
 <nav class="mp-actions">${actions}</nav></div>
 <nav class="wrap mp-bar"><a href="/request/#projects">Мои объекты</a><a href="/#tasks">Для дома</a><a href="/brands/">Бренды</a><a href="/solutions/">Решения</a><a href="/contacts/">Контакты</a><a href="tel:+79111517474">+7 (911) 151-74-74</a></nav>
 <nav class="mp-bottom" aria-label="Основное меню"><a href="/">${icon('home')}Главная</a>${catalog}${actions}</nav>`;
 const params=new URLSearchParams(location.search);
 header.querySelector('input').value=params.get('q')||'';
 const local=document.getElementById('catalogSearch');
 if(local&&location.pathname==='/catalog/'&&!params.has('view')){
  local.parentElement.classList.add('mp-filters');
  const input=header.querySelector('input');
  input.addEventListener('input',()=>{
   local.value=input.value;
   local.dispatchEvent(new Event('input'));
   document.body.classList.toggle('mp-results',!!(input.value||document.querySelector('#brandFilter')?.value));
  });
  local.addEventListener('input',()=>{input.value=local.value});
 }else if(local)local.placeholder='Искать в этом разделе';
 const hero=document.querySelector('.hero .wrap');
 if(hero){
  const shortcuts=document.createElement('nav');
  shortcuts.className='mp-quick';
  shortcuts.innerHTML='<strong>Быстрый доступ</strong><a href="/catalog/">Весь каталог →</a><a href="/request/#projects">Мои объекты →</a>';
  hero.append(shortcuts);
 }
 const menu=document.createElement('dialog');
 menu.className='mp-dialog';
 menu.setAttribute('aria-label','Разделы каталога');
 const sections=[['pipes','Трубы и фитинги'],['heating','Отопление'],['water','Водоснабжение'],['valves','Арматура и соединения'],['pumps','Насосы'],['tools','Монтаж и инструмент'],['waste','Канализация'],['collectors','Коллекторы'],['other','Прочие товары']];
 menu.innerHTML=`<div><a href="/catalog/">Весь каталог →</a><button aria-label="Закрыть">${icon('close')}</button></div>
 <nav><a href="/catalog/heating/?type=Котлы">Котлы</a>${sections.map(([key,label])=>'<a href="/catalog/'+key+'/">'+label+'</a>').join('')}</nav>
 <footer><a href="/request/#projects">Мои объекты</a><a href="/#tasks">Для дома</a><a href="/brands/">Бренды</a><a href="/solutions/">Решения</a><a href="/library/">Техническая информация</a><a href="/about/">О компании</a><a href="/contacts/">Контакты</a></footer>`;
 document.body.append(menu);
 header.querySelectorAll('.mp-open').forEach(b=>b.onclick=()=>menu.showModal());
 menu.onclick=e=>{if(e.target===menu||e.target.closest('button,a'))menu.close()};
 function update(){
  header.querySelectorAll('[data-count]').forEach(el=>{
   const n=JSON.parse(localStorage.getItem('td-'+el.dataset.count)||'[]').length;
   el.textContent=n||'';
  });
 }
 for(const event of ['storage','pageshow','td-update'])window.addEventListener(event,update);
 document.addEventListener('click',()=>queueMicrotask(update));
 update();
 document.body.classList.add('mp-ready');
 if(params.get('q')||params.get('view'))document.body.classList.add('mp-results');
})();
(()=>{
 const main=document.querySelector('main');
 if(!main)return;
 const plans=[
 ['04','Заменить радиатор','Уточните тепловую мощность, межосевое расстояние, тип подключения и рабочее давление. Проверьте, есть ли крепления в комплекте.',['heating','Радиаторы','радиатор'],['heating','Крепления','кронштейн'],['valves','Регулировка','термостат']],
 ['01','Провести воду в доме','Для полипропиленовой системы сверьте диаметр, серию труб и допустимую температуру. Посчитайте повороты и точки подключения.',['pipes','Трубы','труба полипропилен'],['pipes','Муфты','муфта полипропилен'],['pipes','Угольники','угольник полипропилен']],
 ['19','Подобрать насос','Для водоснабжения из скважины уточните глубину, уровень воды, нужный напор и расход. Состав обвязки зависит от автоматики насоса.',['pumps','Насосы','насос скважин'],['valves','Обратные клапаны','клапан обратный'],['heating','Гидроаккумуляторы','гидроаккумулятор']],
 ['03','Обустроить канализацию','Выберите внутреннюю или наружную систему. Сверьте диаметр, углы поворотов и тип соединений.',['waste','Трубы','труба'],['waste','Отводы','отвод'],['waste','Тройники','тройник']]
 ];
 function guide(plan){
  const [code,name,text,...parts]=plan;
  const card=document.createElement('article');
  card.className='td-guide';
  card.innerHTML='<h3></h3><p></p><nav></nav>';
  card.querySelector('h3').textContent=name;
  card.querySelector('p').textContent=text;
  for(const [group,label,term] of parts){
   const link=document.createElement('a');
   link.href='/catalog/'+group+'/?q='+encodeURIComponent(term)+'&guide=1#catalogSearch';
   link.textContent=label+' →';
   card.querySelector('nav').append(link);
  }
  return card;
 }
 const home=document.querySelector('#tasks>div');
 if(home)home.replaceChildren(...plans.map(guide));
 window.tdGuide=(product,box)=>{
  const plan=plans.find(([code])=>product.category?.startsWith(code+'.'));
  if(!plan)return;
  const card=guide(plan);
  card.querySelector('h3').textContent='Что ещё проверить при подборе';
  card.querySelector('p').append(' Ссылки ведут в каталог. Совместимость конкретных моделей уточните у менеджера.');
  box.append(card);
 };
 if(location.hash==='#projects'&&document.getElementById('projects')){
  const details=document.getElementById('projects').closest('details');
  details.open=true;details.scrollIntoView();
 }
})();

(()=>{
 const input=document.querySelector('.mp input');
 if(!input)return;
 const list=document.createElement('datalist');
 list.id='mp-hints';input.after(list);input.setAttribute('list',list.id);
 let source;
 input.addEventListener('input',async()=>{
  list.replaceChildren();
  if(input.value.trim().length<2)return;
  try{
   source??=document.querySelector('[data-catalog]')?window.TD_PRODUCTS_PROMISE:
    fetch('/assets/fast/list.json').then(r=>r.json()).then(({rows,keys})=>rows.map(row=>({name:row[keys.indexOf('name')],sku:row[keys.indexOf('sku')]})));
   const products=await source;
   const term=input.value.trim().toLowerCase();
   if(term.length<2)return;
   list.replaceChildren();
   const seen=new Set();
   for(const p of products){
    const sku=String(p.sku||'');
    const value=sku.toLowerCase().startsWith(term)?sku:p.name;
    if(!value||seen.has(value)||!value.toLowerCase().includes(term))continue;
    seen.add(value);list.append(new Option(value===sku?p.name:sku,value));
    if(seen.size===6)break;
   }
  }catch{source=null}
 });
 const recent=document.querySelector('.shop');
 if(recent){
  const entries=JSON.parse(localStorage.getItem('td-recent')||'[]');
  if(!entries.length)return;
  const section=document.createElement('section');
  section.className='wrap shop';
  section.innerHTML='<div><h2>Недавно просмотренные</h2></div><nav></nav>';
  for(const entry of entries){
   if(!entry.path.startsWith('/catalog/'))continue;
   const a=document.createElement('a');a.href=entry.path;a.textContent=entry.name;
   section.querySelector('nav').append(a);
  }
  recent.after(section);
 }
})();
window.addEventListener('pageshow',()=>document.querySelectorAll('.step').forEach(el=>el.sync?.()));

(()=>{
 const hero=document.querySelector('main .hero');
 if(!hero)return;
 const ribbon=document.createElement('div');
 ribbon.className='winter';
 ribbon.innerHTML='<strong>С наступающим Новым годом и Рождеством!</strong><span>Тепла и уюта вашему дому</span>';
 for(let n=0;n<40;n++){
  if(n>=10&&n<=30)continue;
  const flake=document.createElement('i');
  flake.setAttribute('aria-hidden','true');
  flake.textContent=n%4?'•':'❄';
  flake.style.cssText='left:'+n*2.5+'%;top:'+(n*31%100)+'%;animation-delay:-'+(n%9)+'s;font-size:'+(9+n%5*3)+'px';
  ribbon.append(flake);
 }
 hero.before(ribbon);
})();

// Opt-in site statistics. No third-party requests before the visitor agrees.
;(()=>{
 if(location.origin!=='https://www.technodom.pro'||window.top!==window||
    navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true||
    document.body.matches('[data-owner-preview],[data-stock-demo]')||
    document.querySelector('script[data-counter]'))return;
 const sheet=document.createElement('link');
 sheet.rel='stylesheet';sheet.href='/assets/metrika.css?v=10';
 const script=document.createElement('script');
 script.dataset.counter='115157489';
 script.src='/assets/measure.js?v=10';
 document.head.append(sheet,script);
})();
