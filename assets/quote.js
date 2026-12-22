(()=>{
 const text=document.getElementById('quoteText');
 const copy=document.getElementById('quoteCopy');
 const mail=document.getElementById('quoteMail');
 const status=document.getElementById('quoteStatus');
 const reminder=status.textContent;
 copy.hidden=false;
 function update(){
  status.textContent=reminder;
  mail.href='mailto:technodom.pro@bk.ru?subject='+encodeURIComponent('Запрос коммерческого предложения')+'&body='+encodeURIComponent(text.value.trim());
 }
 text.addEventListener('input',update);
 window.addEventListener('pageshow',update);
 update();
 copy.onclick=async()=>{
  try{
   await navigator.clipboard.writeText(text.value);
   status.textContent='Текст скопирован. Вставьте его в письмо и прикрепите спецификацию.';
  }catch{
   text.focus();
   text.select();
   status.textContent='Текст выделен. Выберите «Копировать» или нажмите Ctrl+C.';
  }
 };
})();
