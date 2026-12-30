(()=>{
  const form=document.querySelector('.td-service-page form[data-service]');
  if(!form)return;
  const status=form.querySelector('output'), submit=form.querySelector('button[type="submit"]'), copy=form.querySelector('[data-copy]');
  function draft(){
    const data=new FormData(form);
    const value=key=>String(data.get(key)||'').trim()||'Не указано';
    const subject='ТЕХНОДОМ — '+form.dataset.service;
    const body=['Здравствуйте! Прошу связаться со мной по поводу инженерных услуг.','', 'Услуга: '+form.dataset.service,'Тип объекта: '+value('object'),'Система / работы: '+value('system'),'Площадь, м²: '+value('area'),'Контакт: '+value('contact'),'Подробности: '+value('details')].join('\r\n');
    return {subject,body};
  }
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const {subject,body}=draft();
    status.textContent='Открывается почтовая программа. Если она не настроена, скопируйте заявку.';
    location.href='mailto:technodom.pro@bk.ru?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  });
  copy.addEventListener('click',async()=>{
    if(!form.reportValidity())return;
    const {subject,body}=draft(), text=subject+'\n\n'+body;
    try{await navigator.clipboard.writeText(text);status.textContent='Заявка скопирована. Отправьте её на technodom.pro@bk.ru.';}
    catch{status.textContent='Скопируйте текст заявки вручную:\n\n'+text;}
  });
  submit.disabled=false;copy.disabled=false;
})();
