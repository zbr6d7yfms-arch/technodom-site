(()=>{const labels={
  "type": "Тип",
  "nominal_pressure": "Номинальное давление",
  "diameter_mm": "Диаметр, мм",
  "wall_thickness_mm": "Толщина стенки, мм",
  "thread_sizes_from_name": "Размеры резьбы",
  "dimensions_from_name": "Размеры",
  "material": "Материал",
  "color": "Цвет",
  "standard": "Стандарт",
  "pressure_class": "Класс давления",
  "connection_sizes": "Присоединительные размеры",
  "product_type": "Тип изделия",
  "working_pressure": "Рабочее давление",
  "material_family": "Группа материалов",
  "max_working_temperature": "Максимальная рабочая температура",
  "application": "Назначение",
  "system": "Система",
  "nominal_dimensions": "Номинальные размеры",
  "body_material": "Материал корпуса",
  "seal_material": "Материал уплотнения",
  "insert_material": "Материал вставки",
  "connection_type": "Тип соединения",
  "thread_side": "Сторона резьбы",
  "short_term_temperature": "Кратковременная температура",
  "dimensions_as_marked": "Маркировка размеров",
  "nominal_diameter_mm": "Номинальный диаметр, мм",
  "continuous_flow_temperature": "Температура при постоянной подаче",
  "maximum_working_temperature": "Максимальная рабочая температура",
  "service_life": "Срок службы",
  "ring_stiffness": "Кольцевая жёсткость",
  "finish": "Отделка",
  "dimensions_cm": "Размеры, см",
  "nominal_pressure_class": "Класс номинального давления",
  "coating": "Покрытие"
};
const root=document.querySelector('[data-product]');if(!root)return;const params=new URLSearchParams(location.search);const sku=root.dataset.sku||params.get('sku')||'';const name=root.dataset.name||params.get('name')||'';const category=root.dataset.category||params.get('category')||'';const box=document.querySelector('#productDetail');try{
const previous=new URL(document.referrer);
if(previous.origin===location.origin&&/^\/catalog\/(?:[a-z0-9-]+\/){0,2}$/.test(previous.pathname)){
const link=root.querySelector('p > a.more[href="/catalog/"]');
if(link){link.href=previous.pathname+previous.search;link.textContent=previous.searchParams.has('q')?'← К результатам поиска':'← К разделу каталога';}
}
}catch{}window.TD_PRODUCTS_PROMISE.then(products=>{const p=products.find(x=>String(x.sku||'')===sku&&(!name||[x.name,x.official_name,x.legacy_name].includes(name))&&(!category||[x.category,x.catalog_category].includes(category)));if(!p){box.innerHTML='<div class="empty">Товар не найден. Вернитесь в каталог и выберите другую позицию.</div>';return}const title=p.official_name||p.name||'Товар';document.title=title+' — TECHNODOM';const brand=document.createElement('div');brand.className='eyebrow';brand.textContent=p.brand||'Бренд не указан';const h=document.createElement('h1');h.textContent=title;const skuEl=document.createElement('p');skuEl.className='product-sku';skuEl.textContent='Артикул: '+(p.sku||'—');const desc=document.createElement('p');desc.className='lead';desc.textContent=p.description||'Подробное описание уточняйте у менеджера TECHNODOM.';const price=document.createElement('h2');price.textContent=Number(p.price)>0?new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(Number(p.price))+' ₽ / '+(p.unit||'ед.'):'Цена по запросу';const add=document.createElement('button');add.className='btn';add.textContent='Добавить в заявку';add.onclick=()=>{if(!qty.reportValidity())return;const cart=JSON.parse(localStorage.getItem('td-cart')||'[]'),key=JSON.stringify([p.sku||'',p.name||'',p.catalog_category||p.category||'']);const old=cart.find(x=>x.key===key);if(old)old.quantity=Number(old.quantity)+qty.valueAsNumber;else cart.push({key,sku:p.sku||'',name:title,unit:p.unit||'шт.',category:p.category||'',quantity:qty.valueAsNumber});localStorage.setItem('td-cart',JSON.stringify(cart));checkout.hidden=false;add.textContent='Добавлено в заявку ✓'};const media=document.createElement('div');media.className='product-detail-media';if(p.image&&(p.image.startsWith('https://')||p.image.startsWith('http://')||/^\/assets\/(?:catalog-kalde\/kalde-\d+\.(?:jpg|png)|catalog-rommer\/(?:compact|ventil)\.png|catalog-rtp\/rtp-\d+\.jpg|catalog-mvi\/mvi-\d+\.jpg|catalog-valtec\/valtec-(?:tech-)?\d+\.jpg|catalog-proaqua\/proaqua-(?:(?:37360|35609|35610)-)?\d+\.jpg|catalog-dendor\/dendor-(?:47gv|017w|010c|012f|kms|021y)\.jpg|catalog-aq\/aq-\d+(?:-\d+){1,4}\.jpg|catalog-jem\/jem-\d+(?:-\d+){1,4}\.jpg|catalog-al\/al-\d+(?:-\d+){1,4}\.jpg|catalog-en\/en-\d+(?:-\d+){1,4}\.jpg|catalog-unio\/unio-\d+-\d+\.jpg|catalog-reonp?\/reonp?-\d+(?:-\d+){1,4}\.jpg|catalog-stil\/stil-[67]-\d+\.jpg|catalog-je(?:price)?\/je(?:price)?-\d+-\d+\.jpg|catalog-westp?\/westp?-\d+-\d+\.jpg|catalog-vprice\/vp-\d+-\d+\.jpg|catalog-rtpweb\/rtp-\d+\.jpg|catalog-mviweb\/mvi-[a-z0-9-]+\.jpg|catalog-verified\/[a-f0-9]{24}\.jpg|catalog-decast\/decast-\d+-\d+\.jpg)$/.test(p.image))){const img=document.createElement('img');img.src=p.image;img.alt=p.image_scope==='series'?(p.image_caption||'Фото серии производителя')+': '+title:title;img.loading='eager';img.decoding='async';img.onerror=()=>{media.textContent='Фотография уточняется'};media.append(img);if(p.image_scope==='series'){const caption=document.createElement('small');caption.className='product-photo-caption';caption.textContent=p.image_caption||'Фото серии производителя';media.append(caption)}}else{media.textContent='Фотография уточняется'}const actions=document.createElement('div');
actions.className='td-order';
const qty=document.createElement('input');
qty.type='number';qty.min='1';qty.value='1';qty.required=true;
qty.setAttribute('aria-label','Количество');
const checkout=document.createElement('a');
checkout.href='/request/';checkout.textContent='Перейти к заявке →';checkout.hidden=true;
const label=document.createElement('label');
label.append('Количество ',qty,' '+(p.unit||'шт.'));
actions.append(label,add,checkout);
box.replaceChildren(brand,h,skuEl,media,desc,price,actions);
window.tdPick(box,p,location.pathname);
const lists=document.createElement('div');
lists.className='td-picks';
lists.innerHTML='<a href="/catalog/?view=favorites#selection">Открыть избранное</a><a href="/catalog/?view=compare#selection">Сравнить товары</a>';
box.append(lists);window.tdGuide?.(p,box);if(p.technical_specs&&Object.keys(p.technical_specs).length){const sh=document.createElement('h2');sh.textContent='Технические характеристики';const table=document.createElement('div');table.className='info-list';Object.entries(p.technical_specs).forEach(([k,v])=>{if(v===null||v==='')return;const row=document.createElement('div');row.textContent=(labels[k]||k.replaceAll('_',' '))+': '+(Array.isArray(v)?v.join(', '):(typeof v==='object'?JSON.stringify(v):v));table.append(row)});box.append(sh,table)}const links=document.createElement('div');links.className='info-list';if(p.manufacturer_url){const row=document.createElement('div'),a=document.createElement('a');a.href=p.manufacturer_url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Официальная информация производителя';row.append(a);links.append(row)}if(p.technical_documentation_url){const row=document.createElement('div'),a=document.createElement('a');a.href=p.technical_documentation_url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Техническая документация';row.append(a);links.append(row)}if(p.image_source_url){const row=document.createElement('div'),a=document.createElement('a');a.href=p.image_source_url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Источник фотографии';row.append(a);links.append(row)}if(links.childElementCount)box.append(links);
const path=location.pathname+location.search;
const historyItems=JSON.parse(localStorage.getItem('td-recent')||'[]').filter(x=>x.path!==path);
localStorage.setItem('td-recent',JSON.stringify([{name:title,path},...historyItems].slice(0,4)))}).catch(()=>{box.innerHTML='<div class="empty">Не удалось загрузить данные товара.</div>'})})();