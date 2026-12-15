(()=>{const btn=document.querySelector('.menu-btn'),nav=document.querySelector('.main-nav');if(btn&&nav)btn.addEventListener('click',()=>{const open=nav.classList.toggle('open');btn.setAttribute('aria-expanded',String(open));});document.querySelectorAll('[data-search-link]').forEach(el=>el.addEventListener('click',()=>{location.href='/catalog/?q='+encodeURIComponent(document.querySelector('[data-global-search]')?.value||'');}));const search=document.querySelector('[data-global-search]');if(search)search.addEventListener('keydown',e=>{if(e.key==='Enter')location.href='/catalog/?q='+encodeURIComponent(search.value)});})();
(()=>{
 const main=document.querySelector('main');
 if(!main)return;
 const bar=document.createElement('nav');
 bar.className='td-shortcuts';
 bar.setAttribute('aria-label','Быстрый доступ');
 bar.innerHTML='<div class="wrap"><a href="/#tasks">Для дома</a><a href="/request/#bulk">Заказ по списку</a><a href="/catalog/?view=favorites#selection">Избранное</a><a href="/catalog/?view=compare#selection">Сравнение</a><a href="/request/#projects">Мои объекты</a></div>';
 main.before(bar);
 const plans=[
 ['04','Заменить радиатор','Уточните тепловую мощность, межосевое расстояние, тип подключения и рабочее давление. Проверьте, есть ли крепления в комплекте.',['heating','Радиаторы','радиатор'],['heating','Крепления','кронштейн'],['valves','Регулировка','термостат']],
 ['01','Провести воду в доме','Для полипропиленовой системы сверьте диаметр, серию труб и допустимую температуру. Посчитайте повороты и точки подключения.',['pipes','Трубы','труба полипропилен'],['pipes','Муфты','муфта полипропилен'],['pipes','Угольники','угольник полипропилен']],
 ['19','Подобрать насос','Для водоснабжения из скважины уточните глубину, уровень воды, нужный напор и расход. Состав обвязки зависит от автоматики насоса.',['pumps','Насосы','насос скважин'],['valves','Обратные клапаны','клапан обратный'],['heating','Гидроаккумуляторы','гидроаккумулятор']],
 ['03','Обустроить канализацию','Выберите внутреннюю или наружную систему. Сверьте диаметр, углы поворотов и тип соединений.',['waste','Трубы','труба'],['waste','Отводы','отвод'],['waste','Тройники','тройник']]
 ];
 function guide(plan){
  const [code,name,text,...parts]=plan;
  const card=document.createElement('article');
  card.className='td-guide';
  card.innerHTML='<h3></h3><p></p><nav></nav>';
  card.querySelector('h3').textContent=name;
  card.querySelector('p').textContent=text;
  for(const [group,label,term] of parts){
   const link=document.createElement('a');
   link.href='/catalog/'+group+'/?q='+encodeURIComponent(term)+'&guide=1#catalogSearch';
   link.textContent=label+' →';
   card.querySelector('nav').append(link);
  }
  return card;
 }
 const home=document.querySelector('#tasks>div');
 if(home)home.replaceChildren(...plans.map(guide));
 window.tdGuide=(product,box)=>{
  const plan=plans.find(([code])=>product.category?.startsWith(code+'.'));
  if(!plan)return;
  const card=guide(plan);
  card.querySelector('h3').textContent='Что ещё проверить при подборе';
  card.querySelector('p').append(' Ссылки ведут в каталог. Совместимость конкретных моделей уточните у менеджера.');
  box.append(card);
 };
 if(location.hash==='#projects'&&document.getElementById('projects')){
  const details=document.getElementById('projects').closest('details');
  details.open=true;details.scrollIntoView();
 }
})();
