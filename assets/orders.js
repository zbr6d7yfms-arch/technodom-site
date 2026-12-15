(()=>{
 const get=id=>document.getElementById(id);
 const area=get('bulk').querySelector('textarea'),file=get('bulk').querySelector('input');
 const review=get('review');
 if(location.hash==='#bulk')get('quick').open=true;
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
    if(read('td-cart').length&&!confirm('Заменить текущую заявку списком «'+name+'»?'))return;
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
  if(!name||!items.length)return alert('Укажите название и добавьте товары.');
  const i=projects.findIndex(p=>p.name===name);
  if(i>=0&&!confirm('Обновить сохранённый список?'))return;
  projects[i<0?projects.length:i]={name,items};persist();
 };
 display();
 let version=0;
 area.oninput=()=>{version++;review.replaceChildren();file.value=''};
 file.onchange=async()=>{
  const f=file.files[0];if(!f)return;
  const stamp=++version;
  area.value='';review.textContent='Читаем файл…';
  try{
   if(f.size>3000000||!f.name.toLowerCase().endsWith('.xlsx'))throw Error();
   if(!window.XLSX)await new Promise((ok,fail)=>{
    const script=document.createElement('script');
    script.src='/assets/xlsx-0.20.3.min.js';script.onload=ok;script.onerror=fail;document.head.append(script);
   });
   const book=XLSX.read(await f.arrayBuffer(),{sheets:0,sheetRows:502});
   const sheet=book.Sheets[book.SheetNames[0]];
   const range=XLSX.utils.decode_range(sheet['!fullref']||sheet['!ref']);
   if(range.e.r>500)throw Error();
   const rows=XLSX.utils.sheet_to_json(sheet,{header:1,raw:false,defval:'',blankrows:false,range:'A1:B501'});
   if(stamp!==version)return;
   area.value=rows.map(r=>r.join('\t')).join('\n');
   check();
  }catch{if(stamp===version)review.textContent='Проверьте файл .xlsx до 3 МБ и число строк.'}
 };
 let index;
 async function check(){
  const stamp=++version;
  const lines=area.value.split(/\r?\n/).filter(x=>x.trim());
  if(/^\s*(артикул|sku)[\s;]/i.test(lines[0]))lines.shift();
  if(!lines.length||lines.length>500){review.textContent='Введите от 1 до 500 строк.';return}
  review.textContent='Проверяем артикулы…';
  if(!index){
   try{
    const {keys,rows}=await (await fetch('/assets/fast/list.json')).json();
    const map=new Map();
    for(const row of rows){
     const p=Object.fromEntries(keys.map((k,i)=>[k,row[i]]));
     const sku=String(p.sku||'').trim().toUpperCase();
     if(!map.has(sku))map.set(sku,[]);
     map.get(sku).push(p);
    }
    index=map;
   }catch{review.textContent='Не удалось загрузить каталог. Повторите проверку.';return}
  }
  if(stamp!==version)return;
  review.replaceChildren();
  const picks=[];
  for(const line of lines){
   const parts=line.includes('\t')?line.split('\t'):line.trim().split(/\s*;\s*|\s+/);
   const sku=parts[0].trim(),qty=Number(parts[1]);
   const options=index.get(sku.toUpperCase());
   const row=document.createElement('p');review.append(row);
   row.append(line+' — ');
   if(!sku||!options){row.append('Артикул не найден');continue}
   if(parts.length!==2||!/^\d+$/.test(parts[1].trim())||!Number.isSafeInteger(qty)||qty<1){row.append('Проверьте количество');continue}
   const label=p=>(p.official_name||p.name)+' · '+p.category+' · '+(p.price??'уточнить')+' ₽ / '+p.unit;
   const select=document.createElement('select');
   if(options.length>1){
    select.setAttribute('aria-label','Выберите вариант '+sku);
    select.add(new Option('Выберите категорию и цену',''));
    options.forEach((p,i)=>select.add(new Option(label(p),String(i))));
    row.append(select);
   }else row.append(label(options[0]));
   picks.push(()=>[options.length===1?options[0]:options[select.value],qty]);
  }
  if(picks.length!==lines.length){review.append('Исправьте строки и проверьте список ещё раз.');return}
  review.append(button('Добавить список в заявку',()=>{
   const cart=read('td-cart');
   for(const pick of picks){
    const [p,quantity]=pick();
    if(!p)return alert('Выберите вариант для каждого неоднозначного артикула.');
    const key=JSON.stringify([p.sku||'',p.name||'',p.catalog_category||p.category||'']);
    const old=cart.find(x=>x.key===key);
    if(old)old.quantity+=quantity;
    else cart.push({key,sku:p.sku,name:p.official_name||p.name,unit:p.unit,category:p.category,quantity});
   }
   localStorage.setItem('td-cart',JSON.stringify(cart));location.replace('/request/?added=1#requestCount');
  }));
 }
 get('checkRows').onclick=check;
})();
