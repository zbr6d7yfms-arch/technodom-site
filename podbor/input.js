(()=>{
 const header=/^(?:кол(?:ичество|-?во)?|шт|qty|quantity)(?:[ .,/(-]|$)/i;
 const numbered=/^\d+[.)]?$/;
 function fields(cells){
  const values=cells.map(v=>String(v??'').trim());
  while(values.length&&!values.at(-1))values.pop();
  if(!values.length)return [];
  if(values.length>=3&&(!values[0]||numbered.test(values[0])||/^№/.test(values[0])))values.shift();
  if(values.some(v=>header.test(v))&&values.some(v=>/наименован|артикул|товар|номенклатур|sku/i.test(v)))return [];
  if(values.length===3&&/^(шт|м|компл|уп|кг)\.?$/i.test(values[1]))values.splice(1,1);
  return values;
 }
 window.tdParseLine=text=>{
  const raw=text.trim();
  if(!raw)return [];
  if(/[;\t]/.test(raw)){
   const values=fields(raw.split(raw.includes('\t')?'\t':';'));
   if(values.length===2)values[1]=values[1].replace(/\s*(шт|м|компл|уп|кг)\.?$/i,'');
   return values;
  }
  const m=raw.match(/^(.+?)\s+(?:[-–—×xх]\s*)?(\d+)\s*(?:шт\.?|м|компл\.?|уп\.?|кг)?$/i);
  if(m&&(/^[^\s]+$/.test(m[1])&&/\d/.test(m[1])||/\s[-–—×xх]\s*\d+|\d+\s*(шт\.?|м|компл\.?|уп\.?|кг)$/i.test(raw)))return [m[1],m[2]];
  return [raw,'1'];
 };
 window.tdReadList=async file=>{
  if(file.size>3000000||!/[.]xlsx?$/i.test(file.name))throw Error('Выберите XLS или XLSX до 3 МБ.');
  if(!window.XLSX)await new Promise((ok,fail)=>{
   const s=document.createElement('script');s.src='/assets/xlsx-0.20.3.min.js';s.onload=ok;s.onerror=fail;document.head.append(s);
  });
  const book=XLSX.read(await file.arrayBuffer(),{sheetRows:510}),lines=[];
  for(const name of book.SheetNames){
   const sheet=book.Sheets[name];if(!sheet['!ref'])continue;
   if(XLSX.utils.decode_range(sheet['!fullref']||sheet['!ref']).e.r>=510)throw Error('Загрузите до 500 позиций.');
   const table=XLSX.utils.sheet_to_json(sheet,{header:1,range:'A1:D510',blankrows:false,defval:''});
   for(const row of table){
    const values=fields(row);
    if(values.length<2)continue;
    const [label,qty]=values;
    if(!label||header.test(qty))continue;
    lines.push(label.replace(/[\r\n\t]/g,' ')+'\t'+qty);
   }
  }
  if(!lines.length||lines.length>500)throw Error('Нужны два столбца — товар и количество. До 500 позиций.');
  return lines.join('\n');
 };
 const home=document.getElementById('td-start');
 if(!home)return;
 const area=home.querySelector('textarea'),file=home.querySelector('input'),note=home.querySelector('output');
 function openPicker(){
  try{sessionStorage.setItem('td-picker-input',area.value);location.assign('/podbor/')}
  catch{note.textContent='Откройте подбор по ссылке выше и вставьте список вручную.'}
 }
 home.onsubmit=e=>{e.preventDefault();openPicker()};
 file.onchange=async()=>{
  if(!file.files[0])return;
  note.textContent='Читаем таблицу…';
  try{area.value=await window.tdReadList(file.files[0]);openPicker()}
  catch(e){note.textContent=e.message||'Не удалось прочитать файл. Вставьте две колонки из Excel.'}
  file.value='';
 };
})();
