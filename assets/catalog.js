(()=>{const root=document.querySelector('[data-catalog]');if(!root)return;const grid=document.querySelector('#products'),status=document.querySelector('#resultsCount'),q=document.querySelector('#catalogSearch'),brand=document.querySelector('#brandFilter'),sort=document.querySelector('#sortFilter'),more=document.querySelector('#loadMore');const group=root.dataset.group||'all';const exactCategory=root.dataset.category||'';const initial=new URLSearchParams(location.search),initialQuery=initial.get('q')||'';
const categoryCards=root.querySelector('.category-grid');
status.setAttribute('role','status');
q.setAttribute('aria-label','Поиск по каталогу');
brand.setAttribute('aria-label','Фильтр по бренду');
sort.setAttribute('aria-label','Сортировка');if(initialQuery)q.value=initialQuery;let all=[],filtered=[],shown=0;const pageSize=24;const groupFor=value=>{const c=String(value||'').trim();if(c.startsWith('03.')||c.startsWith('03 '))return'waste';if(['01','02','21','22','24','27','29'].some(x=>c.startsWith(x+'.')))return'pipes';if(c.startsWith('07.'))return'collectors';if(c.startsWith('12.'))return'water';if(c.startsWith('19.'))return'pumps';if(['11','17'].some(x=>c.startsWith(x+'.')))return'tools';if(c.startsWith('18.')||c.startsWith('20.')||['05','06','08','09','10','25'].some(x=>c.startsWith(x+'.')))return'valves';if(['04','13','16','23','26'].some(x=>c.startsWith(x+'.')))return'heating';if(c.startsWith('30.'))return'sanitary';if(c.startsWith('36.'))return'other';if(c.startsWith('14.')||c.startsWith('15.'))return'tools';return'other'};const title=p=>p.official_name||p.name||'Товар без названия';const productUrl=p=>window.TD_SEO_ROUTES?.[JSON.stringify([String(p.sku||''),String(p.name||''),String(p.catalog_category||p.category||'')])]||'/product/?sku='+encodeURIComponent(p.sku||'')+'&name='+encodeURIComponent(p.name||'')+'&category='+encodeURIComponent(p.category||'');function render(){const end=Math.min(shown+pageSize,filtered.length);for(let i=shown;i<end;i++){const p=filtered[i],card=document.createElement('article');card.className='product-card';const media=document.createElement('a');media.className='product-media';media.href=productUrl(p);if(p.image&&(p.image.startsWith('https://')||p.image.startsWith('http://')||/^\/assets\/(?:catalog-kalde\/kalde-\d+\.(?:jpg|png)|catalog-rommer\/(?:compact|ventil)\.png|catalog-rtp\/rtp-\d+\.jpg|catalog-mvi\/mvi-\d+\.jpg|catalog-valtec\/valtec-(?:tech-)?\d+\.jpg|catalog-proaqua\/proaqua-(?:(?:37360|35609|35610)-)?\d+\.jpg|catalog-dendor\/dendor-(?:47gv|017w|010c|012f|kms|021y)\.jpg|catalog-aq\/aq-\d+(?:-\d+){1,4}\.jpg|catalog-jem\/jem-\d+(?:-\d+){1,4}\.jpg|catalog-al\/al-\d+(?:-\d+){1,4}\.jpg|catalog-en\/en-\d+(?:-\d+){1,4}\.jpg|catalog-unio\/unio-\d+-\d+\.jpg|catalog-reonp?\/reonp?-\d+(?:-\d+){1,4}\.jpg|catalog-stil\/stil-[67]-\d+\.jpg|catalog-je(?:price)?\/je(?:price)?-\d+-\d+\.jpg|catalog-westp?\/westp?-\d+-\d+\.jpg|catalog-vprice\/vp-\d+-\d+\.jpg|catalog-rtpweb\/rtp-\d+\.jpg|catalog-mviweb\/mvi-[a-z0-9-]+\.jpg|catalog-verified\/[a-f0-9]{24}\.jpg|catalog-decast\/decast-\d+-\d+\.jpg)$/.test(p.image))){const img=document.createElement('img');img.src=p.image;img.alt=p.image_scope==='series'?(p.image_caption||'Фото серии производителя')+': '+title(p):title(p);img.loading='lazy';img.decoding='async';img.onerror=()=>{media.textContent=p.brand&&p.brand!=='Бренд не указан'?p.brand:'TECHNODOM'};media.append(img)}else{media.textContent='TECHNODOM'}const b=document.createElement('div');b.className='product-brand';b.textContent=p.brand||'Бренд не указан';const h=document.createElement('h3'),link=document.createElement('a');link.href=productUrl(p);link.textContent=title(p);h.append(link);const sku=document.createElement('div');sku.className='product-sku';sku.textContent='Артикул: '+(p.sku||'—');const cat=document.createElement('div');cat.className='product-category';cat.textContent=p.category||'';const foot=document.createElement('div');foot.className='product-foot';const price=document.createElement('div');price.className='product-price';const val=Number(p.price);price.textContent=Number.isFinite(val)&&val>0?new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(val)+' ₽':'Цена по запросу';const unit=document.createElement('small');unit.textContent=val>0?'за '+(p.unit||'ед.'):'уточняйте у менеджера';price.append(unit);const add=document.createElement('button');add.className='product-add';add.textContent='В заявку +';add.addEventListener('click',()=>{const cart=JSON.parse(localStorage.getItem('td-cart')||'[]');const key=JSON.stringify([p.sku||'',p.name||'',p.catalog_category||p.category||'']);const old=cart.find(x=>x.key===key);if(old)old.quantity++;else cart.push({key,sku:p.sku||'',name:title(p),unit:p.unit||'шт.',category:p.category||'',quantity:1});localStorage.setItem('td-cart',JSON.stringify(cart));add.textContent='Добавлено ✓';setTimeout(()=>add.textContent='В заявку +',1100)});foot.append(price,add);card.append(media,b,h,sku,cat,foot);grid.append(card)}shown=end;status.textContent='Найдено: '+filtered.length.toLocaleString('ru-RU')+' · Показано: '+shown.toLocaleString('ru-RU');more.hidden=shown>=filtered.length;if(!filtered.length){const e=document.createElement('div');e.className='empty';e.textContent='По вашему запросу ничего не найдено. Измените параметры поиска.';grid.append(e)}}const subtype=root.dataset.subtype||'';
const isTool=p=>/сварочн|нагревател|зачистк|насос ручной|ремонтный комплект|резак для|ножниц.*труб/i.test(String(p.name||''));
const isPipe=p=>/(^|[\s,])(?:труба|трубы|трубка|трубопровод)(?=$|[\s,])/i.test(String(p.name||''));
const inSection=p=>(exactCategory?p.category===exactCategory:(group==='all'||groupFor(p.category)===group))&&(!subtype||(subtype==='pipes'?isPipe(p)&&!isTool(p):subtype==='tools'?isTool(p):!isPipe(p)&&!isTool(p)));
const lower=s=>String(s??'').normalize('NFKC').toLocaleLowerCase('ru-RU').replaceAll('ё','е');
const normalize=s=>lower(s).replace(/(?:про[\s-]*аква|pro[\s-]*aqua)/g,'pro aqua').replace(/(?:валтек|valtec)/g,'valtec').replace(/(\d)\s*[xх×]\s*(?=\d)/g,'$1x').replace(/(\d),(?=\d)/g,'$1.').replace(/[^\p{L}\p{N}.]+/gu,' ').trim();
const skuKey=s=>lower(s).replace(/[аеорсухкмтвн]/g,c=>({'а':'a','е':'e','о':'o','р':'p','с':'c','у':'y','х':'x','к':'k','м':'m','т':'t','в':'b','н':'h'})[c]).replace(/[^\p{L}\p{N}]+/gu,'');
const index=p=>{
  const head=normalize([p.name,p.official_name,p.legacy_name,p.brand].filter(Boolean).join(' '));
  const tail=normalize([p.category,p.description].filter(Boolean).join(' '));
  return {p,head,tail,sku:skuKey(p.sku),sub:normalize(p.sku)};
};
let indexed=[];
function apply(save=false){
 const raw=q.value.trim(), term=normalize(raw), tokens=term.split(' ').filter(Boolean);
 const code=/\d/.test(raw)&&/^[\p{L}\p{N}\s._\/\-]+$/u.test(raw)?skuKey(raw):'';
 const hasText=!!raw;
 const matches=(content,t)=>/^\d+$/.test(t)?new RegExp('(?:^|[^0-9])'+t+'(?=[^0-9]|$)').test(content):content.includes(t);
 const ranked=[];
 for(const x of indexed){
  if(brand.value&&x.p.brand!==brand.value)continue;
  const exact=code!==''&&x.sku===code;
  const prefix=code.length>=4&&x.sku.startsWith(code);
  const titleMatch=tokens.length>0&&tokens.every(t=>matches(x.head+' '+x.sub,t));
  const infoMatch=tokens.length>0&&tokens.every(t=>matches(x.head+' '+x.sub+' '+x.tail,t));
  if(!hasText||exact||prefix||titleMatch||infoMatch)ranked.push({p:x.p,rank:exact?4:prefix?3:titleMatch?2:1});
 }
 const order=sort.value;
 if(order==='name')ranked.sort((a,b)=>title(a.p).localeCompare(title(b.p),'ru'));
 else if(order==='price')ranked.sort((a,b)=>(Number(a.p.price)||Infinity)-(Number(b.p.price)||Infinity));
 else if(hasText)ranked.sort((a,b)=>b.rank-a.rank);
 filtered=ranked.map(x=>x.p);
 if(categoryCards)categoryCards.style.display=hasText?'none':'';
 if(save){
  const u=new URL(location.href);
  for(const [k,v] of [['q',raw],['brand',brand.value],['sort',order==='default'?'':order]])v?u.searchParams.set(k,v):u.searchParams.delete(k);
  if(u.href!==location.href)history.replaceState(null,'',u);
 }
 shown=0;grid.replaceChildren();render();
}
more.addEventListener('click',render);
[q,brand,sort].forEach(el=>el.addEventListener('input',()=>apply(true)));
window.TD_PRODUCTS_PROMISE.then(products=>{
all=products.filter(inSection);
indexed=all.map(index);
const brands=[...new Set(all.map(p=>p.brand).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru'));brands.forEach(x=>{const o=document.createElement('option');o.value=x;o.textContent=x;brand.append(o)});if(brands.includes(initial.get('brand')))brand.value=initial.get('brand');
if(['name','price'].includes(initial.get('sort')))sort.value=initial.get('sort');
apply()}).catch(()=>{grid.innerHTML='<div class="empty">Не удалось загрузить каталог. Обновите страницу позднее.</div>';status.textContent='Каталог временно недоступен'});})();