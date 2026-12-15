(()=>{const root=document.querySelector('[data-catalog]');if(!root)return;const grid=document.querySelector('#products'),status=document.querySelector('#resultsCount'),q=document.querySelector('#catalogSearch'),brand=document.querySelector('#brandFilter'),sort=document.querySelector('#sortFilter'),more=document.querySelector('#loadMore');const group=root.dataset.group||'all';const exactCategory=root.dataset.category||'';const initialQuery=new URLSearchParams(location.search).get('q')||'';if(initialQuery)q.value=initialQuery;let all=[],filtered=[],shown=0;const pageSize=24;const groupFor=value=>{const c=String(value||'').trim();if(c.startsWith('03.')||c.startsWith('03 '))return'waste';if(['01','02','21','22','24','27','29'].some(x=>c.startsWith(x+'.')))return'pipes';if(c.startsWith('07.'))return'collectors';if(c.startsWith('12.'))return'water';if(c.startsWith('19.'))return'pumps';if(['11','17'].some(x=>c.startsWith(x+'.')))return'tools';if(c.startsWith('18.')||c.startsWith('20.')||['05','06','08','09','10','25'].some(x=>c.startsWith(x+'.')))return'valves';if(['04','13','16','23','26'].some(x=>c.startsWith(x+'.')))return'heating';if(c.startsWith('30.'))return'sanitary';if(c.startsWith('36.'))return'other';if(c.startsWith('14.')||c.startsWith('15.'))return'tools';return'other'};const title=p=>p.official_name||p.name||'Товар без названия';const productUrl=p=>window.TD_SEO_ROUTES?.[JSON.stringify([String(p.sku||''),String(p.name||''),String(p.catalog_category||p.category||'')])]||'/product/?sku='+encodeURIComponent(p.sku||'')+'&name='+encodeURIComponent(p.name||'')+'&category='+encodeURIComponent(p.category||'');const tools=document.createElement('div');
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
 const specs=['Материал','Диаметр, мм','Давление','Соединение'];
 for(const [i,label] of ['Товар','Артикул','Категория','Цена',...specs,''].entries()){
  const row=table.insertRow();
  row.insertCell().textContent=label;
  for(const p of items){
   const cell=row.insertCell();
   if(i===0){
    const link=document.createElement('a');
    link.href=productUrl(p);link.textContent=title(p);cell.append(link);
   }else if(i===8)window.tdPick(cell,p,productUrl(p));
   else cell.textContent=[null,p.sku,p.category,p.price!=null?p.price+' ₽ / '+p.unit:'По запросу',...(p.filters||[])][i]||'—';
  }
 }
 const scroll=document.createElement('div');
 scroll.style.overflowX='auto';scroll.append(table);selection.append(scroll);
}
function makeCard(p){const card=document.createElement('article');card.className='product-card';const media=document.createElement('a');media.className='product-media';media.href=productUrl(p);if(p.image&&(p.image.startsWith('https://')||p.image.startsWith('http://')||/^\/assets\/(?:catalog-kalde\/kalde-\d+\.(?:jpg|png)|catalog-rommer\/(?:compact|ventil)\.png|catalog-rtp\/rtp-\d+\.jpg|catalog-mvi\/mvi-\d+\.jpg|catalog-valtec\/valtec-(?:tech-)?\d+\.jpg|catalog-proaqua\/proaqua-(?:(?:37360|35609|35610)-)?\d+\.jpg|catalog-dendor\/dendor-(?:47gv|017w|010c|012f|kms|021y)\.jpg|catalog-aq\/aq-\d+(?:-\d+){1,4}\.jpg|catalog-jem\/jem-\d+(?:-\d+){1,4}\.jpg|catalog-al\/al-\d+(?:-\d+){1,4}\.jpg|catalog-en\/en-\d+(?:-\d+){1,4}\.jpg|catalog-unio\/unio-\d+-\d+\.jpg|catalog-reonp?\/reonp?-\d+(?:-\d+){1,4}\.jpg|catalog-stil\/stil-[67]-\d+\.jpg|catalog-je(?:price)?\/je(?:price)?-\d+-\d+\.jpg|catalog-westp?\/westp?-\d+-\d+\.jpg|catalog-vprice\/vp-\d+-\d+\.jpg|catalog-rtpweb\/rtp-\d+\.jpg|catalog-mviweb\/mvi-[a-z0-9-]+\.jpg|catalog-verified\/[a-f0-9]{24}\.jpg|catalog-decast\/decast-\d+-\d+\.jpg)$/.test(p.image))){const img=document.createElement('img');img.src=p.image;img.alt=p.image_scope==='series'?(p.image_caption||'Фото серии производителя')+': '+title(p):title(p);img.loading='lazy';img.decoding='async';img.onerror=()=>{media.textContent=p.brand&&p.brand!=='Бренд не указан'?p.brand:'TECHNODOM'};media.append(img)}else{media.textContent='TECHNODOM'}const b=document.createElement('div');b.className='product-brand';b.textContent=p.brand||'Бренд не указан';const h=document.createElement('h3'),link=document.createElement('a');link.href=productUrl(p);link.textContent=title(p);h.append(link);const sku=document.createElement('div');sku.className='product-sku';sku.textContent='Артикул: '+(p.sku||'—');const cat=document.createElement('div');cat.className='product-category';cat.textContent=p.category||'';const foot=document.createElement('div');foot.className='product-foot';const price=document.createElement('div');price.className='product-price';const val=Number(p.price);price.textContent=Number.isFinite(val)&&val>0?new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(val)+' ₽':'Цена по запросу';const unit=document.createElement('small');unit.textContent=val>0?'за '+(p.unit||'ед.'):'уточняйте у менеджера';price.append(unit);const add=document.createElement('button');add.className='product-add';const key=JSON.stringify([p.sku||'',p.name||'',p.catalog_category||p.category||'']);
const step=document.createElement('div');
step.className='step';
step.innerHTML='<button aria-label="Уменьшить количество">−</button><output></output><button aria-label="Увеличить количество">+</button>';
function sync(){
 const entry=JSON.parse(localStorage.getItem('td-cart')||'[]').find(x=>x.key===key);
 add.hidden=!!entry;step.hidden=!entry;
 step.querySelector('output').value=entry?.quantity||0;
}
function change(delta){
 const cart=JSON.parse(localStorage.getItem('td-cart')||'[]');
 const old=cart.find(x=>x.key===key);
 if(old)old.quantity=Number(old.quantity)+delta;
 else if(delta>0)cart.push({key,sku:p.sku||'',name:title(p),unit:p.unit||'шт.',category:p.category||'',quantity:1});
 localStorage.setItem('td-cart',JSON.stringify(cart.filter(x=>x.quantity>0)));
 document.querySelectorAll('.step').forEach(el=>{if(el.cartKey===key)el.sync()});
}
step.cartKey=key;step.sync=sync;
step.firstChild.onclick=()=>change(-1);step.lastChild.onclick=()=>change(1);
add.textContent='В заявку +';add.onclick=()=>change(1);
sync();foot.append(price,add,step);card.append(media,b,h,sku,cat,foot);window.tdPick(card,p,productUrl(p));return card}
function render(){const end=Math.min(shown+pageSize,filtered.length);for(let i=shown;i<end;i++){grid.append(makeCard(filtered[i]))}shown=end;status.textContent='Найдено: '+filtered.length.toLocaleString('ru-RU')+' · Показано: '+shown.toLocaleString('ru-RU');more.hidden=shown>=filtered.length;if(!filtered.length){const e=document.createElement('div');e.className='empty';e.textContent='По вашему запросу ничего не найдено. Измените параметры поиска.';grid.append(e)}}
const guided=new URLSearchParams(location.search).get('guide')==='1';
const searchIndex=new WeakMap();
function normalize(value){
 return value.toLowerCase().replaceAll('ё','е').replaceAll('½','1/2')
  .replace(/шаров(ой|ый)/g,'шаров').replace(/холодн(ая|ой|ого)/g,'холодн')
  .replace(/вод(а|ы|оснабжени[ея])/g,'вод').replace(/(^|[^а-я])трубы(?=$|[^а-я])/g,'$1труба');
}
function matches(product,terms){
 let value=searchIndex.get(product);
 if(!value){
  value=normalize([product.sku,product.name,product.official_name,product.category,product.brand,product.description].join(' '));
  searchIndex.set(product,value);
 }
 return terms.every(t=>typeof t==='string'?value.includes(t):t.test(value));
}
const panel=document.createElement('details');
panel.className='td-options';
panel.innerHTML='<summary>Технические фильтры</summary><div></div><small>При выборе параметра показываем только товары с указанной характеристикой.</small>';
const fields=panel.querySelector('div');
const hint=document.createElement('div');
hint.setAttribute('aria-live','polite');
status.parentElement.before(panel,hint);
const controls=['Материал','Диаметр, мм','Давление PN','Присоединительный размер'].map(label=>{
 const field=document.createElement('select');
 field.add(new Option(label,''));
 field.setAttribute('aria-label',label);
 field.onchange=apply;
 fields.append(field);
 return field;
});
const clear=document.createElement('button');
clear.textContent='Сбросить параметры';
clear.type='button';
clear.onclick=()=>{controls.forEach(c=>c.value='');apply()};
fields.append(clear);
const drawer=document.createElement('dialog');
drawer.className='mp-filter-panel';
drawer.innerHTML='<h2>Технические фильтры</h2>';
const done=document.createElement('button');
done.className='btn';done.type='button';done.textContent='Показать товары';
document.body.append(drawer);
panel.querySelector('summary').onclick=e=>{
 e.preventDefault();
 drawer.append(fields,panel.querySelector('small'),done);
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
 const accepts=(p,skip)=>controls.every((c,i)=>i===skip||!c.value||values(p,i).includes(c.value));
 controls.forEach((c,i)=>{
  const choices=new Set(rows.filter(p=>accepts(p,i)).flatMap(p=>values(p,i)));
  const current=c.value;
  if(current)choices.add(current);
  c.hidden=!choices.size;
  c.length=1;
  for(const v of [...choices].sort((a,b)=>a.localeCompare(b,'ru',{numeric:true})))c.add(new Option(v,v));
  c.value=current;
 });
 panel.hidden=!selected&&controls.every(c=>c.hidden);
 return selected?rows.filter(p=>accepts(p,-1)):rows;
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
 if(filtered.length||!term)return;
 if(!dictionary){
  const freq=new Map();
  for(const p of all)for(const w of p.name.toLowerCase().match(/[а-яё]{4,}/g)||[])freq.set(w,(freq.get(w)||0)+1);
  dictionary=[...freq.keys()].sort((a,b)=>freq.get(b)-freq.get(a));
 }
 const fixed=term.replace(/[а-яё]{4,}/g,w=>dictionary.includes(w)?w:dictionary.find(v=>near(w,v))||w);
 if(fixed===term)return;
 const button=document.createElement('button');
 button.type='button';
 button.className='btn';
 button.textContent='Искать «'+fixed+'»?';
 button.onclick=()=>{q.value=fixed;q.dispatchEvent(new Event('input'));(q.offsetWidth?q:document.querySelector('.mp input')).focus()};
 hint.append(button);
}
function apply(){const term=(q.value||'').toLocaleLowerCase('ru-RU').trim();const terms=normalize(term).split(/\s+/).filter(t=>t!=='для').map(t=>/^\d+(\/\d+)?$/.test(t)?new RegExp('(^|[^0-9/])'+t+'(?![0-9/])'):t);
const subtype=root.dataset.subtype||'';const isPipe=p=>/(^|[\s,])(?:труба|трубы|трубка|трубопровод)(?=$|[\s,])/i.test(String(p.name||''));const isTool=p=>/сварочн|нагревател|зачистк|насос ручной|ремонтный комплект|резак для|ножниц.*труб/i.test(String(p.name||''));const matchesSubtype=p=>!subtype||(subtype==='pipes'?isPipe(p)&&!isTool(p):subtype==='tools'?isTool(p):!isPipe(p)&&!isTool(p));filtered=all.filter(p=>(exactCategory?p.category===exactCategory:(group==='all'||groupFor(p.category)===group))&&matchesSubtype(p)&&(!brand.value||p.brand===brand.value)&&(!term||matches(p,terms)&&(!guided||term!==initialQuery||normalize(p.name).includes(terms[0]))));suggest(term);filtered=refine(filtered);if(sort.value==='name')filtered.sort((a,b)=>title(a).localeCompare(title(b),'ru'));if(sort.value==='price')filtered.sort((a,b)=>(Number(a.price)||Infinity)-(Number(b.price)||Infinity));shown=0;grid.innerHTML='';render()}more.addEventListener('click',render);[q,brand,sort].forEach(el=>el.addEventListener('input',apply));window.TD_PRODUCTS_PROMISE.then(products=>{all=products;const subtype=root.dataset.subtype||'';const isPipe=p=>/(^|[\s,])(?:труба|трубы|трубка|трубопровод)(?=$|[\s,])/i.test(String(p.name||''));const isTool=p=>/сварочн|нагревател|зачистк|насос ручной|ремонтный комплект|резак для|ножниц.*труб/i.test(String(p.name||''));const matchesSubtype=p=>!subtype||(subtype==='pipes'?isPipe(p)&&!isTool(p):subtype==='tools'?isTool(p):!isPipe(p)&&!isTool(p));const brands=[...new Set(all.filter(p=>(exactCategory?p.category===exactCategory:(group==='all'||groupFor(p.category)===group))&&matchesSubtype(p)).map(p=>p.brand).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru'));brands.forEach(x=>{const o=document.createElement('option');o.value=x;o.textContent=x;brand.append(o)});apply();drawSelection();
if(location.hash==='#catalogSearch')q.scrollIntoView();if(location.hash==='#selection')selection.scrollIntoView();
root.addEventListener('click',e=>{
 if(e.target.matches('.td-picks button')&&['favorites','compare'].includes(view)){drawSelection();apply()}
})}).catch(()=>{grid.innerHTML='<div class="empty">Не удалось загрузить каталог. Обновите страницу позднее.</div>';status.textContent='Каталог временно недоступен'});})();