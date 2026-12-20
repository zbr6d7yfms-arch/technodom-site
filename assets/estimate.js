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
 let version=0;
 window.showEstimate=async (cart,fulfilment)=>{
  const id=++version;
  box.hidden=!cart.length;
  box.replaceChildren();
  if(!cart.length)return;
  window.tdUpdateCartTotal?.(0,0,false);
  box.textContent='Рассчитываем стоимость…';
  let prices;
  try{prices=await window.sitePrices()}
  catch{if(id===version){box.textContent='Не удалось получить цены. Обновите страницу для расчёта.';document.querySelectorAll('#requestItems .line-price').forEach(el=>el.textContent='Цена уточняется');window.tdUpdateCartTotal?.(0,0,false)}return}
  if(id!==version)return;
  let sum=0,missing=0;
  const rows=cart.map((p,i)=>{
   const cost=p.retail
    ? prices.legacy.get(JSON.stringify([String(p.sku||'').trim(),String(p.name||'').trim()]))
    : prices.byKey.get(p.key)?.cost;
   const line=Math.round(cost*p.quantity);
   const valid=cost&&Number.isSafeInteger(line)&&line>0;
   const el=document.createElement('strong');el.className='td-line';
   el.textContent=valid?money(line):'Цена по запросу';
   const unit=document.createElement('small');unit.textContent=valid?money(cost)+' / '+(p.unit||'шт.'):'';
   document.querySelector('#requestItems').children[i]?.querySelector('.line-price')?.replaceChildren(el,unit);
   if(valid)sum+=line;else missing++;
   return [String(p.sku||'—'),Number(p.quantity),p.unit||'шт.',p.name,p.category||'—',valid?cost/100:'Уточнить',valid?line/100:'—'];
  });
  const title=missing?'По известным ценам':'По ценам сайта';
  const note=(missing?'Без цены — '+missing+' поз. Они исключены из суммы. ':'')+fulfilment+' Для оптовой цены запросите расчёт.';
  const date=new Date().toLocaleDateString('ru-RU');
  const headers=['Артикул','Кол-во','Ед.','Наименование','Категория','Цена, ₽','Сумма, ₽'];
  const validSum=Number.isSafeInteger(sum);
  box.innerHTML='<h2>Ваш заказ</h2><div class="estimate-total"><span></span><strong></strong></div><p></p><a class="btn estimate-checkout" href="#checkout">Перейти к оформлению →</a><div class="estimate-downloads"></div><span role="status"></span>';
  box.querySelector('.estimate-total span').textContent=(missing?'По известным ценам':'Итого за товары')+' · '+cart.length+' поз.';
  box.querySelector('.estimate-total strong').textContent=missing===cart.length?'Цена по запросу':validSum?money(sum):'Сумма уточняется';
  box.querySelector('p').textContent=note;
  window.tdUpdateCartTotal?.(sum,missing,validSum&&missing<cart.length);
  for(const type of ['Excel','PDF']){
   const button=document.createElement('button');
   button.type='button';button.textContent='Скачать '+type;
   box.querySelector('.estimate-downloads').append(button);if(!validSum)button.disabled=true;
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
  return !missing && Number.isSafeInteger(sum) ? sum : null;
 };
})();
