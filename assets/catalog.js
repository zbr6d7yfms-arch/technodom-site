(()=>{const root=document.querySelector('[data-catalog]');if(!root)return;const grid=document.querySelector('#products'),status=document.querySelector('#resultsCount'),q=document.querySelector('#catalogSearch'),brand=document.querySelector('#brandFilter'),sort=document.querySelector('#sortFilter'),more=document.querySelector('#loadMore');const group=root.dataset.group||'all';const exactCategory=root.dataset.category||'';const initialQuery=new URLSearchParams(location.search).get('q')||'';if(initialQuery)q.value=initialQuery;let all=[],filtered=[],shown=0;const pageSize=24;const groupFor=value=>{const c=String(value||'').trim();if(c.startsWith('03.')||c.startsWith('03 '))return'waste';if(['01','02','21','22','24','27','29'].some(x=>c.startsWith(x+'.')))return'pipes';if(c.startsWith('07.'))return'collectors';if(c.startsWith('12.'))return'water';if(c.startsWith('19.'))return'pumps';if(['11','17'].some(x=>c.startsWith(x+'.')))return'tools';if(c.startsWith('18.')||c.startsWith('20.')||['05','06','08','09','10','25'].some(x=>c.startsWith(x+'.')))return'valves';if(['04','13','16','23','26'].some(x=>c.startsWith(x+'.')))return'heating';if(c.startsWith('30.'))return'sanitary';if(c.startsWith('36.'))return'other';if(c.startsWith('14.')||c.startsWith('15.'))return'tools';return'other'};const title=p=>p.official_name||p.guide?.title||p.name||'Товар без названия';const productUrl=p=>window.TD_SEO_ROUTES?.[JSON.stringify([String(p.sku||''),String(p.name||''),String(p.catalog_category||p.category||'')])]||'/product/?sku='+encodeURIComponent(p.sku||'')+'&name='+encodeURIComponent(p.name||'')+'&category='+encodeURIComponent(p.catalog_category||p.category||'');const tools=document.createElement('div');
tools.className='td-picks';
tools.innerHTML='<a href="/catalog/?view=favorites#selection">Избранное</a><a href="/catalog/?view=compare#selection">Сравнение</a><a href="/request/#bulk">Заказ по списку или Excel</a>';
const selection=document.createElement('section');
selection.id='selection';
selection.style.scrollMarginTop='110px';
(root.querySelector('.page-intro')||q.parentElement).after(selection);
const view=new URLSearchParams(location.search).get('view');
function drawSelection(){
 if(!['favorites','compare'].includes(view))return;
 selection.replaceChildren();
 const heading=document.createElement('h2');
 heading.textContent=view==='favorites'?'Избранное':'Сравнение товаров';
 selection.append(heading);
 const keys=JSON.parse(localStorage.getItem('td-'+view)||'[]').map(x=>x.key);
 const items=all.filter(p=>keys.includes(JSON.stringify([p.sku,p.name,p.catalog_category||p.category])));
 if(!items.length){selection.append('Список пуст. Добавьте товары ниже.');return}
 if(view==='favorites'){
  const wrap=document.createElement('div');
  wrap.className='product-grid';
  items.forEach(p=>wrap.append(makeCard(p)));
  selection.append(wrap);
  return;
 }
 const table=document.createElement('table');
 const specs=labels;
 for(const [i,label] of ['Товар','Артикул','Категория','Цена',...specs,''].entries()){
  if(i>=4&&i<4+specs.length&&!items.some(p=>p.filters?.[i-4]!=null))continue;
  const row=table.insertRow();
  row.insertCell().textContent=label;
  for(const p of items){
   const cell=row.insertCell();
   if(i===0){
    const link=document.createElement('a');
    link.href=productUrl(p);link.textContent=title(p);cell.append(link);
   }else if(i===4+specs.length)window.tdPick(cell,p,productUrl(p));
   else cell.textContent=[null,p.sku,p.category,p.price!=null?p.price+' ₽ / '+p.unit:'По запросу',...(p.filters||[])][i]||'—';
  }
 }
 const scroll=document.createElement('div');
 scroll.style.overflowX='auto';scroll.append(table);selection.append(scroll);
}
const {key:productKey,element,facts,stockBadge,balances,quantity,adjust,read,photo}=window.tdGoods;
const modes=element('div','catalog-modes');
const stockOnly=element('input');
stockOnly.type='checkbox';
const inStock=element('label');
inStock.append(stockOnly,window.tdGoods.demo?'В наличии · демо':'В наличии');
brand.setAttribute('aria-label','Бренд');
sort.setAttribute('aria-label','Сортировка');
const availableNow=p=>window.tdGoods.demo?balances.get(productKey(p))>0:
 (p.offerAvailability==='available'&&p.offerStock>0)||p.offerAvailability==='many';
inStock.hidden=true;
const switcher=element('div','layout-toggle');
switcher.setAttribute('role','group');switcher.setAttribute('aria-label','Отображение товаров');
function layout(value){
 root.classList.toggle('as-list',value==='list');
 for(const b of switcher.children)b.setAttribute('aria-pressed',String(b.value===value));
}
for(const [id,text] of [['cards','Карточки'],['list','Список']]){
 const b=element('button','',text);
 b.type='button';b.value=id;
 b.onclick=()=>{layout(id);localStorage.setItem('td-layout',id)};
 switcher.append(b);
}
layout(localStorage.getItem('td-layout')==='list'?'list':'cards');
modes.append(inStock,switcher);
const note=status.nextElementSibling;
if(note)note.textContent=window.tdGoods.demo?'Остатки условные':'Уточняйте остатки перед поездкой';
status.parentElement.append(modes);
stockOnly.onchange=()=>{apply();remember()};
function makeCard(p){
 const card=element('article','product-card');
 const url=productUrl(p);
 const media=element('a','product-media');
 media.href=url;media.setAttribute('aria-label',title(p));
 photo(p,media);
 const info=element('div','card-info');
 const brandLine=element('div','card-brand-line');
 const sku=element('span','product-sku','Арт. '+p.sku);
 if(p.brand&&p.brand!=='Бренд не указан')brandLine.append(element('span','product-brand',p.brand));
 brandLine.append(sku);
 const name=element('h3');
 const link=element('a','',title(p));
 link.href=url;name.append(link);
 const specification=element('div','card-facts');
 for(const f of facts(p).slice(0,3)){
  const mark=element('span','',f.text);
  mark.title=f.label;specification.append(mark);
 }
 if(!specification.children.length)specification.append(element('small','',p.category.replace(/^\d+\.\s*/,'')));
 info.append(brandLine,name,specification,stockBadge(p));
 if(p.priceWarning)info.append(element('small','',p.priceWarning));
 const foot=element('div','product-foot');
 const price=element('div','product-price',p.price>0?window.tdGoods.money(window.tdGoods.cost(p)):'Цена по запросу');
 price.append(element('small','',p.price>0?'за '+(p.unit||'ед.'):'уточните у менеджера'));
 const add=element('button','product-add','В корзину +');
 add.type='button';
 const step=element('div','step');
 const field=quantity(p);
 const minus=element('button','','−'),plus=element('button','','+');
 minus.setAttribute('aria-label','Уменьшить количество '+p.sku);
 plus.setAttribute('aria-label','Увеличить количество '+p.sku);
 step.append(minus,field,plus);
 const id=productKey(p);
 step.sync=cart=>{
  const old=(cart||read()).find(x=>x.key===id);
  add.hidden=!!old;step.hidden=!old;
  field.value=old?.quantity||1;
  info.querySelector('.td-balance').update(Number(field.value));
 };
 const change=(n,source)=>{if(!adjust([[p,n]],source))step.sync()};
 field.min='0';
 field.onchange=()=>{
  if(!field.checkValidity()){step.sync();return}
  const current=Number(read().find(x=>x.key===id)?.quantity||0);
  change(field.valueAsNumber-current);
 };
 minus.onclick=()=>change(-1);plus.onclick=()=>change(1);
 add.onclick=()=>change(1,'catalog');
 step.sync();
 foot.append(price,add,step);
 card.append(media,info,foot);
 window.tdPick(card,p,url);
 return card;
}
function syncCards(){
 const cart=read();
 root.querySelectorAll('.step').forEach(el=>el.sync(cart));
}
window.addEventListener('td-update',syncCards);
window.addEventListener('storage',syncCards);
function render(){const end=Math.min(shown+pageSize,filtered.length);for(let i=shown;i<end;i++){grid.append(makeCard(filtered[i]))}shown=end;status.textContent='Найдено: '+filtered.length.toLocaleString('ru-RU')+' · Показано: '+shown.toLocaleString('ru-RU');more.hidden=shown>=filtered.length;if(!filtered.length){const e=document.createElement('div');e.className='empty';e.textContent=stockOnly.checked?'По этим параметрам нет товаров с подтверждённым наличием. ':'По вашему запросу ничего не найдено. ';
 const reset=element('button','reset-results',stockOnly.checked?'Показать без ограничения по наличию':'Сбросить поиск и фильтры');
 reset.type='button';reset.onclick=()=>{
  if(stockOnly.checked){stockOnly.checked=false;stockOnly.onchange();return}
  brand.value='';q.value='';q.dispatchEvent(new Event('input'));
  document.body.classList.toggle('mp-results',!!view);
 };
 e.append(reset,element('p','','Не нашли нужный товар по артикулу или параметрам?'),Object.assign(element('a','btn','Отправить запрос менеджеру'),{href:'/request/#bulk'}));grid.append(e)}}
const guided=new URLSearchParams(location.search).get('guide')==='1';
if(!Array.from(sort.options).some(o=>o.value==='price-desc'))sort.add(new Option('По цене: сначала дороже','price-desc'));
 for(const o of sort.options){if(o.value==='price')o.textContent='По цене: сначала дешевле';if(o.value==='default')o.textContent='По соответствию / каталогу';}
sort.add(new Option('Сначала в наличии','stock'));
const engine=import('/assets/find.mjs?v=20261222-alt2');
let find,attributes,available=[];
const panel=document.createElement('details');
panel.className='td-options';
panel.innerHTML='<summary>Технические фильтры</summary><div></div><small>При выборе параметра показываем только товары с указанной характеристикой.</small>';
const fields=panel.querySelector('div');
const hint=document.createElement('div');
hint.setAttribute('aria-live','polite');
status.parentElement.before(panel,hint);
const labels=window.tdGoods.titles;
const keys=['material','diameter','pn','connection','kw','circuits','mount','reinforcement','panel','height','length','sections','feed','head','flow','pump','ends','handle','shape','outlets','equipment','inlet','system','joint','thread','size','union','sewer','volume'];
const controls=labels.map((label,i)=>{
 const wrap=document.createElement('label');
 wrap.textContent=label;
 const field=document.createElement('select');
 field.add(new Option('Все варианты',''));
 field.setAttribute('aria-label',label);
 field.onchange=()=>{apply();remember()};
 wrap.append(field);fields.append(wrap);
 return field;
});
const clear=document.createElement('button');
clear.textContent='Сбросить параметры';
clear.type='button';
clear.onclick=()=>{controls.forEach(c=>c.value='');apply();remember()};
fields.append(clear);
const drawer=document.createElement('dialog');
drawer.className='mp-filter-panel';
drawer.innerHTML='<div class="filter-heading"><h2>Технические фильтры</h2><button type="button" aria-label="Закрыть фильтры">×</button></div>';
drawer.querySelector('button').onclick=()=>drawer.close();
const done=document.createElement('button');
done.className='btn';done.type='button';done.textContent='Показать товары';
document.body.append(drawer);
panel.querySelector('summary').onclick=e=>{
 e.preventDefault();
 if(!drawer.contains(fields))drawer.append(fields,panel.querySelector('small'),done);
 drawer.showModal();
};
done.onclick=()=>drawer.close();
drawer.onclick=e=>{if(e.target===drawer)drawer.close()};

function values(p,i){
 return [].concat(p.filters?.[i]??p.technical_specs?.[['material','diameter_mm','pressure_class','connection_sizes'][i]]??[]).map(String);
}
function refine(rows){
 const selected=controls.filter(c=>c.value).length;
 panel.querySelector('summary').textContent='Технические фильтры'+(selected?' · '+selected:'');
 const active=controls.flatMap((c,i)=>c.value?[i]:[]);
 const accepts=(p,skip)=>active.every(i=>i===skip||values(p,i).includes(controls[i].value));
 controls.forEach((c,i)=>{
  const choices=new Set();
  const counts=new Map();
  for(const p of rows)if((p.filters?.[i]!=null||!p.filters)&&accepts(p,i))for(const value of values(p,i)){choices.add(value);counts.set(value,(counts.get(value)||0)+1)}
  const current=c.value;
  if(current)choices.add(current);
  c.parentElement.hidden=!choices.size;
  c.length=1;
  for(const v of [...choices].sort((a,b)=>a.localeCompare(b,'ru',{numeric:true})))c.add(new Option(v+' ('+(counts.get(v)||0)+')',v));
  c.matchCounts=counts;
  c.value=current;
 });
 panel.hidden=!selected&&controls.every(c=>c.parentElement.hidden);
 const result=selected?rows.filter(p=>accepts(p,-1)):rows;
 done.textContent='Показать товары · '+result.length;
 if(selected)panel.querySelector('summary').textContent='Фильтры · '+controls.map((c,i)=>c.value?labels[i]+' — '+c.value:'').filter(Boolean).join(' · ');
 return result;
}
function near(a,b){
 if(Math.abs(a.length-b.length)>1)return false;
 let i=0;
 while(i<a.length&&a[i]===b[i])i++;
 return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i)||
 (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
}
let dictionary;
function suggest(term){
 hint.replaceChildren();
 if(!term)return;
 const advice=attributes.shoppingHelp(term);
 if(advice){
  const [text,links]=advice;
  hint.append(element('p','',text));
  for(const [label,path] of links){
   const a=element('a','more',label+' →');
   const url=new URL(path,location.origin);
   if(stockOnly.checked)url.searchParams.set('stock','1');
   a.href=url.pathname+url.search;
   a.style.cssText='display:inline-block;padding:10px 16px 10px 0';
   hint.append(a);
  }
  return;
 }
 if(filtered.length)return;
 if(!dictionary){
  const freq=new Map();
  for(const p of all)for(const w of (p.name+' '+(p.official_name||p.guide?.title||'')).toLowerCase().match(/[а-яё]{4,}/g)||[])freq.set(w,(freq.get(w)||0)+1);
  dictionary=[...freq.keys()].sort((a,b)=>freq.get(b)-freq.get(a));
 }
 const fixed=term.replace(/[а-яё]{4,}/g,w=>dictionary.includes(w)?w:dictionary.find(v=>near(w,v))||w);
 if(fixed===term||!find(available,fixed).length)return;
 const button=document.createElement('button');
 button.type='button';
 button.className='btn';
 button.textContent='Искать «'+fixed+'»?';
 button.onclick=()=>{q.value=fixed;q.dispatchEvent(new Event('input'));(q.offsetWidth?q:document.querySelector('.mp input')).focus()};
 hint.append(button);
}
const collection=root.dataset.collection||'';
const treatmentBrand=p=>/^(?:аквабрайт|гидротек)$/iu.test(String(p.brand||'').trim());
function treatmentType(p){
 if(!treatmentBrand(p)||!p.category.startsWith('08.'))return '';
 const n=p.name.toLowerCase().replaceAll('ё','е').replace(/^[\s\u00a0]+/,'');
 if(/кронштейн крепления|уплотнительн|прокладок|кран для питьев/.test(n)&&!/^(?:абф-нер[жш]|фильтр|магистральный)/.test(n))return '';
 if(/картридж|карбон блок|пост.?фильтр/.test(n)&&!/корпус|\bфильтр-?дозатор/.test(n))return 'Картриджи';
 if(/корпус|фильтр|система обратного осмоса|трехступенчатая система/.test(n))return 'Фильтры и корпуса';
 return '';
}

const flexible=(code,n)=>code==='17'&&/^(?:подводка|г\/п для воды|комплект г\/п для смесителя)/.test(n);
const defineCollection={
 'boiler-equipment':(c,n)=>c==='23'&&/(?:^|[^а-я])(?:котел|дымоход[а-я]*|котл(?:а|у|е|ом|ов|ами|ы))(?:$|[^а-я])/.test(n)&&!/^водонагреватель/.test(n),
 'water-heaters':(c,n)=>c==='23'&&/^водонагреватель/.test(n),
 'water-filters':(c,n)=>c==='08'&&!/дешламатор|шламо|отоплен|инвертор/.test(n),
 'flexible-connectors':flexible,
 'pipe-clamps':(c,n)=>['01','02','03','06','16','17','21','27','29'].includes(c)&&/^хомут/.test(n)&&!/врезн/.test(n),
 'mounting-tools':(c,n)=>((c==='17'&&!flexible(c,n)&&!/кольцо уплотнит|^заглушка|^плита|^скоб|^дюбель|^подложка|^шина|^фиксатор/.test(n))||
  (['01','02','21','27'].includes(c)&&/сварочн|зачистк|резак|ножниц|труборез|трубогиб|пресс-инструм/.test(n))),
};
const collectionMatch=p=>collection==='water-treatment'?!!treatmentType(p):!collection||!!defineCollection[collection]?.(p.category.slice(0,2),p.name.toLowerCase().replaceAll('ё','е'));
const types=new WeakMap();
function classify(p){
 if(types.has(p))return types.get(p);
 const code=p.category.slice(0,2),name=p.name.toLowerCase().replaceAll('ё','е');
 let type=p.category.slice(4).trim(),detail='';
 if(treatmentType(p))type=treatmentType(p);
 else if(code==='05'&&attributes?.isBallValve(p))type='Шаровые краны';
 else if(code==='07')type=/коллектор(?![а-я])|коллекторн(?:ый блок|ая группа)/.test(name)?'Коллекторы':'Комплектующие коллекторов';
 else if(code==='23'){
  if(/котел/.test(name)){
   type='Котельное оборудование';
   detail=/газов/.test(name)?'Газовые':/электр/.test(name)?'Электрические':'Другие';
  }else type=/водонагревател/.test(name)?'Водонагреватели':'Прочее оборудование';
 }else if(['01','02','03','21','22','27','29'].includes(code)){
  const material={'01':'Полипропилен','02':'Металлопластик','03':'Канализация','21':'Нержавеющая сталь','27':'ПНД','29':'Сталь'};
  const fittings=[...(code==='21'?[['Резьбовые вставки',/вставк.*резьб/]]:[]),['Тройники',/тройник/],['Уголки и отводы',/угол|отвод/],['Муфты',/муфт/],['Заглушки',/заглуш/],['Крестовины',/крестовин/],['Переходники',/переход/],['Водорозетки',/водорозет/],['Соединители',/соединит|фитинг|седло|обвод|штуцер|ниппель|американк|патрубок|вварное|фланец/]];
  const kind=fittings.find(([,re])=>re.test(name));
  if(/сварочн|зачистк|резак|ножниц|труборез|инструмент|трубогиб/.test(name))type='Инструмент';
  else if(attributes?.isPipeProduct(p)){type='Трубы';detail=material[code]||''}
  else if(/кран|клапан|вентиль/.test(name))type='Краны и клапаны';
  else if(kind){type='Фитинги';detail=kind[0]}
  else type='Другие комплектующие';
  if(code==='03'&&group==='all'&&type==='Фитинги')detail='Канализация'
 }else if(code==='19'){
  type='Насосы и комплектующие';
  detail=/^(поплавок|оголовок|скважинный адаптер)/.test(name)?'Комплектующие':[['Циркуляционные',/цирк(?:уляц|[. ])/],['Скважинные',/скважинн[а-я]* насос/],['Дренажные',/^(?!поплавок).*дренаж/],['Насосные станции',/насосная станция/],['Поверхностные',/поверхностн/]].find(([,re])=>re.test(name))?.[0]||'Другие';
 }else if(code==='04')type=/радиатор(?![а-я])/.test(name)?'Радиаторы':'Комплектующие радиаторов';
 if(code==='16'){
  if(/^(?:труба |pe-?rt |pe-?xa |универсальная труба )/.test(name))detail='Трубы для контуров';
  else if(/терморегулятор|термостат|электротерм|сервопривод|электропривод/.test(name))detail='Управление температурой';
  else detail='Другие комплектующие';
 }
 if(type==='Коллекторы')detail=/в сборе/.test(name)?'В сборе':'Другие коллекторы';
 if(type==='Комплектующие радиаторов')detail=/комплект/.test(name)?'Монтажные комплекты':'Другие комплектующие';
 const path=[type,detail];types.set(p,path);return path;
}
const filters=document.createElement('section');
filters.className='type-picker';
filters.setAttribute('aria-label','Подкатегории');
const toolbar=q.closest('.catalog-toolbar');
const oldLinks=root.querySelector('.subcategory-links');
if(oldLinks){
 const details=document.createElement('details');
 details.className='more-groups';
 details.innerHTML='<summary>Все разделы по материалам и системам</summary>';
 oldLinks.before(details);details.append(oldLinks);
}
toolbar.before(filters);
const queryParams=new URLSearchParams(location.search);
let chosen=[queryParams.get('type')==='Котлы'?'Котельное оборудование':queryParams.get('type')||'',queryParams.get('kind')||''];
// Task links land on the selection, below the category menu.
const summary=document.createElement('section');
if(location.hash==='#matches'){
 summary.id='matches';
 summary.innerHTML='<a href="/#tasks">← К выбору задачи</a><h2></h2>';
 panel.before(summary);
}
function showSummary(){
 if(!summary.id)return;
 const title=summary.querySelector('h2');
 title.textContent=[chosen[0],chosen[1],q.value.trim(),brand.value].filter(Boolean).join(' · ')||'Товары';
 // Use the same available values as the technical filter drawer.
 summary.querySelectorAll('label,.guided-note,.guided-actions').forEach(el=>el.remove());
 const guides={
  'Радиаторы':[{feed:'Подключение',height:'Высота, мм',length:'Длина, мм',sections:'Число секций',panel:'Тип панели'},'Для панельного радиатора укажите высоту и длину корпуса, для секционного — число секций.','Тип дома, площадь комнаты, межосевое расстояние и требуемая мощность'],
  'Насосы и комплектующие':[{head:'Напор, м',flow:'Расход, л/мин',pump:'Исполнение'},'Фильтры показывают точные значения из каталога. Для выбора насоса проверьте по графику, какой расход он даёт при нужном напоре.','Условия работы, требуемый расход и напор'],
  'Трубы':[{diameter:'Диаметр, мм',pn:'Класс PN',reinforcement:'Армирование'},'Сверьте маркировку трубы и назначение. Для горячей воды проверьте допустимое давление при рабочей температуре.','Назначение трубы, размеры и температура воды'],
  'Системы напольного отопления':[{diameter:'Диаметр, мм',material:'Материал'},chosen[1]!=='Трубы для контуров'&&chosen[1]!=='Управление температурой'?'Выберите раздел по типу оборудования. Для расчёта потребуются план помещения, площадь обогрева и тип покрытия.':chosen[1]==='Управление температурой'?'Сверьте напряжение, тип управления и резьбу привода с паспортом оборудования.':'Проверьте толщину стенки, длину бухты и совместимость с коллектором. Уточните единицу продажи — метр или бухта.','Площадь, число контуров и модель коллектора'],
  'Коллекторы':[{outlets:'Выходы',equipment:'Оснащение',inlet:'Вход'},'Сверьте число выходов с количеством контуров. Проверьте, входят ли в поставку расходомеры и соединители.','Количество контуров, диаметр и материал труб'],
  'Комплектующие радиаторов':[{connection:'Соединение',thread:'Резьба'},'Уточните резьбу и состав набора. Кронштейны могут продаваться отдельно.','Модель радиатора, резьба подключения и материал стены']
 };
 if(!Object.hasOwn(guides,chosen[0]))return;
 const [names,note,prompt]=guides[chosen[0]];
 const options=Object.keys(names);
 const hasOptions=options.some(key=>controls[keys.indexOf(key)].options.length>1);
 summary.append(element('p','guided-note',note+(hasOptions?' В скобках указано число позиций с этим параметром.':'')));
 for(const key of options){
  const control=controls[keys.indexOf(key)];
  if(control.parentElement.hidden||control.options.length<2)continue;
  const label=document.createElement('label');
  label.textContent=names[key];
  const field=control.cloneNode(true);
  field.setAttribute('aria-label',names[key]);
  for(const o of field.options)if(o.value)o.textContent=o.value+' ('+(control.matchCounts.get(o.value)||0)+')';
  field.value=control.value;
  field.onchange=()=>{
   control.value=field.value;
   control.dispatchEvent(new Event('change'));
   summary.querySelector('[data-size="'+key+'"]')?.focus({preventScroll:true});
  };
  field.dataset.size=key;
  label.append(field);summary.append(label);
 }
 const actions=element('div','guided-actions');
 const count=filtered.filter(availableNow).length;
 const result=element('strong','', 'По фильтрам — '+filtered.length+' · '+(count?'В наличии — '+count:'Наличие не подтверждено'));
 result.setAttribute('role','status');actions.append(result);
 if(stockOnly.checked||count>0&&count<filtered.length){
  const toggle=element('button','reset-results',stockOnly.checked?'Все варианты по фильтрам':'Только в наличии');
  toggle.type='button';
  toggle.onclick=()=>{stockOnly.checked=!stockOnly.checked;stockOnly.onchange();summary.querySelector('select')?.focus({preventScroll:true})};
  actions.append(toggle);
 }
 if(controls.some((c,i)=>c.value&&keys[i]!=='feed')){
  const clear=element('button','reset-results',chosen[0]==='Радиаторы'?'Сбросить параметры, кроме подключения':'Сбросить параметры');
  clear.type='button';clear.onclick=()=>{
   controls.forEach((c,i)=>{if(keys[i]!=='feed')c.value=''});
   apply();remember();summary.querySelector('select')?.focus({preventScroll:true});
  };
  actions.append(clear);
 }
 const ask=element('a','',count?'Уточнить совместимость':'Уточнить срок и подобрать замену');
 const params=controls.flatMap((c,i)=>c.value?[labels[i]+' — '+c.value]:[]);
 ask.href='mailto:technodom.pro@bk.ru?subject='+encodeURIComponent('Подбор оборудования — '+title.textContent)+'&body='+encodeURIComponent(['Здравствуйте! Помогите проверить совместимость и срок поставки.',title.textContent,...params,prompt+' …'].join('\n'));
 actions.append(ask);
 summary.append(actions);
}
function remember(){
 const u=new URL(location.href);
 if(stockOnly.checked)u.searchParams.set('stock','1');else u.searchParams.delete('stock');
 for(const [key,value] of Object.entries({type:chosen[0],kind:chosen[1],q:q.value.trim(),brand:brand.value,sort:sort.value==='default'&&!summary.id?'':sort.value})){
  if(value)u.searchParams.set(key,value);else u.searchParams.delete(key);
 }
 controls.forEach((c,i)=>c.value?u.searchParams.set(keys[i],c.value):u.searchParams.delete(keys[i]));
 if(u.href!==location.href)history.replaceState(null,'',u);
}
function pick(rows){
 filters.replaceChildren();
 for(let depth=0;depth<2;depth++){
  const counts=new Map();
  for(const p of rows){
   const label=classify(p)[depth];
   if(label)counts.set(label,(counts.get(label)||0)+1);
  }
  if(!counts.size&&!chosen[depth])break;
  if(depth===0&&group==='all'&&!q.value&&!brand.value&&!chosen[0])break;
  const line=document.createElement('div');
  function chip(label,count){
   const b=document.createElement('button');
   b.type='button';b.textContent=label||'Все';
   const n=document.createElement('span');n.textContent=count;b.append(n);
   b.setAttribute('aria-pressed',String(label===chosen[depth]));
   b.onclick=()=>{
    chosen[depth]=label;if(!depth)chosen[1]='';
    controls.forEach(c=>c.value='');
    apply();remember();
   };
   line.append(b);
  }
  chip('',rows.length);
  if(chosen[depth]&&!counts.has(chosen[depth]))counts.set(chosen[depth],0);
  for(const [label,count] of [...counts].sort((a,b)=>b[1]-a[1]))chip(label,count);
  if(counts.size>1||chosen[depth]||depth)filters.append(line);
  if(!chosen[depth]){if(!depth&&counts.size===1)continue;break;}
  rows=rows.filter(p=>classify(p)[depth]===chosen[depth]);
 }
 filters.hidden=!filters.children.length;
 return rows;
}
// Only a submitted search or a deliberate edit can start an event. Page views,
 // sorting, filter changes and history navigation must never replay it.
let landing=location.hash==='#td-search'&&!!initialQuery;
if(landing)history.replaceState(history.state,'',location.pathname+location.search);
let typed=false;
q.addEventListener('input',()=>{typed=true;landing=false;chosen=['',''];controls.forEach(c=>c.value='');remember()});
brand.addEventListener('input',()=>{
 controls.forEach(c=>c.value='');
 document.body.classList.toggle('mp-results',!!(brand.value||q.value||view||chosen.some(Boolean)));
 remember();
});
const alternatives=element('section');
alternatives.id='alternatives';
alternatives.hidden=true;
grid.after(alternatives);
function offerAlternatives(term,rows){
 alternatives.replaceChildren();
 alternatives.hidden=true;
 if(!term||rows.length!==1||view||!attributes.skuKey(term))return;
 const source=rows[0];
 if(availableNow(source)||attributes.skuKey(term)!==attributes.skuKey(source.sku))return;
 const profile=attributes.alternativeProfile(source);
 if(!profile)return;
 // Keep substitutes separate from exact search results. Never change the cart.
 const candidates=all.filter(p=>p.sku!==source.sku&&p.unit===source.unit&&p.category===source.category&&availableNow(p)&&attributes.alternativeProfile(p)===profile);
 const heading=element('h2','',candidates.length?'Похожие товары в наличии':'Уточнить замену');
 const info=element('p','','Арт. '+source.sku+' · '+profile+'. '+(candidates.length?'Перед заменой проверьте совместимость. '+attributes.alternativeAdvice(source):'По этим параметрам нет других товаров с подтверждённым остатком.'));
 alternatives.append(heading,info);
 for(const p of candidates){
  const row=element('a','replacement-item');
  row.href=productUrl(p);
  const cost=window.tdGoods.cost(p);
  row.append(element('strong','',title(p)),element('span','','Арт. '+p.sku),
   stockBadge(p),element('b','',cost?window.tdGoods.money(cost)+' / '+p.unit:'Цена по запросу'));
  alternatives.append(row);
 }
 const ask=element('a','more','Уточнить замену у менеджера →');
 ask.href='mailto:technodom.pro@bk.ru?subject='+encodeURIComponent('Замена '+source.sku)+'&body='+encodeURIComponent('Здравствуйте! Помогите подобрать замену для '+title(source)+' (арт. '+source.sku+'). '+(candidates.length?'Проверьте варианты '+candidates.map(p=>p.sku).join(', ')+'.':''));
 alternatives.append(ask);
 alternatives.hidden=false;
}
function apply(){
 if(!find)return;
 const term=q.value.trim();
 filtered=find(available,term,{classify,guided:guided&&term===initialQuery});
 const brandCartridges=/^(?:картридж(?:и|ей)?\s+(?:гидротек|аквабрайт)|(?:гидротек|аквабрайт)\s+картридж(?:и|ей)?)(?:\s|$)/iu.test(term);
 if(brandCartridges||(collection==='water-treatment'&&/^картридж(?:и|ей)?(?:\s|$)/iu.test(term))){
   filtered=filtered.filter(p=>treatmentType(p)==='Картриджи');
 }

 const type={'котлы':'Котельное оборудование','котел':'Котельное оборудование','котёл':'Котельное оборудование',
  'трубы':'Трубы','фитинги':'Фитинги','радиатор':'Радиаторы','батарея отопления':'Радиаторы',
  'бойлер':'Водонагреватели','бойлеры':'Водонагреватели'}[term.toLowerCase()];
 if(type){
  const direct=filtered.filter(p=>classify(p)[0]===type);
  if(direct.length)filtered=direct;
 }
 offerAlternatives(term,filtered);
 if(stockOnly.checked)filtered=filtered.filter(availableNow);
 suggest(term.toLowerCase());
 const categoryRows=pick(filtered);
 const currentBrand=brand.value;
 const counts=new Map();
 for(const p of categoryRows){
  if(!p.brand||p.brand==='Бренд не указан')continue;
  if(!controls.every((c,i)=>!c.value||values(p,i).includes(c.value)))continue;
  counts.set(p.brand,(counts.get(p.brand)||0)+1);
 }
 brand.length=1;
 for(const [name,count] of [...counts].sort((a,b)=>a[0].localeCompare(b[0],'ru')))brand.add(new Option(name+' ('+count+')',name));
 brand.value=counts.has(currentBrand)?currentBrand:'';
 brand.disabled=!counts.size;
 filtered=refine(brand.value?categoryRows.filter(p=>p.brand===brand.value):categoryRows);
 showSummary();
 if(sort.value==='stock')filtered.sort((a,b)=>Number(availableNow(b))-Number(availableNow(a)));
 if(sort.value==='name')filtered.sort((a,b)=>title(a).localeCompare(title(b),'ru'));
 if(sort.value==='price')filtered.sort((a,b)=>(Number(a.price)||Infinity)-(Number(b.price)||Infinity));
 if(sort.value==='price-desc')filtered.sort((a,b)=>(Number(b.price)||0)-(Number(a.price)||0));
 root.classList.toggle('one-result',filtered.length===1);
 shown=0;grid.replaceChildren();render();
 if(landing||typed){
  const limited=group!=='all'||!!(exactCategory||collection||root.dataset.subtype||brand.value||stockOnly.checked||chosen.some(Boolean)||controls.some(c=>c.value));
  window.tdStats?.search(term,filtered.length===0,limited,landing);
  typed=false;landing=false;
 }
}
more.addEventListener('click',render);
[q,brand,sort].forEach(el=>el.addEventListener('input',apply));
sort.addEventListener('input',remember);
Promise.all([window.TD_PRODUCTS_PROMISE, window.tdGoods.ready,engine]).then(([products,,searchModule])=>{
 find=searchModule.search;
 attributes=searchModule;
 all=products.map(searchModule.enrichAttributes).map(p=>{
  if(!p.category.startsWith('16.')||classify(p)[1]!=='Трубы для контуров')return p;
  const filters=[...(p.filters||[])];
  const size=p.name.match(/(?:^|\s)(?:d|ø)?(12|14|16|17|18|20|25|26|32|40|50|63)\s*(?:[xх×*(]\s*\d|мм)/i);
  if(size)filters[1]??=Number(size[1]);
  if(/pe-?rt/i.test(p.name))filters[0]??='PE-RT';
  else if(/pe-?x-?a/i.test(p.name))filters[0]??='PE-Xa';
  return {...p,filters};
 });
 inStock.hidden=!all.some(availableNow);
 stockOnly.checked=!inStock.hidden&&queryParams.get('stock')==='1';
 const subtype=root.dataset.subtype||'';
 const isPipe=searchModule.isPipeProduct;
 const isTool=p=>/сварочн|нагревател|зачистк|насос ручной|ремонтный комплект|резак для|ножниц.*труб/i.test(String(p.name||''));
 const matchesSubtype=p=>!subtype||(subtype==='pipes'?isPipe(p)&&!isTool(p):subtype==='tools'?isTool(p):!isPipe(p)&&!isTool(p));
 available=all.filter(p=>(exactCategory?p.category===exactCategory:(group==='all'||groupFor(p.category)===group))&&matchesSubtype(p)&&collectionMatch(p));
 const brands=[...new Set(available.map(p=>p.brand).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru'));
 brands.forEach(x=>brand.add(new Option(x,x)));
 if(brands.includes(queryParams.get("brand"))){
 brand.value=queryParams.get("brand");
 document.body.classList.add('mp-results');
}
if(['name','price','price-desc','stock','default'].includes(queryParams.get('sort')))sort.value=queryParams.get('sort');
else if(summary.id&&!initialQuery)sort.value='stock';
apply();
controls.forEach((c,i)=>{const v=queryParams.get(keys[i]);if(v&&Array.from(c.options).some(o=>o.value===v))c.value=v});
if(controls.some(c=>c.value))apply();
// Prices come from this catalogue, not from stale prices saved by the browser.
const prices=new Map(all.map(p=>[productKey(p),window.tdGoods.cost(p)]));
const mini=element('a','estimate-jump');
mini.href='/request/#estimate';
const label=element('span'),amount=element('strong');
mini.append(label,amount,element('b','','К смете →'));
document.body.append(mini);
function updateMini(){
 const cart=read();
 mini.hidden=cart.length===0;
 document.body.classList.toggle('has-estimate',!mini.hidden);
 if(mini.hidden)return;
 let total=0;
 for(const item of cart){
  const cents=prices.get(item.key);
  if(!cents||!Number.isSafeInteger(item.quantity)||item.quantity<1){total=null;break}
  total+=cents*item.quantity;
 }
 label.textContent='В корзине · '+cart.length+' поз.';
 amount.textContent=Number.isSafeInteger(total)?window.tdGoods.money(total):'Уточнить цены';
}
for(const event of ['td-update','storage','pageshow'])window.addEventListener(event,updateMini);
updateMini();
drawSelection();
if(location.hash==='#alternatives'&&!alternatives.hidden)alternatives.scrollIntoView({behavior:'instant'});
if(summary.id)summary.scrollIntoView({behavior:'instant'});
if(location.hash==='#catalogSearch')q.scrollIntoView();if(location.hash==='#selection')selection.scrollIntoView();
root.addEventListener('click',e=>{
 if(e.target.matches('.td-picks button')&&['favorites','compare'].includes(view)){drawSelection();apply()}
})}).catch(()=>{grid.innerHTML='<div class="empty">Не удалось загрузить каталог. Обновите страницу позднее.</div>';status.textContent='Каталог временно недоступен'});})();

