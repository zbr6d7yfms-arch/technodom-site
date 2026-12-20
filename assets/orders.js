(()=>{
 const get=id=>document.getElementById(id);
 const area=get('bulk').querySelector('textarea'),file=get('bulk').querySelector('input');
 const review=get('review');
 function openSection(){
  const target=location.hash==='#bulk'?get('quick'):location.hash==='#projects'?get('projects').closest('details'):null;
  if(!target)return;
  target.open=true;
  requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
 }
 window.addEventListener('hashchange',openSection);
 window.addEventListener('pageshow',openSection);
 document.addEventListener('click',event=>{
  const link=event.target.closest('a');
  if(link&&link.href===location.href)openSection();
 });
 const read=key=>JSON.parse(localStorage.getItem(key)||'[]');
 const button=(label,action)=>{
  const el=document.createElement('button');
  el.type='button';el.textContent=label;el.onclick=action;return el;
 };
 const projects=read('td-projects');
 function display(){
  get('projects').replaceChildren();
  projects.forEach(({name,items},i)=>{
   const row=document.createElement('p');
   row.append(name+' · '+items.length+' поз. ',button('Открыть',()=>{
    if(read('td-cart').length&&!confirm('Заменить текущую корзину списком «'+name+'»?'))return;
    localStorage.setItem('td-cart',JSON.stringify(items));location.reload();
   }),button('Удалить',()=>{
    if(confirm('Удалить объект «'+name+'»?')){projects.splice(i,1);persist()}
   }));
   get('projects').append(row);
  });
 }
 function persist(){localStorage.setItem('td-projects',JSON.stringify(projects));display()}
 get('saveProject').onclick=()=>{
  const name=get('projectName').value.trim(),items=read('td-cart');
  if(!name||!items.length)return alert('Добавьте товары в корзину и укажите название объекта.');
  const i=projects.findIndex(p=>p.name===name);
  if(i>=0&&!confirm('Обновить сохранённый список?'))return;
  projects[i<0?projects.length:i]={name,items};persist();
 };
 display();
 async function loadSheets(){
   if(!window.XLSX)await new Promise((ok,fail)=>{
    const script=document.createElement('script');
    script.src='/assets/xlsx-0.20.3.min.js';script.onload=ok;script.onerror=fail;document.head.append(script);
   });
 }
 get('blankSheet').onclick=async()=>{
  try{
   await loadSheets();
   const sheet=XLSX.utils.aoa_to_sheet([['Артикул','Количество']]);
   sheet['!cols']=[{wch:28},{wch:18}];
   for(let i=2;i<=501;i++)sheet['A'+i]={t:'s',v:'',z:'@'};
   sheet['!ref']='A1:B501';
   const book=XLSX.utils.book_new();
   XLSX.utils.book_append_sheet(book,sheet,'Заказ');
   XLSX.writeFile(book,'technodom.xlsx',{compression:true});
  }catch{review.textContent='Не удалось скачать шаблон. Введите артикулы и количество в поле выше.'}
 };
 let version=0;
 area.oninput=()=>{version++;review.replaceChildren();file.value=''};
 file.onchange=async()=>{
  const f=file.files[0];if(!f)return;
  const stamp=++version;
  area.value='';review.textContent='Читаем файл…';
  try{
   if(f.size>3000000||!f.name.toLowerCase().endsWith('.xlsx'))throw Error();
   await loadSheets();
   const book=XLSX.read(await f.arrayBuffer(),{sheets:0,sheetRows:506});
   const sheet=book.Sheets[book.SheetNames[0]];
   const range=XLSX.utils.decode_range(sheet['!fullref']||sheet['!ref']);
   // Strip the footer only for our own estimate layout. Never trust saved prices.
   const last=range.e.r+1;
   const estimate=book.SheetNames[0]==='Смета'&&last>=6&&sheet.A1?.v==='Артикул'&&sheet.B1?.v==='Кол-во'&&
    sheet.C1?.v==='Ед.'&&sheet.G1?.v==='Сумма, ₽'&&sheet['A'+(last-1)]?.v==='TECHNODOM'&&
    ['По ценам сайта','По известным ценам'].includes(sheet['A'+(last-2)]?.v)&&
    !sheet['A'+(last-3)]&&!sheet['B'+(last-3)]&&!sheet['B'+last];
   const end=estimate?last-4:last;
   if(end>501)throw Error();
   const rows=XLSX.utils.sheet_to_json(sheet,{header:1,raw:false,defval:'',blankrows:false,range:'A1:B'+end});
   if(stamp!==version)return;
   area.value=rows.map(r=>r.join('\t')).join('\n');
   check(estimate);
  }catch{if(stamp===version)review.textContent='Проверьте файл .xlsx до 3 МБ и число строк.'}
 };
 const unitKey=s=>s.toLowerCase().replace(/\.$/,'').replace('²','2');
 const priceText=cents=>(cents/100).toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₽';
 const limit=2147483647;
 const keyOf=p=>JSON.stringify([p.sku,p.name,p.catalog_category||p.category]);
 const label=p=>p.sku+' · '+(p.official_name||p.name)+' · '+(p.price>0?priceText(Math.round(p.price*100))+' / '+p.unit:'Цена по запросу');
 function parse(line){
  // Split text on the right so that spaces inside a supplier code survive.
  const explicit=/[;\t]/.test(line);
  const fields=explicit?line.split(/[;\t]/).map(x=>x.trim()):null;
  const match=explicit?fields[1]?.match(/^(\d+)\s*([а-яёa-z².][а-яёa-z².0-9]*)?$/i):
   line.trim().match(/^(.+?)\s+(\d+)\s*([а-яёa-z².][а-яёa-z².0-9]*)?$/i);
  if(!match||(explicit&&fields.length!==2))return null;
  const sku=(explicit?fields[0]:match[1]).trim();
  const qty=Number(match[explicit?1:2]),unit=match[explicit?2:3]||'';
  if(!sku||!qty||qty>limit)return null;
  return {sku,qty,unit};
 }
 const put=(map,k,p)=>{
  if(!map.has(k))map.set(k,[]);
  map.get(k).push(p);
 };
 let index;
 async function check(estimate=false){
  const stamp=++version;
  const lines=area.value.split(/\r?\n/).filter(x=>x.trim());
  if(/^\s*(артикул|sku)[\s;]/i.test(lines[0]))lines.shift();
  if(!lines.length||lines.length>500){review.textContent='Введите от 1 до 500 строк.';return}
  review.textContent='Проверяем артикулы…';
  if(!index){
   try{
    const [{skuKey},{keys,rows}]=await Promise.all([import('/assets/find.mjs'),fetch('/assets/fast/list.json?v=20261220-names-2',{cache:'no-cache'}).then(r=>r.json())]);
    const exact=new Map(),similar=new Map();
    for(const row of rows){
     const p=Object.fromEntries(keys.map((k,i)=>[k,row[i]]));
     put(exact,p.sku.trim().toUpperCase(),p);
     put(similar,skuKey(p.sku),p);
    }
    index={exact,similar,skuKey};
   }catch{if(stamp===version)review.textContent='Не удалось загрузить каталог. Повторите проверку.';return}
  }
  if(stamp!==version)return;
  review.replaceChildren();
  const picks=[];
  const summary=document.createElement('section');summary.className='bulk-summary';
  const notice=document.createElement('strong');
  const help=document.createElement('span');
  summary.append(notice,help);review.append(summary);
  let errors=0;
  lines.forEach((text,i)=>{
   const row=document.createElement('p');review.append(row);
   const id=document.createElement('b');
   id.textContent=(i+1)+'. '+text;row.append(id);
   const fail=message=>{row.className='invalid';row.append(message);errors++};
   const parsed=parse(text);
   if(!parsed)return fail('Проверьте количество. Укажите целое число от 1.');
   const {sku,qty,unit}=parsed;
   const exact=index.exact.get(sku.toUpperCase());
   const found=exact||index.similar.get(index.skuKey(sku));
   if(!found)return fail('Артикул не найден. Проверьте код в каталоге.');
   const options=unit?found.filter(p=>unitKey(p.unit)===unitKey(unit)):found;
   if(!options.length)return fail('Единица продажи — '+Array.from(new Set(found.map(p=>p.unit))).join(' или ')+'. Проверьте количество.');
   let chosen;
   const result=document.createElement('span');
   const setProduct=p=>{
    chosen=p;
    result.textContent=p?((p.official_name||p.name)+' · '+(p.price>0?qty+' '+p.unit+' × '+priceText(Math.round(p.price*100))+' = '+priceText(qty*Math.round(p.price*100)):'Цена по запросу')):'';
   };
   if(!exact||found.length>1){
    const select=document.createElement('select');
    select.setAttribute('aria-label','Выберите вариант '+sku);
    select.add(new Option(exact?'Выберите нужный вариант':'Подтвердите похожий артикул',''));
    options.forEach((p,i)=>select.add(new Option(label(p)+' · '+p.category,String(i))));
    select.onchange=()=>{setProduct(options[select.value]);refresh()};
    row.append(select);
   }else setProduct(options[0]);
   row.append(result);
   picks.push(()=>[chosen,qty]);
  });
  const add=button('Добавить список в корзину',()=>{
   const cart=read('td-cart');
   const prepared=refresh(cart);
   if(!prepared)return;
   for(const [key,{p,qty}] of prepared){
    const old=cart.find(x=>x.key===key);
    if(old)old.quantity+=qty;
    else cart.push({key,sku:p.sku,name:p.official_name||p.name,unit:p.unit,category:p.category,quantity:qty});
   }
   localStorage.setItem('td-cart',JSON.stringify(cart));
   window.tdStats?.added(prepared.keys(),'bulk');
   location.replace('/request/?added=1#requestCount');
  });
  function refresh(cart=read('td-cart')){
   add.disabled=true;
   if(errors){
    notice.textContent='Строк с ошибками — '+errors+' из '+lines.length;
    help.textContent='Исправьте список выше и проверьте его ещё раз. Корзина не изменена.';
    return;
   }
   const prepared=new Map();
   for(const pick of picks){
    const [p,qty]=pick();
    if(!p){
     notice.textContent='Нужно уточнить артикулы';
     help.textContent='Выберите товар в каждой строке с вариантами.';
     return;
    }
    const key=keyOf(p);
    const prev=prepared.get(key);
    prepared.set(key,{p,qty:(prev?.qty||0)+qty});
   }
   let total=0,missing=0;
   for(const [key,{p,qty}] of prepared){
    const n=qty+(cart.find(item=>item.key===key)?.quantity||0);
    if(!Number.isSafeInteger(n)||n>limit){
     notice.textContent='Проверьте количество для '+p.sku;
     help.textContent='С учётом повторов и корзины количество слишком велико.';
     return;
    }
    if(p.price>0)total+=qty*Math.round(p.price*100);else missing++;
   }
   notice.textContent='В списке '+prepared.size+' поз. · '+(missing||!Number.isSafeInteger(total)?'Цена уточняется':priceText(total));
   help.textContent=(estimate?'Цены обновлены по каталогу. ':'')+(prepared.size<lines.length?'Количество в повторяющихся строках сложено. ':'')+
    (cart.length?'Добавим к товарам в корзине. ':'')+'Сумма за товары без доставки.';
   add.disabled=false;
   return prepared;
  }
  refresh();
  if(!errors)review.append(add);
  if(review.getBoundingClientRect().top>window.innerHeight-180)review.scrollIntoView({block:'start'});
 }
 get('checkRows').onclick=()=>check();
})();
