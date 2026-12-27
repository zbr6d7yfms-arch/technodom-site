(()=>{
const labels={
 "type": "Тип",
 "nominal_pressure": "Номинальное давление",
 "diameter_mm": "Диаметр, мм",
 "wall_thickness_mm": "Толщина стенки, мм",
 "thread_sizes_from_name": "Размеры резьбы",
 "dimensions_from_name": "Размеры",
 "material": "Материал",
 "color": "Цвет",
 "standard": "Стандарт",
 "pressure_class": "Класс давления",
 "connection_sizes": "Присоединительные размеры",
 "product_type": "Тип изделия",
 "working_pressure": "Рабочее давление",
 "material_family": "Группа материалов",
 "max_working_temperature": "Максимальная рабочая температура",
 "application": "Назначение",
 "system": "Система",
 "nominal_dimensions": "Номинальные размеры",
 "body_material": "Материал корпуса",
 "seal_material": "Материал уплотнения",
 "insert_material": "Материал вставки",
 "connection_type": "Тип соединения",
 "thread_side": "Сторона резьбы",
 "short_term_temperature": "Кратковременная температура",
 "dimensions_as_marked": "Маркировка размеров",
 "nominal_diameter_mm": "Номинальный диаметр, мм",
 "continuous_flow_temperature": "Температура при постоянной подаче",
 "maximum_working_temperature": "Максимальная рабочая температура",
 "service_life": "Срок службы",
 "ring_stiffness": "Кольцевая жёсткость",
 "finish": "Отделка",
 "dimensions_cm": "Размеры, см",
 "nominal_pressure_class": "Класс номинального давления",
 "coating": "Покрытие",
 "surface_finish": "Обработка поверхности",
 "nominal_diameter_mm_from_name": "Диаметр по названию, мм",
 "length_mm": "Длина, мм",
 "sections": "Количество секций",
 "nominal_diameter_dn": "Условный проход DN",
 "connection_thread": "Присоединительная резьба",
 "thread_connection": "Резьбовое соединение",
 "reinforcement": "Армирование",
 "connection": "Подключение",
 "thread_configuration": "Вид резьбы",
 "outlets": "Количество выходов",
 "dimension_series": "Размерная серия",
 "maximum_working_pressure_bar": "Максимальное рабочее давление, бар",
 "maximum_working_temperature_c": "Максимальная рабочая температура, °C",
 "volume_l": "Объём, л",
 "linear_expansion_coefficient": "Коэффициент линейного расширения",
 "fitting_type": "Тип фитинга",
 "connection_method": "Способ соединения",
 "pipe_dimensions_mm": "Размеры трубы, мм",
 "compatible_pipe": "Подходящие трубы",
 "connection_size": "Размер соединения",
 "angle": "Угол",
 "seal": "Уплотнение",
 "compatible_pipe_materials": "Материалы подходящих труб",
 "pipe_series": "Серия труб",
 "service_life_years": "Срок службы, лет",
 "warranty_years": "Гарантия, лет",
 "angle_degrees": "Угол, °",
 "reinforced": "Армирование",
 "nominal_size_inch": "Номинальный размер, дюймы",
 "length_m": "Длина, м",
 "construction": "Конструкция",
 "pressure_bar": "Давление, бар",
 "length_cm": "Длина, см",
 "braid_material": "Материал оплётки",
 "series": "Серия",
 "main_connection": "Основное подключение",
 "outlet_connection": "Подключение выхода",
 "continuous_effluent_temperature": "Постоянная температура стоков",
 "short_term_effluent_temperature": "Кратковременная температура стоков",
 "valve_type": "Тип клапана",
 "max_working_pressure": "Максимальное рабочее давление",
 "nominal_diameter_from_name": "Номинальный диаметр по названию",
 "classes": "Классы",
 "center_distance_mm": "Межосевое расстояние, мм",
 "source_name_exact": "Название в каталоге",
 "source": "Источник",
 "verification_required": "Нужна проверка",
 "nominal_size_mm": "Номинальный размер, мм",
 "mesh_material": "Материал сетки",
 "filtration": "Фильтрация",
 "heat_output_w": "Тепловая мощность, Вт",
 "outlet_spacing_mm": "Расстояние между выходами, мм",
 "filter_size": "Размер фильтра",
 "housing_format": "Формат корпуса",
 "flowmeter_adjustment": "Регулировка расходомера",
 "support_type": "Тип опоры",
 "compatible_ring_stiffness": "Совместимая кольцевая жёсткость",
 "temperature_range": "Диапазон температур",
 "coil_length_from_name": "Длина бухты по названию",
 "cartridge_series": "Серия картриджа",
 "package_mass_g": "Масса упаковки, г",
 "operation": "Принцип действия",
 "oxygen_barrier": "Кислородный барьер",
 "manufacturer_status": "Данные производителя",
 "pipe_size": "Размер трубы",
 "working_pressure_cold_water": "Рабочее давление холодной воды",
 "working_pressure_hot_water": "Рабочее давление горячей воды",
 "thread_size": "Размер резьбы",
 "model": "Модель",
 "side_connection": "Боковое подключение",
 "disc_material": "Материал диска",
 "thickness_from_name": "Толщина по названию",
 "component": "Компонент",
 "overall_length_mm": "Габаритная длина, мм",
 "coil_length_m": "Длина бухты, м",
 "function": "Функция",
 "adjustment_range": "Диапазон регулировки",
 "application_detail": "Область применения",
 "flax_mass_g": "Масса льна, г",
 "package_length_from_name": "Длина по маркировке",
 "sensor_type": "Тип датчика",
 "temperature_setting_range_c": "Диапазон настройки, °C",
 "remote_sensor": "Выносной датчик",
 "shutoff_valves": "Запорная арматура",
 "power_w": "Мощность, Вт",
 "working_temperature_c": "Рабочая температура, °C",
 "pipe_diameter_range_mm": "Диапазон диаметров труб, мм",
 "source_model": "Модель по источнику",
 "nominal_flow_m3_h": "Номинальный расход, м³/ч",
 "maximum_flow_m3_h": "Максимальный расход, м³/ч",
 "maximum_head_m": "Максимальный напор, м",
 "nominal_head_m": "Номинальный напор, м",
 "voltage_v": "Напряжение, В",
 "suction_connection": "Всасывающий патрубок",
 "discharge_connection": "Напорный патрубок",
 "noise_db_max": "Максимальный уровень шума, дБ",
 "protection_class": "Класс защиты",
 "insulation_class": "Класс изоляции",
 "measuring_range_l_min": "Диапазон измерения, л/мин",
 "phase_count": "Число фаз",
 "bend_radius": "Радиус изгиба",
 "bend_angles": "Углы изгиба",
 "maximum_working_pressure_mpa": "Максимальное рабочее давление, МПа",
 "design": "Исполнение",
 "dimensions_mm": "Размеры, мм",
 "working_pressure_bar": "Рабочее давление, бар",
 "length_mm_from_name": "Длина по названию, мм",
 "main_diameter_mm": "Основной диаметр, мм",
 "transition_diameter_mm": "Диаметр перехода, мм",
 "thread_size_from_name": "Резьба по названию",
 "design_feature": "Особенности конструкции",
 "nominal_diameter": "Номинальный диаметр",
 "dimension_mm": "Размер, мм",
 "size_designation": "Обозначение размера",
 "aluminum_weld": "Сварка алюминия",
 "outer_diameter_mm": "Наружный диаметр, мм",
 "coil_length": "Длина бухты",
 "applications": "Применение",
 "included_control": "Управление в комплекте",
 "pump_included": "Насос в комплекте",
 "handle_color": "Цвет рукоятки",
 "size": "Размер",
 "tube_size_mm": "Размер трубки, мм",
 "thread_size_inch": "Резьба, дюймы",
 "float_material": "Материал поплавка",
 "heating_elements": "Нагревательные элементы"
};
const root=document.querySelector('[data-product]');
if(!root)return;
const box=document.querySelector('#productDetail');
const {key,element:el,facts,money,cost,quantity,adjust,read,stockBadge,balances,photo,ready}=window.tdGoods;
const params=new URLSearchParams(location.search);
const sku=root.dataset.sku||params.get('sku')||'';
const name=root.dataset.name||params.get('name')||'';
const category=root.dataset.category||params.get('category')||'';
const choices=fetch('/assets/fast/choices.json').then(r=>r.ok?r.json():null).catch(()=>null);
const link=(text,url,cls)=>{
 const a=el('a',cls,text);a.href=url;return a;
};
const button=(text,cls)=>{
 const b=el('button',cls,text);b.type='button';return b;
};
const valueText=v=>{
 if(v==null)return '';
 if(typeof v==='boolean')return v?'Да':'Нет';
 if(Array.isArray(v))return v.map(x=>Array.isArray(x)?x.join(' × '):valueText(x)).filter(Boolean).join(', ');
 return String(v);
};
const back=root.querySelector('p > a.more[href="/catalog/"]');
try{
 const previous=new URL(document.referrer);
 if(back&&previous.origin===location.origin&&/^\/catalog\/(?:[a-z0-9-]+\/){0,2}$/.test(previous.pathname)){
  back.href=previous.pathname+previous.search;
  back.textContent=previous.searchParams.has('q')?'← К результатам поиска':'← К разделу каталога';
 }
}catch{}
if(back)box.before(back.parentElement);
// Public descriptions and characteristics retain their substantive content, not source links.
const publicText=v=>String(v??'').replace(/https?:\/\/[^\s<>"']+/gi,'').trim();
// Only use explicit outside diameter × wall markings confirmed by the diameter facet.
function pipeDimensions(p){
 if(!p.category.startsWith('01.')||p.filters[0]!=='Полипропилен')return;
 const m=p.name.match(/^труба\s+.*?(\d{2,3})\s*[хx×]\s*(\d+(?:[.,]\d+)?)\s*мм/i);
 if(!m||+m[1]!==+p.filters[1])return;
 const wall=Number(m[2].replace(',','.'));
 if(wall>0&&wall<+m[1]/3)return {diameter:+m[1],wall};
}
function cardFacts(p){
 const rows=facts(p),pipe=pipeDimensions(p);
 if(!pipe)return rows;
 return [
  {label:'Наружный диаметр',value:pipe.diameter+' мм'},
  {label:'Толщина стенки',value:pipe.wall.toLocaleString('ru-RU')+' мм'},
  ...rows.filter(f=>f.i!==1)
 ];
}
function diagram(p,profile){
 const pipe=pipeDimensions(p);
 const valve=profile.startsWith('шаровой кран')&&/^(ВР|НР)\/(ВР|НР)$/.test(p.filters[16]);
 if(!pipe&&!valve)return;
 const block=el('section','detail-section fit-diagram');
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('role','img');
 const title=pipe?'Сечение трубы':'Подключение крана';
 block.append(el('h2','',title),svg);
 if(pipe){
  const inner=52-104*pipe.wall/pipe.diameter;
  const wall=pipe.wall.toLocaleString('ru-RU');
  svg.setAttribute('viewBox','0 0 320 146');
  svg.setAttribute('aria-label','Наружный диаметр '+pipe.diameter+' мм, стенка '+wall+' мм');
  svg.innerHTML=`<g stroke="#196498" stroke-width="1.6">
   <circle cx="72" cy="64" r="52" fill="#a7d9fb"/>
   <circle cx="72" cy="64" r="${inner}" fill="white"/>
   <path d="M20 64v68m104-68v68M20 126h104M151 35h14M124 126l27-27h14" fill="none" stroke-width="1"/>
   <path d="M20 126l6-3v6zM124 126l-6-3v6z" fill="#196498"/>
   <circle cx="${98+inner/2}" cy="64" r="3" fill="#005aba" stroke="white"/>
   <path d="M${98+inner/2} 64L151 35" fill="none"/>
   </g><text x="172" y="30">Стенка</text><text x="172" y="51" font-weight="700">${wall} мм</text>
   <text x="172" y="94">Наружный Ø</text><text x="172" y="115" font-weight="700">${pipe.diameter} мм</text>`;
  block.append(el('p','','Для подбора фитинга используйте наружный диаметр трубы. Сверьте материал и способ соединения.'));
 }else{
  const ends=p.filters[16].split('/'),size=profile.split(" · ")[1];
  const name=end=>end==='ВР'?'Внутренняя':'Наружная';
  svg.setAttribute('viewBox','0 0 320 108');
  svg.setAttribute('aria-label',ends.map(end=>name(end)+' резьба '+size).join(', '));
  const socket=end=>end==='ВР'
   ?'<path d="M73 31h69v30H73v-8h30V39H73z"/><path d="M76 39l4 4 4-4 4 4 4-4 4 4 4-4M76 53l4-4 4 4 4-4 4 4 4-4 4 4"/>'
   :'<path d="M73 36h35v-5h34v30h-34v-5H73z"/><path d="M78 36v20m6-20v20m6-20v20m6-20v20m6-20v20"/>';
  svg.innerHTML=`<g stroke="#196498" stroke-width="2" fill="#c2e5fa">
   ${socket(ends[0])}<g transform="translate(320 0) scale(-1 1)">${socket(ends[1])}</g>
   <rect x="154" y="12" width="12" height="18"/><rect x="124" y="5" width="72" height="10" rx="4" fill="#196498"/>
   <circle cx="160" cy="46" r="25"/><circle cx="160" cy="46" r="15" fill="white"/>
   <path d="M145 46h30"/></g>`;
  ends.forEach((end,i)=>{
   const text=document.createElementNS(svg.namespaceURI,'text');
   text.setAttribute('x',i?248:72);text.setAttribute('y',94);text.setAttribute('text-anchor','middle');
   text.textContent=name(end)+' '+size;svg.append(text);
  });
  block.append(el('p','','К внутренней резьбе подходит наружная того же размера и стандарта, к наружной — внутренняя. Схема условная, направление потока не указано.'));
 }
 return block;
}
function specifications(p){
 const list=el('dl','detail-specs');
 const shown=new Set();
 const row=(title,value)=>{
  if(/(?:источник|откуда взяты данные|сайт производителя)/i.test(title))return;
  value=publicText(value);
  if(/^(?:https?:|нет данных|не указано)$/i.test(value))return;
  if(value===''||shown.has(title+value))return;
  shown.add(title+value);
  const pair=el('div');
  pair.append(el('dt','',title),el('dd','',value));list.append(pair);
 };
 const curated=p.guide?.fields;
 if(curated)for(const [label,value] of Object.entries(curated))row(label,valueText(value));
 const specs=curated?{}:(p.technical_specs||{});
 if(!curated&&!Object.keys(specs).length){
  row('Раздел',p.category.replace(/^\d+\.\s*/,'').replace(/\s+/g,' '));
  if(p.brand&&p.brand!=='Бренд не указан')row('Бренд',p.brand);
  if(p.unit)row('Единица продажи',p.unit);
 }
 for(const [code,value] of Object.entries(specs)){
  if(/(?:^|_)(?:source|url)(?:_|$)/i.test(code))continue;
  const title=labels[code]||code.replaceAll('_',' ');
  row(title,valueText(value));
 }
 for(const f of curated?[]:cardFacts(p)){
  if((f.i===0&&specs.material)||(f.i===2&&(specs.pressure_class||specs.nominal_pressure))||
     (f.i===3&&specs.connection_sizes)||(f.i===16&&specs.thread_configuration))continue;
  row(f.label,f.value);
 }
 if(!list.children.length)return null;
 const section=el('section','detail-section');
 section.append(el('h2','','Характеристики'),list);
 const terms=[
  [/(?:^|[^a-z])DN(?![a-z])|условный проход|номинальный диаметр/i,'DN — условный размер прохода. Для подбора трубы проверьте наружный диаметр и толщину стенки.'],
  [/(?:^|[^a-z])PN(?![a-z])|номинальное давление/i,'PN — класс номинального давления. Допустимое рабочее давление при нужной температуре проверьте по паспорту.'],
  [/резьб|(?:^|[^а-я])(?:ВР|НР)(?![а-я])/i,'ВР — внутренняя резьба, НР — наружная. Для соединения сверьте размер, стандарт резьбы и способ уплотнения.'],
  [/межосев/i,'Межосевое расстояние измеряют между центрами подключений. Для установки отдельно проверьте полную высоту изделия.']
 ];
 const help=el('details','related-accessories');
 help.append(el('summary','','Как читать характеристики'));
 for(const [pattern,text] of terms)if(pattern.test(list.textContent+' '+p.name))help.append(el('p','selection-note',text));
 if(help.children.length>1)section.append(help);
 return section;
}
function guidance(p){
 const code=p.category.slice(0,2);
 const checks={
  '01':'Сверьте маркировку материала и наружный диаметр. PN обозначает класс давления. Допустимое давление при рабочей температуре уточните по паспорту серии.',
  '02':'Для соединения важны наружный диаметр трубы, толщина стенки и тип фитинга. Для пресс-фитинга проверьте профиль инструмента.',
  '03':'Уточните, где пройдёт канализация, внутри здания или снаружи. Проверьте диаметр, тип раструба и уплотнения.',
  '04':'Сверьте расположение труб и способ подключения. Межосевое расстояние измеряют между центрами подводящих труб. Не путайте его с высотой радиатора.',
  '05':'НР означает наружную резьбу, ВР — внутреннюю. Сверьте обе стороны крана, размер резьбы и допустимые параметры среды.',
  '06':'Проверьте размер и тип резьбы на обоих концах. НР означает наружную резьбу, ВР — внутреннюю.',
  '07':'Сверьте диаметр входа, число выходов и тип подключения каждой линии.',
  '19':'Для насоса важны расход, напор и рабочая среда. Сверьте рабочую точку с графиком производителя.',
  '08':'Сверьте размер подключения и требуемую тонкость очистки. Уточните, какой сменный элемент подходит к корпусу и хватит ли места для его замены.',
  '09':'Найдите стрелку направления потока и проверьте допустимое положение клапана при монтаже. Уточните размер соединений и давление открытия.',
  '10':'Проверьте тип системы отопления, направление подачи и исполнение клапана. Для термоголовки сверьте крепление с моделью клапана.',
  '12':'Для замены счётчика понадобятся монтажная длина, диаметр и диапазон температуры воды. Для передачи показаний проверьте вид выхода.',
  '13':'Проверьте назначение бака, объём, рабочее давление и расположение патрубка. Для питьевой воды сверьте допуск мембраны по паспорту.',
  '14':'Измерьте наружный диаметр трубы с учётом покрытия. Сверьте толщину, длину и единицу продажи изоляции.',
  '15':'Сверьте назначение расходного материала, фасовку и совместимость с рабочей средой. Для герметизации проверьте тип соединения.',
  '16':'Сверьте элементы с проектом тёплого пола. Для трубы уточните длину бухты и диаметр, для автоматики проверьте питание и совместимость с приводами.',
  '17':'Сверьте размеры и материал деталей, с которыми предстоит работать. Уточните, какие насадки входят в комплект.',
  '18':'Сверьте с проектом условный проход DN, номинальное давление PN, рабочую среду и исполнение присоединительных поверхностей.',
  '20':'Проверьте диапазон измерений или регулировки, размер подключения и положение прибора. Для электрических моделей сверьте тип сигнала и питание.',
  '21':'Проверьте марку стали, размер трубы и способ соединения. Для пресс-систем сверьте профиль губок инструмента.',
  '22':'Проверьте наружный диаметр, материал и состояние поверхности трубы. Уточните исполнение второго конца и рабочую среду.',
  '23':'Сверьте габариты, расположение подводки и допустимое положение монтажа. Проверьте мощность и требования производителя к электропитанию.',
  '25':'Проверьте допуск для конкретного вида газа, давление и способ присоединения. Подбор и установку согласуйте со специалистом газовой службы.',
  '26':'Измерьте расстояние между подводками и свободное место на стене. Проверьте вариант подключения и комплект крепежа.',
  '29':'Сверьте наружный диаметр и толщину стенки. Для соединительных деталей уточните способ монтажа, а для отводов ещё и угол поворота.',
  '27':'Проверьте наружный диаметр, назначение трубы и способ соединения. Для питьевой воды уточните допуск производителя.'
 };
 const section=el('section','detail-section advice-box');
 section.append(el('h2','','Что проверить перед покупкой'),
  el('p','',p.guide?.check||checks[code]||'Сопоставьте маркировку, размеры и условия эксплуатации с паспортом модели. Если у вас есть проект или фото старой детали, приложите их к письму.'));
 const subject='Подбор по артикулу '+p.sku;
 const body='Здравствуйте! Помогите проверить совместимость товара '+(p.official_name||p.name)+' (арт. '+p.sku+').\n\nС чем нужно соединить: ';
 section.append(link('Спросить о совместимости →','mailto:technodom.pro@bk.ru?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)));
 return section;
}
function sizePicker(p,data){
 const group=data?.groups?.[data?.sizes?.[p.sku]];
 if(!group||!group.items.some(([code])=>code===p.sku))return;
 const nav=el('nav','size-options');
 nav.setAttribute('aria-label',group.label);
 nav.append(el('strong','',group.label));
 for(const [code,text,url] of group.items){
  if(!url?.startsWith('/catalog/'))continue;
  const size=group.label==='Резьба'?text.replace(/^11\/(2|4)"$/,'1 1/$1″').replace('"','″'):text;
  const item=link(size,url);
  if(p.sku===code)item.setAttribute('aria-current','page');
  item.title='Артикул '+code;
  nav.append(item);
 }
 return nav;
}
function buy(p,data){
 const area=el('section','detail-purchase');
 const price=el('div','detail-price',cost(p)?money(cost(p)):'Цена по запросу');
 if(cost(p))price.append(el('small','',' за '+p.unit));
 const status=stockBadge(p);
 const qty=quantity(p);
 const count=el('div','detail-quantity');
 const label=el('span','quantity-label','Количество, '+(p.unit||'шт.'));
 const step=el('div','detail-stepper');
 const minus=button('−','qty-minus'),plus=button('+','qty-plus');
 minus.setAttribute('aria-label','Уменьшить количество');plus.setAttribute('aria-label','Увеличить количество');
 const change=delta=>{const n=qty.valueAsNumber;if(!Number.isSafeInteger(n))qty.value='1';else qty.value=String(Math.max(1,Math.min(2147483647,n+delta)));update()};
 minus.onclick=()=>change(-1);plus.onclick=()=>change(1);
 step.append(minus,qty,plus);count.append(label,step);
 const total=el('output','line-total');total.setAttribute('aria-live','polite');
 const totalBlock=el('div','selected-total');totalBlock.append(el('span','','Сумма за выбранное количество'),total);
 const extras=el('fieldset','accessories');
 const selected=[];
 const ids=data?.sets?.[p.sku]||[];
 if(ids.length){
  extras.append(el('legend','','Добавить фитинги'),el('p','selection-note',p.brand+' · '+p.filters[1]+' мм. Совпадают бренд и диаметр. Проверьте серию, способ соединения и условия эксплуатации.'));
  for(const id of ids){
   const part=data?.parts?.[id];if(!part||!part.seo_url?.startsWith('/catalog/'))continue;
   const row=el('div','extra-row');
   const check=el('input');check.type='checkbox';check.setAttribute('aria-label','Выбрать '+id);
   const detail=el('div');
   detail.append(link(part.official_name||part.name,part.seo_url),
    el('small','','Арт. '+part.sku+' · '+(cost(part)?money(cost(part))+' / '+part.unit:'По запросу')));
   const amount=quantity(part);amount.disabled=true;
   check.onchange=()=>{amount.disabled=!check.checked;update()};
   amount.oninput=update;
   selected.push({part,check,amount});
   row.append(check,detail,amount);extras.append(row);
  }
 }
 const add=button('В корзину','btn purchase-add');
 const message=el('p','add-message');message.setAttribute('role','status');
 const go=link('Открыть корзину','/request/','view-order');
 const checkout=link('К оформлению →','/request/#checkout','view-order');
 const included=el('span','in-cart');
 const cartRow=el('div','cart-state');cartRow.append(included,go,checkout);
 const order=()=>[[p,qty],...selected.filter(x=>x.check.checked).map(x=>[x.part,x.amount])];
 function update(){
  const cart=read();
  const old=Number(cart.find(x=>x.key===key(p))?.quantity||0);
  included.textContent=old?'В корзине '+old+' '+p.unit:'';
  cartRow.hidden=!cart.length;checkout.hidden=!old;
  const entries=order();
  const valid=entries.every(([item,input])=>input.checkValidity());
  const sum=entries.reduce((s,[item,input])=>s+cost(item)*input.valueAsNumber,0);
  total.textContent=valid&&Number.isSafeInteger(sum)&&entries.every(([item])=>cost(item))?money(sum):'Сумма уточняется';
  status.update(old+(qty.valueAsNumber||0));
  const short=entries.some(([item,input])=>{
   const n=balances.get(key(item));
   return n!=null&&input.valueAsNumber+Number(cart.find(x=>x.key===key(item))?.quantity||0)>n;
  });
  message.textContent=short?'Количество превышает тестовый остаток. В корзине можно запросить поставку.':'';
  add.textContent=entries.length>1?'Добавить комплект · '+entries.length+' поз.':old?'Добавить ещё':'Добавить в корзину';
  minus.disabled=qty.valueAsNumber<=1;plus.disabled=qty.valueAsNumber>=2147483647;
 }
 qty.oninput=update;
 add.onclick=()=>{
  const entries=order();
  for(const [,field] of entries)if(!field.reportValidity())return;
  if(!adjust(entries.map(([item,field])=>[item,field.valueAsNumber]),'product')){
   message.textContent='Проверьте количество товаров.';return;
  }
  selected.forEach(({check,amount})=>{check.checked=false;amount.disabled=true;amount.value='1'});
  qty.value='1';update();
  message.textContent=entries.length===1?'Товар добавлен.':'Комплект добавлен в корзину.';
 };
 const top=el('div','price-stock');top.append(price,status);
 const actions=el('div','detail-actions');actions.append(count,totalBlock,add);
 area.append(top);
 if(p.priceWarning)area.append(el('p','selection-note',p.priceWarning));
 area.append(actions,cartRow,message);
 const delivery=el('div','purchase-delivery');
 delivery.append(el('strong','','Получение заказа'),el('span','','Самовывоз со склада или доставка по Санкт-Петербургу и Ленинградской области.'),link('Условия получения →','/contacts/#pickup','pickup-link'));
 area.append(delivery);
 if(selected.length){
  const optional=el('details','related-accessories');
  optional.append(el('summary','','Подобрать фитинги по диаметру ('+selected.length+')'),extras);
  const copyList=button('Скопировать список для Excel','copy-sku');
  const result=el('div','selection-note');result.setAttribute('role','status');
  copyList.onclick=async()=>{
   const entries=order();
   for(const [,input] of entries)if(!input.reportValidity())return;
   const rows=entries.map(([item,input])=>[item.sku,input.value].join('\t')).join('\n');
   try{
    await navigator.clipboard.writeText(rows);
    result.textContent='Скопировано позиций — '+entries.length+'. Вставьте в Excel или заказ по списку.';
   }catch{
    const field=el('textarea');field.readOnly=true;field.value=rows;
    field.setAttribute('aria-label','Артикулы и количество для копирования');
    result.replaceChildren(field);field.select();
   }
  };
  optional.append(copyList,result);
  optional.addEventListener('input',()=>result.replaceChildren());
  qty.addEventListener('input',()=>result.replaceChildren());
  step.addEventListener('click',()=>result.replaceChildren());
  area.append(optional);
 }
 update();
 window.addEventListener('td-update',update);
 window.addEventListener('storage',update);
 window.addEventListener('pageshow',update);
 return area;
}
// Add only the actual storefront offer after the matching product and current public data load.
function refreshOfferSchema(p){
 const node=document.getElementById('td-seo-data');if(!node)return;
 try{
  const data=JSON.parse(node.textContent);
  const schema=data['@graph']?.find(x=>x['@type']==='Product');
  if(!schema||String(schema.sku)!==String(p.sku))return;
  delete schema.offers;
  const amount=cost(p);
  if(!window.tdGoods.demo&&!p.priceWarning&&Number.isSafeInteger(amount)&&amount>0){
   const offer={'@type':'Offer',price:(amount/100).toFixed(2),priceCurrency:'RUB',url:schema.url};
   if(['available','many'].includes(p.offerAvailability))offer.availability='https://schema.org/InStock';
   else if(p.offerAvailability==='out')offer.availability='https://schema.org/OutOfStock';
   schema.offers=offer;
  }
  node.textContent=JSON.stringify(data).replace(/</g,'\\u003c');
 }catch(error){console.warn('Product offer metadata unavailable',error)}
}
function render(p,data,profile){
 const title=p.official_name||p.guide?.title||p.name;
 const meta=document.querySelector('meta[name=description]');if(meta){const text=publicText(p.guide?.summary||p.description);meta.content=(title+'. Артикул '+p.sku+'. '+(text||'Характеристики и заказ в TECHNODOM.')).slice(0,320)}
 document.title=title+' — TECHNODOM';
 const id=el('div','detail-id');
 const skuText=el('span','','Арт. '+p.sku);
 const copy=button('Копировать','copy-sku');
 copy.setAttribute('aria-label','Скопировать артикул '+p.sku);
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(String(p.sku));copy.textContent='Скопировано'}
  catch{
   const range=document.createRange();range.selectNodeContents(skuText);
   const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
   copy.textContent='Артикул выделен';
  }
 };
 if(p.brand&&p.brand!=='Бренд не указан')id.append(link(p.brand,'/catalog/?brand='+encodeURIComponent(p.brand)));
 id.append(skuText,copy);
 const media=el('div','product-detail-media');photo(p,media,true);
 const left=el('div','detail-visual');
 left.append(media);
 window.tdPick(left,p,location.pathname+location.search);
 const links=el('div','detail-links');
 links.append(link('Избранное →','/catalog/?view=favorites#selection'),link('Сравнить товары →','/catalog/?view=compare#selection'));
 left.append(links);
 const info=el('div','detail-offer');
 const top=el('div','detail-top');
 top.append(id,el('h1','',title));
 const quick=el('dl','quick-specs');
 for(const f of cardFacts(p).slice(0,4)){const pair=el('div');pair.append(el('dt','',f.label),el('dd','',f.value));quick.append(pair)}
 if(quick.children.length){info.append(quick,link('Все характеристики ↓','#characteristics','details-jump'))}
 if(p.guide)info.append(el('p','item-purpose',publicText(p.guide.summary)));
 const picker=sizePicker(p,data);
 if(picker)info.append(picker);
 info.append(buy(p,data));
 if(!window.tdGoods.demo&&!['available','many'].includes(p.offerAvailability)){
  const help=el('div','purchase-delivery');
  const mail='mailto:technodom.pro@bk.ru?subject='+encodeURIComponent('Подбор замены для '+p.sku)+'&body='+encodeURIComponent('Здравствуйте! Уточните срок поставки и возможную замену для '+title+' (арт. '+p.sku+').');
  if(profile)help.append(link('Проверить похожие товары в наличии →','/catalog/?q='+encodeURIComponent(p.sku)+'#alternatives','pickup-link'));
  help.append(link('Уточнить срок и замену у менеджера →',mail,'pickup-link'));
  info.append(help);
 }
 const hero=el('div','detail-hero');hero.append(top,left,info);
 const below=el('div','detail-columns');
 const primary=el('div'),secondary=el('div');
 const scheme=diagram(p,profile);
 if(scheme){scheme.id="connection-scheme";primary.append(scheme);info.querySelector(".details-jump")?.before(link("Смотреть схему ↓","#connection-scheme","details-jump"))}
 const specs=specifications(p);
 if(specs){specs.id='characteristics';primary.append(specs)}
 const description=publicText(p.description);
 if(description&&description!==publicText(p.guide?.summary)){
  const text=el('section','detail-section');text.id='description';text.append(el('h2','','Описание'),el('p','description-content',description));
  primary.append(text);
 }
 if(!specs&&!p.description){
  const missing=el('section','detail-section');missing.id='characteristics';
  missing.append(el('h2','','Параметры уточняются'),el('p','','Укажите артикул '+p.sku+' в письме менеджеру, чтобы получить характеристики модели.'));
  primary.append(missing);
 }
 secondary.append(guidance(p));
 const related=window.tdTaskLinks?.(p.category.slice(0,2));
 if(related){
  const section=el('section','detail-section product-docs');
  section.append(el('h2','','Смотрите в каталоге'),...Array.from(related.children));secondary.append(section);
 }
 // Source fields are retained for internal verification, not displayed to shoppers.
 below.append(primary,secondary);
 box.replaceChildren(hero,below);
 refreshOfferSchema(p);
 const path=location.pathname+location.search;
 try{
  const history=JSON.parse(localStorage.getItem('td-recent')||'[]').filter(x=>x.path!==path);
  localStorage.setItem('td-recent',JSON.stringify([{name:title,path},...history].slice(0,4)));
 }catch{}
}
Promise.all([window.TD_PRODUCTS_PROMISE,choices,ready,import('/assets/find.mjs?v=20261222-alt2')]).then(async ([products,data,,searchModule])=>{
 const matches=products.filter(p=>String(p.sku||'')===sku&&(!name||[p.name,p.official_name,p.legacy_name].includes(name))&&(!category||[p.category,p.catalog_category].includes(category)));
 if(matches.length!==1){
  const error=el('div','empty',matches.length?'У этого артикула несколько вариантов. ':'Товар не найден. ');
  error.append(link('Выбрать в каталоге →','/catalog/?q='+encodeURIComponent(sku)));
  box.replaceChildren(error);return;
 }
 const item=matches[0];
 // SKU-only facts and accessory sets are not safe for multiple source variants.
 const repeated=products.filter(p=>String(p.sku||'')===sku).length>1;
 if(repeated)data=null;
 if(data?.parts&&window.tdResolveOffers){
  // The compact accessory index contains historical prices; use the same current offers as the cart.
  const entries=Object.entries(data.parts);
  const updated=await window.tdResolveOffers(entries.map(([,part])=>part));
  data={...data,parts:Object.fromEntries(entries.map(([id],i)=>[id,updated[i]]))};
 }
 const filters=Object.assign([],data?.facts?.[item.sku]||item.filters||[]);
 if(item.verifiedFilters) item.filters.forEach((value,i)=>{if(value!=null)filters[i]=value});
 const p=searchModule.enrichAttributes({...item,filters});
 render(p,data,searchModule.alternativeProfile(p));
}).catch(error=>{
 console.error(error);
 if(box.querySelector('.td-seo-preview')){const note=el('p','empty','Не удалось загрузить актуальные данные. Уточните цену и наличие у менеджера. ');note.append(link('Вернуться в каталог →','/catalog/'));box.append(note)}else box.innerHTML='<div class="empty">Не удалось загрузить данные товара. <a href="/catalog/">Вернуться в каталог →</a></div>';
});
})();

