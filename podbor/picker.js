'use strict';
(()=>{
const $=id=>document.getElementById(id);
const money=n=>(n/100).toLocaleString('ru-RU',{minimumFractionDigits:2})+' ₽';
const norm=v=>String(v??'').trim().toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ').replace(/(\d)\s*[xх*×]\s*(?=\d)/g,'$1х').replace(/(\d),(?=\d)/g,'$1.');
function add(parent,tag,text,click){
 const e=document.createElement(tag);e.textContent=text;if(click)e.onclick=click;parent.append(e);return e;
}
let products=[],rows=[],backup=null,version=0;
const patterns={
  "0": "eco nova 1[.]24f",
  "1": "ampera plus 12",
  "2": "групп;безопас;расшир;3 бар",
  "3": "бак ;18 ?л;отопл|wrv",
  "8": "насос|циркул;25[-/ ]40",
  "9": "насос|циркул;25[-/ ]60",
  "11": "евроконус|фитинг|адаптер;16х2(?![.]2);3/4",
  "12": "евроконус|фитинг|адаптер;16х2[.]2;3/4",
  "15": "кран;шар;1/2|дн 15;вн[. -]*нар|вр.?нр|в/н|г/ш;!угл|сгон|ппр|ppr|америк;!со сг|накид|полусг|11/2|1[. ]1/2|мини|mini|фильтр",
  "16": "кран;накид;3/4;!1/2|х1\"|x1\";!угл",
  "17": "кран;шар; 1\"|дн 25;сгон|со сг|америк|полусгон;!угл|1/|3/4",
  "18": "кран;шар; 1\"|дн 25;вн[. -]*нар|вр.?нр|в/н|г/ш;!угл|сгон|1/|3/4|америк;!со сг|накид|полусг|11/2|1[. ]1/2|мини|mini|фильтр",
  "23": "бак ;18 ?л;гвс|водосн|wav",
  "26": "кран;шар;3/4;сгон|со сг|америк|полусгон;!угл|ppr",
  "27": "кран;шар;3/4;вн[. -]*нар|вр.?нр|в/н|г/ш;!угл|сгон|америк|ppr;!со сг|накид|полусг|11/2|1[. ]1/2|мини|mini|фильтр",
  "30": "клапан;обратн;3/4;!фильтр|предохр",
  "31": "труба;pe-?x-?[aа];16х2(?![.]2)",
  "36": "изоляц; 18;крас",
  "37": "изоляц; 18;син",
  "46": "труба;pe-?x-?[aа];16х2[.]2",
  "47": "угол|водороз;аксиал|надвиж;16;1/2;внут|вр|вн[.];настен|установ|водороз",
  "48": "тройник;аксиал|надвиж; 16;!переход|резьб|х20|х25;!трубкой|32[(]|25[(]|15х|[хx]15|20[(].*16[(]|16[(].*20[(]",
  "49": "гильза;аксиал|надвиж; 16",
  "50": "угол;аксиал|надвиж; 16;!резьб|настен|1/2|3/4",
  "51": "заглуш;3/4;вр|внут|вн[.]",
  "52": "пробка|заглуш;3/4;нр|наруж|нар[.]",
  "53": "изоляц; 22;крас",
  "55": "евроконус|фитинг|адаптер;20х2[.]8;3/4",
  "56": "труба;pe-?x-?[aа];20х2[.]8",
  "57": "угол|водороз;аксиал|надвиж;20;1/2;внут|вр|вн[.];настен|установ|водороз",
  "58": "тройник;аксиал|надвиж; 20;!переход|резьб|х16|х25;!трубкой|32[(]|25[(]|15х|[хx]15|20[(].*16[(]|16[(].*20[(]",
  "59": "гильза;аксиал|надвиж; 20",
  "60": "угол;аксиал|надвиж; 20;!резьб|настен|1/2|3/4",
  "64": "труба;раструб|канал|stilte|terra;110х500(?![0-9])",
  "65": "труба;раструб|канал|stilte|terra;110х1000(?![0-9])",
  "66": "труба;раструб|канал|stilte|terra;110х2000(?![0-9])",
  "67": "отвод;110х45;наруж|terra",
  "68": "отвод;110х87;наруж|terra",
  "69": "отвод;110х15;наруж|terra",
  "72": "труба;раструб|канал|stilte|terra; 50х500(?![0-9])",
  "73": "труба;раструб|канал|stilte|terra; 50х1000(?![0-9])",
  "74": "труба;раструб|канал|stilte|terra; 50х2000(?![0-9])",
  "75": "отвод; 50х(87|90);!ppr|ппр|свар",
  "76": "отвод; 50х45;!ppr|ппр|свар",
  "77": "отвод; 50х30;!ppr|ппр|свар",
  "78": "отвод; 50х15;!ppr|ппр|свар",
  "89": "нерж;труба; 28х",
  "90": "нерж;труба; 22х",
  "91": "нерж;труба; 18х",
  "92": "нерж;фитинг|соединитель|разъемное соединение; 28х3/4;нр|нар[.]",
  "93": "нерж;фитинг|соединитель|разъемное соединение; 28х1(?!/| [1-9]/);нр|нар[.]",
  "94": "нерж;фитинг|соединитель|разъемное соединение; 28х1(?!/| [1-9]/);накид",
  "95": "нерж;угольник; 28(?![0-9]);!вр|нр|резьб|переход|нар[.] ?р|вн[.] ?р;!45;! вн |вн[. -]*нар",
  "96": "нерж;угольник; 28(?![0-9]);!вр|нр|резьб|переход|нар[.] ?р|вн[.] ?р;!45; вн |вн[. -]*нар",
  "97": "нерж;угольник; 28(?![0-9]);!вр|нр|резьб|переход|нар[.] ?р|вн[.] ?р;45;! вн |вн[. -]*нар",
  "98": "нерж;угольник; 28(?![0-9]);!вр|нр|резьб|переход|нар[.] ?р|вн[.] ?р;45; вн |вн[. -]*нар",
  "99": "нерж;тройник; 28х1/2;вр|вн[.]",
  "100": "нерж;тройник; 28(?![0-9х]);!резьб|переход|х[0-9]",
  "101": "нерж;фитинг|соединитель|разъемное соединение; 22х3/4;нр|нар[.]",
  "102": "нерж;фитинг|соединитель|разъемное соединение; 22х3/4;вр|вн[.]",
  "103": "нерж;фитинг|соединитель|разъемное соединение; 22х3/4;накид",
  "104": "нерж;фитинг|соединитель|разъемное соединение; 22х1(?!/| [1-9]/);нр|нар[.]",
  "105": "нерж;угольник|отвод; 22х3/4;нр|нар[.]",
  "106": "нерж;угольник; 22(?![0-9]);!вр|нр|резьб|переход|нар[.] ?р|вн[.] ?р;!45;! вн |вн[. -]*нар",
  "107": "нерж;угольник; 22(?![0-9]);!вр|нр|резьб|переход|нар[.] ?р|вн[.] ?р;!45; вн |вн[. -]*нар",
  "108": "нерж;угольник; 22(?![0-9]);!вр|нр|резьб|переход|нар[.] ?р|вн[.] ?р;45;! вн |вн[. -]*нар",
  "109": "нерж;угольник; 22(?![0-9]);!вр|нр|резьб|переход|нар[.] ?р|вн[.] ?р;45; вн |вн[. -]*нар",
  "110": "нерж;тройник; 22х1/2;вр|вн[.]",
  "111": "нерж;тройник; 22(?![0-9х]);!резьб|переход|х[0-9]",
  "112": "хомут;двойн;22|20-24",
  "113": "хомут;20-24",
  "114": "хомут;23-28",
  "115": "нерж;фитинг|соединитель|разъемное соединение; 18х3/4;накид",
  "116": "нерж;фитинг|соединитель|разъемное соединение; 18х1/2;нр|нар[.]",
  "117": "нерж;угольник; 18(?![0-9]);!вр|нр|резьб|переход|нар[.] ?р|вн[.] ?р;!45;! вн |вн[. -]*нар",
  "118": "нерж;угольник; 18(?![0-9]);!вр|нр|резьб|переход|нар[.] ?р|вн[.] ?р;!45; вн |вн[. -]*нар",
  "119": "нерж;угольник; 18(?![0-9]);!вр|нр|резьб|переход|нар[.] ?р|вн[.] ?р;45;! вн |вн[. -]*нар",
  "120": "нерж;угольник; 18(?![0-9]);!вр|нр|резьб|переход|нар[.] ?р|вн[.] ?р;45; вн |вн[. -]*нар",
  "5": "кроншт;коллект",
  "6": "насосн;групп|узел;смес;без насоса",
  "7": "коллект;расх;[хx]9 |9 вых|9 конт|9 отв;!без расх",
  "10": "коллект;без расход|баланс[.];[хx]5 |5 вых|5 конт|5 отв",
  "13": "теплонос;пропилен;30;50",
  "14": "коаксиал;комплект|дымоход;1000|1([.]0)? ?м",
  "19": "переходник; вн ;1[. ]?1/4\" ?[хx] ?1\"",
  "20": "фильтр;прям;3/4;!вентиль|кран",
  "21": "irp 200 v",
  "25": "клапан;предохр|сброс;1/2; 6([.]0)? ?бар;!нар",
  "28": "кран;шар;3/4;нар[. -]*нар|нр.?нр|н/н|ш/ш;!угл|ppr",
  "29": "насос;гвс|рецирк;15[-/ ]|1/2",
  "32": "подлож;тепл;3;30",
  "33": "якор;16-20",
  "34": "фиксатор;поворот;16|18",
  "35": "фиксатор;поворот;20|22",
  "38": "скотч|лента;армир|сантех;сер",
  "54": "клипс|опора|крепление для труб; 20;!х",
  "61": "хомут;44-50;шпил",
  "62": "хомут;108-114;шпил",
  "70": "крестов;110х50х50;87",
  "71": "тройник;110х50[/х](45|87|90)",
  "79": "тройник; 50х50[/х]| 50х50 ;!ppr|ппр",
  "80": "клипс|крепление|хомут; 50 ?мм",
  "81": "восстанов;110",
  "82": "фильтр;маном;3/4| 1\";!1/2",
  "83": "колба|корпус|фильтр;нерж;10;bb|бб|big;!проклад",
  "84": "картридж;bb|бб|big;10;10 ?мк",
  "86": "трап;сух;100",
  "87": "насос;повыш;3/4|20[-/]"
};
const rules=Object.fromEntries(Object.entries(patterns).map(([k,v])=>[k,v.split(';').map(t=>[t.startsWith('!'),new RegExp(t.replace(/^!/,''))])]));
function spec(s){
 if(/кронш.*коллект/.test(s))return 5;
 if(/насосная группа.*смес.*без насоса/.test(s))return 6;
 if(/коллект.*9 выход.*с расход/.test(s))return 7;
 if(/коллект.*5 выход.*без расход/.test(s))return 10;
 if(/теплонос.*30.*50.*пропилен/.test(s))return 13;
 if(/коаксиал.*дымоход.* 1 ?м/.test(s))return 14;
 if(/переход 1 1\/4 вр.*1" нр/.test(s))return 19;
 if(/фильтр прям.*3\/4/.test(s))return 20;
 if(/irp 200 v/.test(s))return 21;
 if(/клапан.*сбр.*1\/2.* 6 ?бар/.test(s))return 25;
 if(/^кран 3\/4 нр$/.test(s))return 28;
 if(/насос.*гвс.*1\/2/.test(s))return 29;
 if(/подложка.*3 мм.*тепл/.test(s))return 32;
 if(/якор.*16-20/.test(s))return 33;
 if(/фиксатор поворота/.test(s))return s.includes('16-18')?34:s.includes('20-22')?35:null;
 if(/скотч.*сер.*сантех/.test(s))return 38;
 if(/клипса 20 мм/.test(s))return 54;
 if(/хомут.*шпильке/.test(s))return s.includes(' 50"')?61:s.includes(' 110"')?62:null;
 if(/крестов.*110.50.50.*87/.test(s))return 70;
 if(/тройник.*110.50.110/.test(s))return 71;
 if(/^тройник 50 мм$/.test(s))return 79;
 if(/^клипса 50 мм$/.test(s))return 80;
 if(/восстановитель раструба 110/.test(s))return 81;
 if(/фильтр.*маномет.*3\/4/.test(s))return 82;
 if(/фильтр.*бб ?10.*нерж/.test(s))return 83;
 if(/картридж.*бб ?10.*10 мк/.test(s))return 84;
 if(/трап.*сух.*100/.test(s))return 86;
 if(/насос.*повыш.*3\/4/.test(s))return 87;
 if(/хомут одинарный/.test(s))return s.includes('22 мм')?113:s.includes('28 мм')?114:null;

 if(/eco nova 1[.]24f/.test(s))return 0;
 if(/ampera plus 12(?!\d)/.test(s))return 1;
 if(s.includes('группа безопасности')&&s.includes('расшир')&&s.includes('3/4')&&s.includes('3бар'))return 2;
 if(/бак.*18 ?л/.test(s)&&s.includes('расш'))return s.includes('гвс')?23:s.includes('отоп')?3:null;
 if(/насос/.test(s)&&!/дренаж|скваж|фекал/.test(s)){
  if(/25[-/ ]40(?!\d)/.test(s))return 8;
  if(/25[-/ ]60(?!\d)/.test(s))return 9;
 }
 if(/труба/.test(s)&&/pex|сшит/.test(s)&&!/pex-b/.test(s)){
  if(s.includes('16х2.0'))return 31;
  if(s.includes('16х2.2'))return 46;
  if(s.includes('20х2.8'))return 56;
 }
 if(/евроконус|фитинг компрес/.test(s)&&s.includes('3/4')){
  if(s.includes('16х2.0'))return 11;
  if(s.includes('16х2.2'))return 12;
  if(s.includes('20х2.8'))return 55;
 }
 if(/теплоизоляц/.test(s)){
  if(s.includes('18')&&s.includes('крас'))return 36;
  if(s.includes('18')&&s.includes('син'))return 37;
  if(s.includes('22')&&s.includes('крас'))return 53;
 }
 if(/аксиал|акусиал/.test(s)&&/ (16|20)(?!\d)/.test(s)){
  const i=s.includes(' 20')?57:47;
  if(s.includes('тройник')&&!s.includes('х'))return i+1;
  if(s.includes('гильза'))return i+2;
  if(s.includes('угол'))return s.includes('установ')?i:!s.includes('/')?i+3:null;
 }
 if(/заглуш/.test(s)&&s.includes('3/4'))return s.includes('вр')?51:s.includes('нр')?52:null;
 if(/клапан.*обрат|обрат.*клапан/.test(s)&&s.includes('3/4'))return 30;
 if(s.includes('кран')&&!s.includes('углов')){
  if(s.includes('3/4')){
   if(s.includes('накид'))return 16;
   if(s.includes('американ'))return 26;
   if(s.includes('вр')&&s.includes('нр'))return 27;
  }
  if(s.includes('1/2')&&s.includes('вр')&&s.includes('нр'))return 15;
  if(s.includes(' 1"')&&s.includes('вр')&&s.includes('нр'))return s.includes('америк')?17:18;
 }
 if(s.includes('нерж')){
  const d=s.match(/\b(18|22|28)\b/)?.[1];
  if(d&&s.includes('труба'))return {28:89,22:90,18:91}[d];
  if(d&&s.includes('угол')){
   if(d==='22'&&s.includes('3/4')&&s.includes(' нр'))return 105;
   if((s.includes('90')||s.includes('45'))&&s.includes('впр'))return {28:95,22:106,18:117}[d]+(s.includes('45')?2:0)+(s.includes('внр')?1:0);
  }
  if(d&&s.includes('тройник')&&d!=='18'&&s.includes('впр'))return (d==='28'?99:110)+(s.includes('1/2')?0:1);
  if(d&&s.includes('переход')){
   if(s.includes('3/4')){
    if(s.includes('гайк'))return {22:103,18:115}[d];
    if(s.includes('нр'))return {28:92,22:101}[d];
    if(s.includes('вр')&&d==='22')return 102;
   }
   if(s.includes('1/2')&&d==='18'&&s.includes('нр'))return 116;
   if(/ 1[" ]/.test(s))return s.includes('гайк')&&d==='28'?94:s.includes('нр')?{28:93,22:104}[d]:null;
  }
 }
 if(/канализ|остендорф|ostendorf/.test(s)){
  let m=s.match(/(50|110)х(500|1000|2000)(?!\d)/);
  if(m&&s.includes('труба'))return (m[1]==='50'?72:64)+['500','1000','2000'].indexOf(m[2]);
  if(s.includes('отвод')&&s.includes('110')&&s.includes('наруж'))return s.includes('45')?67:s.includes('87')?68:s.includes('15')?69:null;
  if(s.includes('отвод')&&s.includes('50'))return s.includes('90')?75:s.includes('45')?76:s.includes('30')?77:s.includes('15')?78:null;
 }
}
function find(input,manual=false){
 const s=norm(input),rule=manual?null:rules[spec(s)],words=s.split(' ').filter(Boolean);
 if(!words.length)return [];
 const exact=products.filter(a=>a.code===s||a.text===s||a.officialText===s);
 if(!manual&&!rule&&exact.length)return exact;
 return products.filter(a=>a.code===s||a.text===s||(rule?rule.every(([negative,re])=>re.test(a.text)!==negative):words.every(w=>a.text.includes(w)||a.code.includes(w)||a.brand.toLowerCase()===w)));
}
const status=$('status');
let queued=false,failed=false;
function loadPrices(){failed=false;window.sitePrices().then(({byKey})=>{
 products=[...byKey.values()].filter(a=>a.cost>0).map(a=>({
  ...a,officialText:norm(a.official),text:norm(a.name),code:norm(a.sku),pack:/,\s*(\(|м2|уп|бух)/i.test(a.name)
 })).sort((a,b)=>a.cost-b.cost);
 status.textContent=products.length.toLocaleString('ru-RU')+' товаров · цены сайта';if(queued){queued=false;run()}
}).catch(()=>{failed=true;status.textContent='Каталог не загрузился. ';add(status,'button','Повторить',()=>{status.textContent='Загружаем каталог…';loadPrices()})});
}
loadPrices();
function reset(){queued=false;version++;rows=[];backup=null;$('results').hidden=true;$('file').value='';status.textContent=''}
$('lines').oninput=reset;
$('example').onclick=()=>{reset();$('lines').value='PA11008; 20\nPA11010; 2\nТруба нержавейка 28 мм; 8';run()};
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 reset();let id=version;status.textContent='Читаем таблицу…';
 try{
  const input=await window.tdReadList(file);
  if(id!==version)return;
  $('lines').value=input;run();
 }catch(e){if(id===version)status.textContent=e.message||'Не удалось прочитать таблицу.'}
};
$('run').onclick=run;
function run(){
 if(!products.length){queued=true;if(failed)loadPrices();if(!status.querySelector('button'))status.textContent='Ищем товары после загрузки каталога…';return}
 const lines=$('lines').value.trim().split(/\r?\n/).filter(s=>s.trim());
 if(!lines.length||lines.length>500){status.textContent='Введите от 1 до 500 строк.';return}
 const next=[];
 for(const text of lines){
  const values=window.tdParseLine(text);
  if(!values.length)continue;
  const [label,qty]=values;
  if(values.length!==2||!/^\d+$/.test(qty)||!label||+qty<1||+qty>1000000||label.length>350){status.textContent='Проверьте строку '+(next.length+1)+'. Укажите название и целое количество через точку с запятой.';return}
  next.push({name:label,n:+qty,options:find(label)});
 }
 if(!next.length){status.textContent='Добавьте хотя бы один товар.';return}
 rows=next;backup=null;$('results').hidden=false;$('filter').selectedIndex=0;
 status.textContent='Загружено позиций — '+rows.length;draw();
 $('results').scrollIntoView({block:'start'});
 if(rows.length===1)$('list').querySelector('details').open=true;
}
function choose(brand){
 backup=rows.map(r=>r.pick);
 for(const r of rows){
  if(r.pick&&!r.pick.auto)continue;
  const a=r.options.find(a=>!a.pack&&(!brand||a.brand===brand));
  r.pick=a?{a,n:r.n,auto:true}:null;
 }
 $('filter').selectedIndex=0;draw();
}
$('auto').onclick=()=>choose('');
$('single').onclick=()=>choose($('brand').value);
$('undo').onclick=()=>{rows.forEach((r,i)=>r.pick=backup[i]);backup=null;draw()};
$('filter').onchange=()=>draw();
function draw(open){
 const chosen=rows.filter(r=>r.pick),counts=new Map(),mode=$('filter').selectedIndex;
 for(const r of rows)for(const brand of new Set(r.options.filter(a=>!a.pack&&a.brand).map(a=>a.brand)))counts.set(brand,(counts.get(brand)||0)+1);
 const select=$('brand'),prior=select.value;select.replaceChildren();
 for(const [b,n] of [...counts].sort((a,b)=>b[1]-a[1]))select.add(new Option(b+' · '+n+' поз.',b));
 if(counts.has(prior))select.value=prior;
 $('single').disabled=!counts.size;$('undo').hidden=!backup;$('next').disabled=!chosen.length;
 $('hint').textContent=chosen.length?'В заявку перейдут только выбранные товары.':rows.some(r=>r.options.length)?'Раскройте строку и выберите товар или нажмите «Автозаполнить по цене».':'Совпадений нет. Раскройте строку и уточните название или артикул.';
 $('count').textContent='Выбрано '+chosen.length+' из '+rows.length+' · Без предложения '+(rows.length-chosen.length);
 $('total').textContent=money(chosen.reduce((t,r)=>t+r.pick.a.cost*r.pick.n,0));
 const list=$('list');list.replaceChildren();
 rows.forEach((r,i)=>{
  if(mode===1&&r.pick||mode===2&&!r.pick)return;
  const d=add(list,'details',''),s=add(d,'summary','');
  add(s,'span',r.options.length?'Вариантов · '+r.options.length:'Уточнить поиск');
  s.append((i+1)+'. '+r.name+' × '+r.n);
  if(r.pick)add(s,'div',(r.pick.auto?'Авто · ':'✓ ')+r.pick.a.name+' × '+r.pick.n+' · '+money(r.pick.a.cost*r.pick.n));
  d.ontoggle=()=>{
   if(!d.open||d.children.length>1)return;
   const field=add(d,'input','');field.type='search';field.placeholder='Поиск по каталогу · Enter для поиска, пустая строка для сброса';field.value=r.search||'';
   field.onkeydown=e=>{if(e.key==='Enter'){r.search=field.value.trim();r.options=r.search?find(r.search,true):find(r.name);draw(i)}};
   if(r.pick)add(d,'button','Снять выбор',()=>{r.pick=null;backup=null;draw(i)});
   let offset=0;
   function more(){
    for(const a of r.options.slice(offset,offset+30)){
     const active=r.pick?.a===a,line=add(d,'div','');line.className='row'+(active?' picked':'');
     const desc=add(line,'div','');add(desc,'b',a.name);add(desc,'div',[a.brand,a.sku,money(a.cost)+" / "+a.unit].filter(Boolean).join(' · '));
     const qty=add(line,'input','');qty.type='number';qty.min=1;qty.max=1000000;qty.required=true;qty.placeholder='Кол-во';qty.setAttribute('aria-label','Количество в единицах продажи');qty.value=active?r.pick.n:a.pack?'':r.n;
     const button=add(line,'button',active?'Обновить':'Выбрать',()=>{if(!qty.reportValidity())return;r.pick={a,n:+qty.value};backup=null;draw(i)});
     button.className='btn';
    }
    offset+=30;if(offset<r.options.length){const btn=add(d,'button','Ещё варианты',()=>{btn.remove();more()})}
   }
   more();
  };d.open=i===open;
 });
 if(!list.children.length)add(list,'p','Нет строк по выбранному фильтру.');
}
$('excel').onclick=()=>{
 const sheet=[['TECHNODOM','Предварительный расчёт','Цены сайта'],['№','Запрос','Артикул','Предложение','Кол-во','Цена, ₽','Сумма, ₽']];
 let total=0;
 rows.forEach(({name,pick},i)=>{if(pick){const {a,n}=pick;total+=a.cost*n;sheet.push([i+1,name,a.sku,a.name,n,a.cost/100,a.cost*n/100])}});
 sheet.push(['','Итого без доставки','','','','',total/100],['','Наличие и совместимость подтверждает менеджер.']);
 if(rows.some(r=>!r.pick)){sheet.push([],['№','Позиции без предложения','Кол-во']);rows.forEach((r,i)=>{if(!r.pick)sheet.push([i+1,r.name,r.n])})}
 const w=XLSX.utils.book_new(),s=XLSX.utils.aoa_to_sheet(sheet);s['!cols']=[7,68,22,88,12,16,18].map(wch=>({wch}));XLSX.utils.book_append_sheet(w,s,'Предложение');XLSX.writeFile(w,'TECHNODOM-КП.xlsx');
};
$('next').onclick=()=>{
 const picked=rows.filter(r=>r.pick);
 if(!picked.length||!confirm('Добавить выбранные позиции в заявку — '+picked.length+' из '+rows.length+'? Остальные строки не будут переданы. На следующем шаге укажите имя и телефон.'))return;
 try{
  const cart=JSON.parse(localStorage.getItem('td-cart')||'[]');
  for(const {pick:{a,n}} of picked){
   const key=a.key,old=cart.find(x=>x.key===key);
   if(old)old.quantity+=n;
   else cart.push({key,sku:a.sku,name:a.official||a.name,unit:a.unit,category:a.category,quantity:n});
  }
  localStorage.setItem('td-cart',JSON.stringify(cart));location.assign('/request/?added=1#requestCount');
 }catch{alert('Не удалось сохранить заявку. Разрешите хранение данных сайта или скачайте Excel.')}
};
try{
 const input=sessionStorage.getItem('td-picker-input');
 sessionStorage.removeItem('td-picker-input');
 if(input){$('lines').value=input;run()}
}catch{}
})();
