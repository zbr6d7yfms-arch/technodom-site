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
 const headerKey=v=>String(v??'').toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]/g,'');
 const skuHeader=new Set(['артикул','артикултовара','артикулпроизводителя','sku','кодтовара','каталожныйномер','код']);
 const qtyHeader=new Set(['количество','колво','кол','qty','quantity','количествотовара','количествошт']);
 const unitHeader=new Set(['ед','едизм','единица','единицаизмерения','единицаизмерениятовара','unit','единицапродажи']);
 function columns(rows){
  for(let i=0;i<Math.min(rows.length,8);i++){
   const keys=rows[i].map(headerKey),sku=keys.findIndex(x=>skuHeader.has(x)),qty=keys.findIndex(x=>qtyHeader.has(x)),unit=keys.findIndex(x=>unitHeader.has(x));
   if(sku>=0&&qty>=0&&sku!==qty)return {row:i,sku,qty,unit};
  }
  return null;
 }
 function textRows(rows,head=columns(rows)){
  return rows.slice(head?head.row+1:0).map(row=>{
   if(head)return [row[head.sku]??'',row[head.qty]??'',...(head.unit>=0?[row[head.unit]??'']:[])].join('\t');
   return row.slice(0,2).join('\t');
  }).filter(line=>line.trim());
 }
 let version=0;
 area.oninput=()=>{version++;review.replaceChildren();file.value=''};
 file.onchange=async()=>{
  const f=file.files[0];if(!f)return;
  const stamp=++version;
  area.value='';review.textContent='Читаем файл…';
  try{
   if(f.size>3000000||!f.name.toLowerCase().endsWith('.xlsx'))throw Error();
   await loadSheets();
   const book=XLSX.read(await f.arrayBuffer(),{sheets:0,sheetRows:510});
   const sheet=book.Sheets[book.SheetNames[0]];
   const range=XLSX.utils.decode_range(sheet['!fullref']||sheet['!ref']);
   // Strip the footer only for our own estimate layout. Never trust saved prices.
   const last=range.e.r+1;
   const estimate=book.SheetNames[0]==='Смета'&&last>=6&&sheet.A1?.v==='Артикул'&&sheet.B1?.v==='Кол-во'&&
    sheet.C1?.v==='Ед.'&&sheet.G1?.v==='Сумма, ₽'&&sheet['A'+(last-1)]?.v==='TECHNODOM'&&
    ['По ценам сайта','По известным ценам'].includes(sheet['A'+(last-2)]?.v)&&
    !sheet['A'+(last-3)]&&!sheet['B'+(last-3)]&&!sheet['B'+last];
   const end=estimate?last-4:last;
   if(end>508||range.e.c>99||end<1)throw Error();
   const rows=XLSX.utils.sheet_to_json(sheet,{header:1,raw:false,defval:'',blankrows:false,range:{s:{r:0,c:0},e:{r:end-1,c:range.e.c}}});
   const parsed=textRows(rows);
   if(parsed.length>500)throw Error();
   if(stamp!==version)return;
   area.value=parsed.join('\n');
   check(estimate);
  }catch{if(stamp===version)review.textContent='Проверьте файл .xlsx до 3 МБ, не более 500 товарных строк. Убедитесь, что есть столбцы «Артикул» и «Количество».'}
 };
 const unitKey=s=>String(s||'').toLowerCase().replace(/\.$/,'').replace('²','2');
 const priceText=cents=>(cents/100).toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₽';
 const limit=2147483647;
 const keyOf=p=>JSON.stringify([p.sku,p.name,p.catalog_category||p.category]);
 const label=p=>(p.priceWarning?'Уточните цену · ':'')+p.sku+' · '+(p.official_name||p.guide?.title||p.name)+' · '+(p.price>0?priceText(Math.round(p.price*100))+' / '+p.unit:'Цена по запросу');
 function parse(line){
  // Separate fields before parsing so supplier codes containing spaces remain exact.
  const explicit=/[;\t]/.test(line);
  const fields=explicit?line.split(/[;\t]/).map(x=>x.trim()):null;
  if(explicit&&(fields.length<2||fields.length>3))return null;
  let amount=explicit?fields[1]:'';
  if(explicit)amount=amount.replace(/(?<=\d)[\u00a0\u202f ](?=\d{3}(?:\D|$))/g,'');
  const match=explicit?amount.match(/^(\d+)\s*([а-яёa-z².][а-яёa-z².0-9]*)?$/i):
   line.trim().match(/^(.+?)\s+(\d+)\s*([а-яёa-z².][а-яёa-z².0-9]*)?$/i);
  if(!match)return null;
  const sku=(explicit?fields[0]:match[1]).trim(),qty=Number(match[explicit?1:2]);
  const inline=match[explicit?2:3]||'',separate=explicit?fields[2]||'':'';
  if(inline&&separate&&unitKey(inline)!==unitKey(separate))return null;
  const unit=separate||inline;
  if(!sku||!Number.isSafeInteger(qty)||qty<1||qty>limit)return null;
  return {sku,qty,unit};
 }
 const put=(map,k,p)=>{
  if(!map.has(k))map.set(k,[]);
  map.get(k).push(p);
 };
 let index;
 async function check(estimate=false){
  const stamp=++version;
  let lines=area.value.split(/\r?\n/).filter(x=>x.trim());
  const tabular=lines.map(line=>line.split(/[;\t]/).map(v=>v.trim()));
  const head=columns(tabular);
  if(head)lines=textRows(tabular,head);
  else if(/^\s*(артикул|sku)[\s;]/i.test(lines[0]||''))lines.shift();
  if(!lines.length||lines.length>500){review.textContent='Введите от 1 до 500 строк.';return}
  review.textContent='Проверяем артикулы…';
  if(!index){
   try{
    const [{skuKey},{products:rows}]=await Promise.all([import('/assets/find.mjs?v=20261220-ux1'),window.sitePrices()]);
    const exact=new Map(),similar=new Map();
    for(const p of rows){
     put(exact,String(p.sku).trim().toUpperCase(),p);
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
  const stockText=document.createElement('span');
  summary.append(notice,stockText,help);review.append(summary);
  lines.forEach((text,i)=>{
   const record={text,p:null,qty:0};picks.push(record);
   const row=document.createElement('p');review.append(row);
   const id=document.createElement('b');
   id.textContent=(i+1)+'. '+text;row.append(id);
   const fail=message=>{row.className='invalid';row.append(message)};
   const parsed=parse(text);
   if(!parsed)return fail('Проверьте количество. Укажите целое число от 1.');
   const {sku,qty,unit}=parsed;record.qty=qty;
   const exact=index.exact.get(sku.toUpperCase());
   const found=exact||index.similar.get(index.skuKey(sku));
   if(!found)return fail('Артикул не найден. Проверьте код в каталоге.');
   const options=unit?found.filter(p=>unitKey(p.unit)===unitKey(unit)):found;
   if(!options.length)return fail('Единица продажи — '+Array.from(new Set(found.map(p=>p.unit))).join(' или ')+'. Проверьте количество.');
   const result=document.createElement('span');
   const setProduct=p=>{
    record.p=p||null;
    row.className=p?'confirmed':'unconfirmed';
    result.textContent=p?((p.official_name||p.guide?.title||p.name)+' · '+(p.price>0?qty+' '+p.unit+' × '+priceText(Math.round(p.price*100))+' = '+priceText(qty*Math.round(p.price*100)):'Цена по запросу')):'';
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

  });
  const add=button('Добавить список в корзину',()=>{
   // Prepare once again against the actual cart, never append unresolved rows.
   const cart=read('td-cart');
   const result=refresh(cart);
   if(!result)return;
   const {prepared,unresolved,accepted}=result;
   for(const [key,{p,qty}] of prepared){
    const old=cart.find(x=>x.key===key);
    if(old)old.quantity=Number(old.quantity)+qty;
    else cart.push({key,sku:p.sku,name:p.official_name||p.guide?.title||p.name,unit:p.unit,category:p.category,quantity:qty});
   }
   localStorage.setItem('td-cart',JSON.stringify(cart));
   try{window.tdStats?.added?.(prepared.keys(),'bulk')}catch{}
   window.dispatchEvent(new Event('td-update'));
   window.dispatchEvent(new Event('td-cart-import'));
   version++;
   file.value='';
   area.value=unresolved.map(r=>r.text).join('\n');
   const message=document.createElement('p');message.className='bulk-added';message.setAttribute('role','status');
   message.textContent='В корзину добавлено '+prepared.size+' поз. ('+accepted+' строк). '+(unresolved.length?'Строк для уточнения — '+unresolved.length+'. Они сохранены в поле выше.':'Все строки обработаны.');
   const go=document.createElement('a');go.href='#requestCount';go.textContent='Перейти к корзине →';
   const next=document.createElement('a');
   next.href='#checkout';next.textContent='К оформлению →';next.className='btn';
   const links=document.createElement('div');links.className='bulk-next';links.append(next,go);
   review.replaceChildren(message,links);
   if(unresolved.length){
    const download=button('Скачать нераспознанные строки',()=>{
     const blob=new Blob(['\uFEFF',unresolved.map(r=>r.text).join('\n')],{type:'text/plain;charset=utf-8'});
     const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='TECHNODOM-ne-raspoznano.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    });
    review.append(download);
   }
  });
  function refresh(cart=read('td-cart')){
   add.disabled=true;stockText.textContent='';
   const prepared=new Map(),unresolved=picks.filter(r=>!r.p);
   let accepted=0;
   for(const {p,qty} of picks){
    if(!p)continue;
    accepted++;
    const key=keyOf(p),prev=prepared.get(key);
    prepared.set(key,{p,qty:(prev?.qty||0)+qty});
   }
   if(!prepared.size){
    notice.textContent='Нет подтверждённых позиций · уточнить '+unresolved.length+' строк';
    help.textContent='Выберите варианты или исправьте артикулы. Корзина не изменена.';
    return;
   }
   let total=0,missing=0,covered=0;
   const shortages=[];
   const dates=new Set();
   for(const [key,{p,qty}] of prepared){
    const n=qty+Number(cart.find(item=>item.key===key)?.quantity||0);
    if(!Number.isSafeInteger(n)||n>limit){
     notice.textContent='Проверьте количество для '+p.sku;
     help.textContent='С учётом повторов и корзины количество слишком велико.';
     return;
    }
    if(p.offerDate)dates.add(p.offerDate);
    if(['available','out'].includes(p.offerAvailability)&&Number.isFinite(p.offerStock)){
     if(p.offerStock>=n)covered++;
     else shortages.push(p.sku+' — '+(n-p.offerStock).toLocaleString('ru-RU')+' '+p.unit);
    }
    if(p.price>0)total+=qty*Math.round(p.price*100);else missing++;
   }
   if(!document.body.hasAttribute('data-stock-demo')){
    const date=dates.size===1?' на '+[...dates][0].split('-').reverse().join('.'):'';
    const unknown=prepared.size-covered-shortages.length;
    stockText.textContent='Остатки'+date+(cart.length?' с учётом корзины':'')+'. В полном объёме — '+covered+' из '+prepared.size+' поз.'+
     (shortages.length?' Не хватает по артикулам '+shortages.slice(0,5).join(', ')+(shortages.length>5?' и ещё по '+(shortages.length-5):'')+'.':'')+
     (unknown?' Количество уточняется по '+unknown+' поз.':'');
   }
   notice.textContent='Подтверждено '+accepted+' из '+lines.length+' строк · '+prepared.size+' поз. · '+(missing||!Number.isSafeInteger(total)?'Цена уточняется':priceText(total));
   help.textContent=(estimate?'Цены обновлены по каталогу. ':'')+(prepared.size<accepted?'Количество в повторяющихся строках сложено. ':'')+
    (unresolved.length?'Строк для уточнения — '+unresolved.length+'. В корзину попадут только подтверждённые позиции. ':'')+
    (cart.length?'Добавим к текущей корзине. ':'')+'Сумма за товары без доставки.';
   add.textContent=unresolved.length?'Добавить только подтверждённые · '+prepared.size+' поз.':'Добавить в корзину · '+prepared.size+' поз.';
   add.disabled=false;
   return {prepared,unresolved,accepted};
  }
  refresh();
  review.append(add);
  if(review.getBoundingClientRect().top>window.innerHeight-180)review.scrollIntoView({block:'start'});
 }
 get('checkRows').onclick=()=>check();
})();
