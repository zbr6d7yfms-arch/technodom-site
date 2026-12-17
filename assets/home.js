(()=>{
 const picker=document.getElementById('taskPicker');
 const answers=picker.querySelector('.answers');
 const advice=picker.querySelector('.advice');
 const email=picker.querySelector('#askManager');
 const tasks={
  '04':{
   name:'Замена радиатора',
   question:'Где трубы соединяются с батареей?',
   choices:[
    ['Сбоку',{feed:'Боковое'},'Измерьте расстояние между центрами верхней и нижней труб. Уточните у специалиста нужную мощность и рабочее давление.'],
    ['Снизу',{feed:'Нижнее'},'Посмотрите, с какой стороны снизу подходят трубы. Для проверки понадобятся расстояние между ними и размеры батареи.']
   ],
   unknown:'Сфотографируйте батарею целиком и места соединения с трубами. Напишите, в квартире она стоит или в частном доме.',
   group:'heating',params:{type:'Радиаторы'},label:'Посмотреть радиаторы'
  },
  '01':{
   name:'Водоснабжение дома',
   question:'Какие трубы вы ищете?',
   choices:[
    ['Полипропиленовые',{kind:'Полипропилен'},'Уточните, для холодной или горячей воды нужны трубы. Для замены участка понадобятся маркировка и наружный диаметр старой трубы.'],
    ['Металлопластиковые',{kind:'Металлопластик'},'Найдите на трубе маркировку размера, например 16 × 2 мм. Для подбора соединителей важно знать, какие уже установлены.'],
    ['Полиэтиленовые (ПНД)',{kind:'ПНД'},'Уточните назначение трубы, диаметр и давление. Если вода питьевая, проверьте допуск производителя.']
   ],
   unknown:'Укажите, нужна ли горячая вода. Расскажите, откуда и куда нужно провести трубы. Если трубы уже есть, приложите к письму фото маркировки.',
   group:'pipes',params:{type:'Трубы'},label:'Посмотреть трубы'
  },
  '19':{
   name:'Подбор насоса',
   question:'Для чего нужен насос?',
   choices:[
    ['Подать воду из скважины',{kind:'Скважинные'},'Узнайте диаметр скважины, уровень воды при работе насоса, расстояние до дома и число кранов, которые будут открыты одновременно.'],
    ['Откачать воду',{kind:'Дренажные'},'Уточните, есть ли в воде песок или мусор, на какую высоту и как далеко нужно отвести воду.'],
    ['Для циркуляции воды',{kind:'Циркуляционные'},'Уточните, будет ли насос работать в системе отопления или горячего водоснабжения. При замене сфотографируйте табличку старого насоса и измерьте расстояние между его соединениями.']
   ],
   unknown:'Опишите, откуда и куда нужно перекачивать воду. Если меняете насос, приложите к письму фото таблички с моделью.',
   group:'pumps',params:{type:'Насосы и комплектующие'},label:'Посмотреть насосы'
  },
  '03':{
   name:'Канализация',
   question:'Где пройдут трубы?',
   choices:[
    ['Внутри здания',{q:'внутренняя канализация'},'Запишите, что нужно подключить, например раковину или унитаз. При замене посмотрите диаметр на маркировке старой трубы.'],
    ['На улице',{q:'наружная канализация'},'Укажите длину и глубину прокладки. Отметьте, будут ли над трубой ездить машины.']
   ],
   unknown:'Набросайте схему от сантехники до точки слива. Приложите к письму фото существующего подключения, если оно есть.',
   group:'waste',params:{type:'Трубы'},label:'Посмотреть трубы'
  }
 };
 function showAnswer(task,choice){
  const [answer,filters,text]=choice;
  advice.hidden=false;
  const url=new URL('/catalog/'+task.group+'/',location.origin);
  url.search=new URLSearchParams({...task.params,...filters});
  url.hash='matches';
  const heading=document.createElement('strong');
  heading.textContent='Что уточнить перед заказом';
  const note=document.createElement('p');
  note.textContent=text;
  const link=document.createElement('a');
  link.className='btn';link.href=url.href;
  link.textContent=task.label+' →';
  const hint=document.createElement('small');
  hint.textContent=filters?'Это предварительная подборка. Менеджер проверит совместимость, цену и наличие.':'Можно начать со всех вариантов или обратиться к менеджеру.';
  advice.replaceChildren(heading,note,link,hint);
  const message='Здравствуйте! Нужна помощь с подбором.\n'+task.name+'. '+task.question+' '+answer+'.\n\nПодробности: ';
  email.href='mailto:technodom.pro@bk.ru?subject='+encodeURIComponent(task.name)+'&body='+encodeURIComponent(message);
 }
 function openTask(code){
  const task=tasks[code];
  picker.querySelector('h2').textContent=task.name;
  picker.querySelector('legend').textContent=task.question;
  answers.replaceChildren();
  const unknown=['Не знаю',null,task.unknown];
  for(const choice of [...task.choices,unknown]){
   const label=document.createElement('label');
   const option=document.createElement('input');
   option.type='radio';option.name='choice';option.value=choice[0];
   option.onchange=()=>showAnswer(task,choice);
   label.append(option,choice[0]);answers.append(label);
  }
  advice.replaceChildren();
  advice.hidden=true;
  email.href='mailto:technodom.pro@bk.ru?subject='+encodeURIComponent(task.name);
  const nav=picker.querySelector('nav');
  nav.replaceChildren();
  if(window.tdTaskLinks){
   const links=window.tdTaskLinks(code);
   nav.append('Комплектующие',...Array.from(links.children).slice(1));
  }
  picker.showModal();
  picker.scrollTop=0;
 }
 for(const item of document.querySelectorAll('[data-task]')){
  item.querySelector('svg').setAttribute('aria-hidden','true');
  item.setAttribute('aria-haspopup','dialog');
  item.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!picker.showModal)return;
   e.preventDefault();openTask(item.dataset.task);
  };
 }
 picker.addEventListener('click',e=>{
  if(e.target!==picker)return;
  const r=picker.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)picker.close();
 });
})();
