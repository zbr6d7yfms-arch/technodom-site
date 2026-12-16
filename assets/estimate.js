(()=>{
 const box=document.getElementById('estimate');
 const money=n=>(n/100).toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₽';
 const scripts=new Map();
 function load(src){
  if(!scripts.has(src))scripts.set(src,new Promise((resolve,reject)=>{
   const el=document.createElement('script');
   el.src='/assets/'+src;el.onload=resolve;
   el.onerror=()=>{scripts.delete(src);reject(Error(src))};
   document.head.append(el);
  }));
  return scripts.get(src);
 }
 let retail,prices,version=0;
 async function retailPrices(){
  const rows=await (await fetch('/podbor/retail.json')).json();
  return new Map(rows.map(([sku,name,price],i)=>[JSON.stringify(['retail',i,sku,name]),Math.round(price*100)]));
 }
 async function catalog(){
  const {keys,rows}=await (await fetch('/assets/fast/list.json')).json();
  const map=new Map();
  for(const row of rows){
   const get=k=>row[keys.indexOf(k)];
   const key=JSON.stringify([get('sku')||'',get('name')||'',get('catalog_category')||get('category')||'']);
   const price=get('price');
   const cents=Number.isFinite(price)&&price>0?Math.round(price*100):null;
   map.set(key,map.has(key)&&map.get(key)!==cents?null:cents);
  }
  return map;
 }
 window.showEstimate=async cart=>{
  const id=++version;
  box.hidden=!cart.length;
  box.replaceChildren();
  if(!cart.length)return;
  box.textContent='Рассчитываем стоимость…';
  let map,shop;
  try{
   if(cart.some(a=>a.retail))shop=await (retail??=retailPrices());
   if(cart.some(a=>!a.retail))map=await (prices??=catalog())
  }
  catch{retail=null;prices=null;if(id===version)box.textContent='Не удалось получить цены. Обновите страницу для расчёта.';return}
  if(id!==version)return;
  let sum=0,missing=0;
  const rows=cart.map((p,i)=>{
   const cost=(p.retail?shop:map).get(p.key);
   const line=Math.round(cost*p.quantity);
   const valid=cost&&Number.isSafeInteger(line)&&line>0;
   const el=document.createElement('strong');
   el.className='td-line';
   el.textContent=valid?money(cost)+' × '+p.quantity+' '+p.unit+' = '+money(line):'Цена по запросу';
   document.querySelector('#requestItems').children[i].append(el);
   if(valid)sum+=line;else missing++;
   return [String(p.sku||'—'),Number(p.quantity),p.unit||'шт.',p.name,p.category||'—',valid?cost/100:'Уточнить',valid?line/100:'—'];
  });
  const title=missing?'Сумма по известным ценам':'Предварительная стоимость';
  const note=(missing?'Без цены — '+missing+' поз. Они исключены из суммы. ':'')+'Доставка не включена. Цены и наличие подтвердит менеджер.';
  const date=new Date().toLocaleDateString('ru-RU');
  const headers=['Артикул','Кол-во','Ед.','Наименование','Категория','Цена, ₽','Сумма, ₽'];
  box.innerHTML='<small>TECHNODOM · СМЕТА</small><h2></h2><p></p><div></div><span role="status"></span>';
  box.querySelector('h2').textContent=title+' · '+money(sum);
  box.querySelector('p').textContent=note;
  for(const type of ['Excel','PDF']){
   const button=document.createElement('button');
   button.type='button';button.textContent='Скачать '+type;
   box.querySelector('div').append(button);
   button.onclick=async()=>{
    button.disabled=true;
    const message=box.querySelector('span');
    message.textContent='Готовим файл…';
    try{
     if(type==='Excel'){
      if(!window.XLSX)await load('xlsx-0.20.3.min.js');
      const book=XLSX.utils.book_new();
      const sheet=XLSX.utils.aoa_to_sheet([headers,...rows,[],[title,sum/100,'₽'],['TECHNODOM',date],[note]]);
      sheet['!cols']=[25,12,8,66,47,16,16].map(wch=>({wch}));
      XLSX.utils.book_append_sheet(book,sheet,'Смета');
      XLSX.writeFile(book,'TECHNODOM.xlsx');
     }else{
      await load('pdfmake.min.js');await load('vfs_fonts.js');
      const body=[headers.map(text=>({text,bold:true,color:'white',fillColor:'#123652'})),
       ...rows.map(row=>row.map((v,i)=>i>=5&&typeof v==='number'?v.toFixed(2):String(v)))];
      pdfMake.createPdf({pageOrientation:'landscape',defaultStyle:{fontSize:9,color:'#123652'},
       content:[{text:'TECHNODOM   /   Смета от '+date,fontSize:18,bold:true,margin:[0,0,0,14]},
       {table:{headerRows:1,widths:[100,38,28,'*',145,68,72],body,dontBreakRows:true},layout:'lightHorizontalLines'},
       {text:title+' · '+money(sum),bold:true,fontSize:14,margin:[0,15,0,6]},note]}).download('TECHNODOM.pdf');
     }
     message.textContent='';
    }catch{message.textContent='Не удалось создать файл. Повторите попытку.'}
    finally{button.disabled=false}
   };
  }
 };
})();
