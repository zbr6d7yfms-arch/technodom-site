const $=id=>document.getElementById(id)
let p=[],q=[],data=[],manual={},files=['Каталог Технодом','Список товаров'];
const key=s=>String(s??'').trim().toLowerCase().replace(/\s+/g,' ');
const norm=v=>String(v??'').trim().toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ').replace(/(\d)\s*[xх*×]\s*(?=\d)/g,'$1х').replace(/(\d),(?=\d)/g,'$1.');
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
let catalog=[];
function exact(a,s){
 const v=norm(s);
 return a.code===v||a.alias===v||a.text===v||a.official===v;
}
function pump(text){
 if(!/насос|циркул/.test(text)||/скваж|дренаж|повыш|канализац/.test(text))return '';
 const m=text.match(/(?:^|[^0-9])(25|32)\s*[-/ ]\s*([468])0?(?!\d)/);
 return m?m[1]+'/'+m[2]:'';
}
function signature(text,brand){
 const base=text.replace(/,\s*(шт\.?|м|компл\.?)$/,'');
 const pipe=base.match(/^труба pn[- ]?(\d+) (\d+х\d+(?:\.\d+)?) мм(?: |$)/);
 if(pipe&&!/армир|стекл|алюм/.test(base))return 'pp-'+pipe[1]+'-'+pipe[2];
 if(!brand||!/[0-9]/.test(base))return '';
 const cleaned=base.split(norm(brand)).join(' ').replace(/\s+/g,' ').trim();
 return cleaned.length>=7?cleaned:'';
}
function prepare(byKey){
 catalog=[...byKey.values()].filter(a=>a.cost>0);
 p=catalog.map((item,i)=>{
  const a=[i+1,item.brand,item.sku,item.name,item.cost/100];
  a.alias=norm(item.alias);a.code=norm(item.sku);a.text=norm(item.name);a.official=norm(item.official);
  a.signature=signature(a.text,item.brand);a.pump=pump(a.text);a.site=item;
  return a;
 });
 brands=[...new Set(p.map(a=>a[1]).filter(Boolean))];
}
function options(input){
 const s=norm(input),words=s.split(' ').filter(Boolean);
 if(!words.length)return [];
 const originals=p.filter(a=>a.code===s||a.alias===s||a.text===s||a.official===s);
 const groups=new Set(originals.filter(a=>a.signature).map(a=>JSON.stringify([a.signature,a.site.unit])));
 const model=pump(s)||originals.find(a=>a.pump)?.pump;
 const length=(s+' '+(originals[0]?.text||'')).match(/\b(130|180)\b/)?.[1];
 const rule=rules[spec(s)];
 const families=originals.length===1 ? Object.entries(rules)
  .filter(([id,tests])=>(+id>=89&&+id<=111||+id>=115&&+id<=120||[11,12,31,46,47,48,49,50,55,56,57,58,59,60,64,65,66,67,68,69,72,73,74].includes(+id))
    &&tests.every(([neg,re])=>re.test(originals[0].text)!==neg))
  .map(([,tests])=>tests):[];
 return p.filter(a=>{
  if(originals.includes(a))return true;
  if(model)return a.pump===model&&(!originals.length||originals[0].site.unit===a.site.unit)&&(!length||a.text.includes(length));
  if(groups.size&&a.signature&&groups.has(JSON.stringify([a.signature,a.site.unit])))return true;
  if(originals.length)return families.length===1&&a.site.unit===originals[0].site.unit&&families[0].every(([neg,re])=>re.test(a.text)!==neg);
  if(rule)return rule.every(([neg,re])=>re.test(a.text)!==neg);
  return words.every(w=>a.text.includes(w)||a.code.includes(w)||a.alias.includes(w)||a.official.includes(w)||norm(a[1])===w);
 });
}
function match(products,requests){return requests.map(r=>[r,options(r[3])])}
const titles=['Лист','Строка','№','Запрос','Кол-во','Строка каталога','Бренд','Артикул','Номенклатура','Цена, ₽','Сумма*, ₽','Проверка']
function result(i,a){
let r=q[i],v=a?.[4+$('tier').selectedIndex],price=typeof v==='number'?v:null
let status=!a?'Нет кандидатов':manual[i]?'Ручной поиск':a&&exact(a,r[3])?'Точное совпадение':/eco nova 1[.]24f|ampera plus 12|irp 200 v/i.test(r[3])&&!/combi.*pro/i.test(a[3])?'Сверить версию модели':!rules[spec(norm(r[3]))]?'Проверить текстовое совпадение':r[0]==='Котельная'?'Сверить соединения и размеры':'Проверить характеристики'
let pack=a&&/,[ ]*[(]|, ?м2|, ?уп|, ?бух/i.test(a[3])
return [...r,...(a?a.slice(0,4):['','','','']),price,price===null||pack?null:Math.round(price*r[4]*100)/100,status+(pack?' · пересчёт упаковки':'')]}
function add(parent,type,t){let el=document.createElement(type);el.textContent=t;parent.append(el);return el}
let hiddenOffers={},chosen={},cacheKey='',money=n=>n.toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₽'
const brandList=['baxi','rommer','gappo','stout','thermex','zeissler','thermagent','tim','ostendorf','valtec','mvi','pro aqua','wester','rehau','jemix','arderia','tilit','aquаlink','хемкор','политэк','тилит','slt','kan-therm','комфорт']
const brandText=s=>' '+norm(s).replace(/остендорф/g,'ostendorf').replace(/pro-? ?aqua/g,'pro aqua').replace(/[^a-zа-я0-9-]+/g,' ')+' '
function rank(i,a){
let query=brandText(q[i][3]),name=brandText(a[3]+' '+a[1])
return exact(a,q[i][3])?0:brandList.some(b=>query.includes(' '+b+' ')&&name.includes(' '+b+' '))?1:2}
function sorted(i,h){return [...h].sort((a,b)=>rank(i,a)-rank(i,b)||(price(a)??Infinity)-(price(b)??Infinity))}
function price(a){let n=a[4+$('tier').selectedIndex];return typeof n==='number'&&n>0?n:null}
const amount=(a,n)=>price(a)?Math.round(price(a)*n*100)/100:null
function persist(){try{sessionStorage.setItem(cacheKey,JSON.stringify({hiddenOffers,chosen,manual,client:$('client').value,tier:$('tier').selectedIndex}));$('memory').textContent='Выбор сохраняется в этой вкладке для того же списка товаров. Перед отправкой проверьте совместимость.'}catch{$('memory').textContent='Хранилище браузера недоступно. Скачайте КП перед закрытием.'}}
function lookup(t){let words=norm(t).split(' ');return p.filter(a=>words.every(w=>norm(a.slice(1,4).join(' ')).includes(w)))}
function init(){restoreBrand=null;$('undoBrand').hidden=true;
let hash=0,s=JSON.stringify([p,q]);for(let j=0;j<s.length;j++)hash=(Math.imul(hash,31)+s.charCodeAt(j))|0
cacheKey='td-kit4-'+hash
let z={};try{z=JSON.parse(sessionStorage.getItem(cacheKey))||{}}catch{}
hiddenOffers=z.hiddenOffers||{};chosen=z.chosen||{};manual=z.manual||{};$('client').value=z.client??$('client').value;$('tier').selectedIndex=z.tier||0
for(let i in manual)if(manual[i])data[i][1]=lookup(manual[i])
$('find').value='';draw()}
function selected(){return Object.entries(chosen).map(([i,c])=>[+i,p[c.id],c.n])}
function draw(open){
let list=$('list'),missing=data.filter(x=>!x[1].length).length,sel=selected(),invalid=sel.some(([i,a])=>!price(a))
$('source').textContent=files.join('　·　')+'　 /　'+p.length+' строк прайса'
$('stats').textContent=q.length+' поз.　•　'+data.reduce((s,x)=>s+x[1].length,0)+' вар.　•　Без вариантов — '+missing
$('count').textContent='В КП　'+sel.filter(([i,a])=>price(a)).length+' из '+q.length+' · Без предложения — '+(q.length-sel.filter(([i,a])=>price(a)).length)
$('total').textContent=money(sel.reduce((s,[i,a,n])=>s+(amount(a,n)||0),0))+(invalid?' · Без цены — вне суммы':'')
$('offer').disabled=!q.length
list.replaceChildren()
data.forEach(([r,h],i)=>{
let f=$('filter').selectedIndex,c=chosen[i]
if(f===1&&h.length||f===2&&h.length<2||f===3&&h.length!==1||f===4&&!c||f===5&&c||!norm(r.join(' ')).includes(norm($('find').value)))return
let d=add(list,'details',''),s=add(d,'summary','')
d.id='item'+i
let tag=add(s,'span',h.length?(h.some(a=>exact(a,r[3]))&&h.length>1?'Совпадение + ещё '+(h.length-1)+'':h.length+' вар.'):'Нет вариантов');if(!h.length)tag.style.color='#af5229'
s.append(r[0]+' № '+r[2]+'　'+r[3]+'　× '+r[4])
if(c){let a=p[c.id];add(s,'em',(c.auto?'Авто · '+(maker(a)||'бренд не указан')+' · ':'✓ ')+a[3]+' × '+c.n+'　'+(price(a)?money(amount(a,c.n)):'Нет цены — смените тариф или товар'))}
d.ontoggle=()=>{
if(!d.open||d.children.length>1)return
let input=add(d,'input','');input.type='search';input.placeholder='Поиск по прайсу · например «нерж 28 угольник» · Enter';input.value=manual[i]||''
function change(t){manual[i]=t;data[i][1]=t?lookup(t):match(p,[r])[0][1];draw(i)}
input.onkeydown=e=>{if(e.key==='Enter')change(input.value.trim())}
if(manual[i])add(d,'button','Вернуть автоподбор').onclick=()=>change('')
if(c)add(d,'button','Убрать из КП').onclick=()=>{$('undoBrand').hidden=true;delete chosen[i];draw(i)}
add(d,'p','Количество укажите в единицах прайса. Для фасованных товаров пересчитайте упаковки. В КП попадёт только выбранный вариант.')
let table=add(d,'table',''),head=table.insertRow()
for(let t of ['Артикул','Товар','Цена','Кол-во','Сумма','В КП'])add(head,'th',t)
for(let a of sorted(i,h)){
let tr=table.insertRow(),active=c&&p[c.id]===a
if(active)tr.className='picked'
tr.insertCell().textContent=a[2]||'—'
let name=tr.insertCell();name.textContent=a[3]
if(price(a)&&result(i,a)[10]!=null){
let k=i+'-'+p.indexOf(a),label=add(name,'label',''),box=add(label,'input','')
label.style.cssText='display:block;width:fit-content;padding:4px;margin-top:6px;font-size:12px'
box.type='checkbox';box.style.width='auto';box.checked=!hiddenOffers[k];label.append(' Показать клиенту')
box.onchange=()=>{hiddenOffers[k]=!box.checked;persist()}
}else add(name,'small',' · Не включено в файл клиента')
add(name,'small',[a[1],manual[i]?'Поиск вручную':exact(a,r[3])?'Точное совпадение':'Возможный аналог · проверьте параметры'].filter(Boolean).join(' · '))
tr.insertCell().textContent=price(a)?money(price(a)):'Нет цены'
let qty=add(tr.insertCell(),'input','');qty.type='number';qty.min='1';qty.step='1';qty.max='1000000'
let pack=/,[ ]*[(]|, ?м2|, ?уп|, ?бух/i.test(a[3])
qty.value=active?c.n:pack?'':r[4];qty.placeholder='Уточнить'
let sum=tr.insertCell(),btn=add(tr.insertCell(),'button',active?'✓ В КП':'Выбрать')
function calc(){let n=+qty.value;btn.disabled=!qty.validity.valid||!price(a)||n<=0||!Number.isFinite(amount(a,n));sum.textContent=btn.disabled?'—':money(amount(a,n))}
calc();qty.oninput=()=>{calc();if(active)btn.textContent='Обновить'}
btn.onclick=()=>{$('undoBrand').hidden=true;chosen[i]={id:p.indexOf(a),n:+qty.value};draw(i)}
}}
if(i===open)d.open=true})
$('next').disabled=!sel.length;
if(!list.children.length)add(list,'p','Нет позиций по выбранному фильтру.')
persist()}
function saveBook(){
let book=XLSX.utils.book_new()
function sheet(name,rows,widths){let ws=XLSX.utils.aoa_to_sheet(rows);ws['!cols']=widths.map(wch=>({wch}));ws['!autofilter']={ref:ws['!ref']};XLSX.utils.book_append_sheet(book,ws,name)}
sheet('Заявка',[titles.slice(0,5).concat(['Вариантов','Метод']),...data.map(([r,h],i)=>[...r,h.length,manual[i]||(!h.length?'Проверить вручную':rules[spec(norm(r[3]))]?'Правило для позиции':'Текст')])],[16,10,7,105,12,14,32])
sheet($('tier').value,[titles,...data.flatMap(([r,h],i)=>(h.length?sorted(i,h):[null]).map(a=>result(i,a)))],[16,10,7,65,11,18,16,24,110,15,16,50])
sheet('Пояснения',[['Параметр','Значение'],['Прайс',files[0]],['Заявка',files[1]],['Цена',$('tier').value+' в рублях'],['Сумма*','Количество × цена при совпадении единиц. Проверьте фасовку и кратность.'],['Варианты','Взаимозаменяемость не подтверждена. Не суммируйте альтернативы.'],['Остатки','В прайсе не указаны.']],[24,95])
XLSX.writeFile(book,'Подбор-'+$('tier').value+'.xlsx')}
async function offerBook(){
let items=selected().filter(([i,a])=>price(a))
let included=new Set(items.map(x=>x[0])),missing=q.filter((r,i)=>!included.has(i))
if(!q.length)return
let book=new ExcelJS.Workbook(),ws=book.addWorksheet('Предложение',{pageSetup:{paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0,printTitlesRow:'1:3'}})
ws.columns=[7,21,76,13,18,20].map(width=>({width}))
function band(i,txt){ws.mergeCells('A'+i+':F'+i);ws.getCell('A'+i).value=txt}
band(1,'Коммерческое предложение')
band(2,[$('client').value,new Date().toLocaleDateString('ru-RU'),'Цены в рублях'].filter(Boolean).join('     /     '))
band(3,'Включено позиций из заявки — '+items.length+' из '+q.length+'  •  Без предложения — '+missing.length+'  •  Наличие и сроки уточняются.')
ws.addRow(['№','Артикул','Наименование и единица продажи','Кол-во','Цена, ₽','Сумма, ₽'])
let total=0
items.forEach(([i,a,n],j)=>{let k=j+5,v=amount(a,n);total+=v
ws.addRow([j+1,String(a[2]||'—').trim(),a[3],n,price(a),{formula:'ROUND(D'+k+'*E'+k+',2)',result:v}])})
let end=5+items.length
ws.addRow(['','','Итого, ₽',null,null,items.length?{formula:'SUM(F5:F'+(end-1)+')',result:Math.round(total*100)/100}:0])
ws.eachRow((row,i)=>{
let dark=i===1||i===4||i===end
row.height=i===1?38:i<=4?25:i===end?30:Math.max(36,18*Math.ceil(row.getCell(3).value.length/59))
for(let j=1;j<=(i<4?1:6);j++){
let c=row.getCell(j)
c.fill={type:'pattern',pattern:'solid',fgColor:{argb:dark?'FF12584F':i%2?'FFEDF6F4':'FFFFFFFF'}}
c.font={name:'Calibri',size:i===1?18:11,bold:dark,color:{argb:dark?'FFFFFFFF':'FF19344B'}}
c.alignment={vertical:'middle',horizontal:j>=4?'right':'left',wrapText:true,indent:1}
if(j>=5&&i>4)c.numFmt='#,##0.00'
}})
if(missing.length){
let heading=end+2
band(heading,'Позиции без предложения — '+missing.length+'   /   В итоговую сумму не включены')
ws.addRow(['№','Раздел заявки','Наименование из заявки','Кол-во','Статус'])
ws.mergeCells('E'+(heading+1)+':F'+(heading+1))
missing.forEach(r=>{
let row=ws.addRow([r[2],r[0],String(r[3]),r[4],'Без предложения'])
ws.mergeCells('E'+row.number+':F'+row.number)
})
for(let i=heading;i<=heading+1+missing.length;i++){
let row=ws.getRow(i),title=i===heading,head=i<=heading+1
row.height=head?30:Math.max(34,18*Math.ceil(String(row.getCell(3).value).length/55))
for(let j=1;j<=(title?1:5);j++){
let cell=row.getCell(j)
cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:title?'FF90410C':head?'FFFFDFAC':i%2?'FFFFF5E5':'FFFFFFFF'}}
cell.font={name:'Calibri',size:title?13:11,bold:head,color:{argb:title?'FFFFFFFF':'FF61320E'}}
cell.alignment={vertical:'middle',horizontal:j===4?'right':'left',wrapText:true,indent:1}
}}
}
let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([await book.xlsx.writeBuffer()]));link.download='КП '+$('client').value+'.xlsx';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)}
function customer(preview){
let rows=data.map(([r,h],i)=>[r[0]+' № '+r[2],r[3],r[4],sorted(i,h).filter(a=>price(a)&&!hiddenOffers[i+'-'+p.indexOf(a)]&&result(i,a)[10]!=null).map(a=>[String(a[2]||'—').trim(),a[3],Math.round(price(a)*100),Math.round(amount(a,r[4])*100)])])
if($('onlyPicked').checked){
rows=selected().map(([i,a,n])=>[q[i][0]+' № '+q[i][2],q[i][3],n,price(a)&&!hiddenOffers[i+'-'+p.indexOf(a)]?[[String(a[2]||'—').trim(),a[3],Math.round(price(a)*100),Math.round(amount(a,n)*100)]]:[]]).filter(r=>r[3].length)
if(!rows.length)return alert('Выберите товары для КП с ценой и отметкой «Показать клиенту».')
}
let count=rows.reduce((s,r)=>s+r[3].length,0)
let payload={client:$('client').value,date:new Date().toLocaleDateString('ru-RU'),rows}
let str=JSON.stringify(payload);payload.id=Array.from(str).reduce((h,c)=>Math.imul(h,31)+c.charCodeAt(0)|0,0)
let html="\u003c!doctype html>\u003chtml lang=\"ru\">\u003cmeta charset=utf-8>\u003cmeta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\u003ctitle>Выбор оборудования\u003c/title>\n\u003cstyle>\n*{box-sizing:border-box}body{max-width:950px;margin:24px auto;padding:0 14px 90px;background:#f3f6f7;color:#153343;font:16px/1.5 system-ui}h1{font-size:clamp(24px,4vw,36px);margin:8px 0}small,p{color:#516975}header,nav,summary,.line{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}header{position:sticky;top:0;background:#133647;color:white;padding:15px 20px;border-radius:16px;z-index:2}header small{color:#b0e9de}strong{font-size:22px}button,select,input,textarea{font:inherit;border:1px solid #d5e0e3;padding:10px 14px;border-radius:10px;background:white;color:inherit}button,summary,select{cursor:pointer}button{background:#096a5a;color:white;font-weight:600;border:0}header button{background:#a7edd5;color:#133647}button:disabled{opacity:.55;cursor:default}nav{margin:18px 0}input{flex:1;min-width:0}details,dialog{background:white;border:1px solid #dbe5e8;border-radius:15px;padding:16px;margin-bottom:10px;overflow-wrap:anywhere}summary div,.line div{flex:1;min-width:170px}summary span{color:#086857;font-weight:600}.line{padding:14px 8px;border-top:1px solid #dce5e6;margin-top:12px}.yes{background:#e8f8f2}dialog{margin:auto;width:min(94%,650px)}dialog::backdrop{background:#102c40aa}textarea{width:100%;height:38vh}#note{height:80px}h2{font-size:21px}summary::-webkit-details-marker{display:none}button:hover{filter:brightness(.93)}@media(max-width:550px){header{padding:10px}button{font-size:14px}nav input{flex-basis:100%}.line div{flex-basis:100%}strong{font-size:18px}}\n\u003c/style>\n\u003csmall id=\"who\">\u003c/small>\u003ch1>Выберите оборудование\u003c/h1>\n\u003cp>Откройте позицию и выберите один вариант. Если сомневаетесь, нажмите «Нужен совет». Менеджер проверит совместимость, наличие и итоговую стоимость.\u003c/p>\n\u003cheader>\u003cdiv>\u003csmall id=\"progress\">\u003c/small>\u003cbr>\u003cstrong id=\"sum\">\u003c/strong>\u003c/div>\u003cbutton id=\"finish\">Передать выбор\u003c/button>\u003c/header>\n\u003cnav>\u003cinput id=\"find\" placeholder=\"Найти товар в заявке\">\u003cselect id=\"mode\">\u003coption>Все позиции\u003c/option>\u003coption>Осталось выбрать\u003c/option>\u003coption>Мой выбор\u003c/option>\u003coption>Нужен совет\u003c/option>\u003c/select>\u003c/nav>\n\u003cmain id=\"items\">Сохраните файл на компьютер и откройте его в Chrome или Edge.\u003c/main>\n\u003cdialog id=\"reply\">\u003ch2>Ваш выбор\u003c/h2>\u003cp>Скопируйте текст в переписку с менеджером или отправьте ему скачанный файл. Автоматической отправки нет.\u003c/p>\u003ctextarea id=\"msg\" readonly>\u003c/textarea>\u003ctextarea id=\"note\" placeholder=\"Добавьте комментарий, если нужно\">\u003c/textarea>\u003cnav>\u003cbutton id=\"copy\">Скопировать\u003c/button>\u003cbutton id=\"save\">Скачать .txt\u003c/button>\u003cbutton onclick=\"el('reply').close()\">Назад\u003c/button>\u003c/nav>\u003csmall id=\"hint\">\u003c/small>\u003c/dialog>\n\u003cscript>\nconst offer=PAYLOAD\nconst el=id=>document.getElementById(id),rub=n=>(n/100).toLocaleString('ru-RU',{minimumFractionDigits:2})+' ₽'\nfunction add(parent,type,text,fn){let e=document.createElement(type);e.textContent=text;parent.append(e);if(fn)e.onclick=fn;return e}\nlet picks={},key='order-'+offer.id\ntry{picks=JSON.parse(sessionStorage.getItem(key))||{}}catch{}\nel('who').textContent=[offer.client,offer.date].filter(Boolean).join('   /   ')\nfunction choose(i,j){if(j===null)delete picks[i];else picks[i]=j;try{sessionStorage.setItem(key,JSON.stringify(picks))}catch{}draw()}\nlet report\nfunction draw(){\nlet list=el('items'),total=0,count=0,ask=0,mode=el('mode').selectedIndex\nlist.replaceChildren();let lines=['Выбор оборудования · '+el('who').textContent]\noffer.rows.forEach(([ref,name,n,options],i)=>{\nlet j=picks[i],item=options[j],help=j===-1\nif(item){count++;total+=item[3];lines.push(ref+' · '+name+' × '+n+'\\n→ '+item[1]+' · арт. '+item[0]+' · '+rub(item[2])+' × '+n+' = '+rub(item[3]))}\nif(help){ask++;lines.push(ref+' · '+name+' × '+n+' — нужен совет')}\nif(mode===1&&(item||help)||mode===2&&!item||mode===3&&!help||!([ref,name,...options.map(a=>a.slice(0,2).join(' '))].join(' ').toLowerCase().includes(el('find').value.trim().toLowerCase())))return\nlet d=add(list,'details',''),s=add(d,'summary',''),box=add(s,'div','')\nadd(box,'small',ref+'　·　Количество '+n);add(box,'div',name)\nif(item)add(box,'small','✓ '+item[1])\nadd(s,'span',(item?rub(item[3]):help?'Нужен совет':options.length?'Сравнить ('+options.length+')':'Уточнить у менеджера')+'  ⌄')\noptions.forEach(([code,title,price,amount],k)=>{\nlet row=add(d,'div','');row.className='line'+(k===j?' yes':'')\nlet desc=add(row,'div','');add(desc,'b',title);add(desc,'div','Арт. '+code+' · '+rub(price)+' × '+n)\nadd(row,'b',rub(amount));add(row,'button',k===j?'Убрать':'Выбрать',()=>choose(i,k===j?null:k))})\nadd(d,'p',options.length?'Цены указаны за количество из заявки.':'Для этой позиции менеджер уточнит варианты и цену.')\nadd(d,'button',help?'Отменить запрос':'Нужен совет',()=>choose(i,help?null:-1))\n})\nif(!list.children.length)add(list,'p','Нет позиций по этому фильтру.')\nel('progress').textContent='Выбрано '+count+' из '+offer.rows.length+' · Нужен совет '+ask\nel('sum').textContent=rub(total)\nel('finish').disabled=!count&&!ask\nreport=lines.join('\\n\\n')+'\\n\\nПредварительно '+rub(total)+' · '+el('progress').textContent\n}\nel('find').oninput=el('mode').onchange=draw\nel('finish').onclick=()=>{el('msg').value=report;el('hint').textContent='';el('reply').showModal()}\nfunction answer(){return report+'\\n'+el('note').value}\nel('copy').onclick=async()=>{el('msg').value=answer();el('msg').select();try{await navigator.clipboard.writeText(answer());el('hint').textContent='Скопировано. Вставьте в сообщение менеджеру.'}catch{el('hint').textContent='Текст выделен. Нажмите Ctrl+C.'}}\nel('save').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\\ufeff',answer()],{type:'text/plain;charset=utf-8'}));a.download='Мой выбор.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}\ndraw()\n\u003c/script>\u003c/html>\n".replace('PAYLOAD',()=>JSON.stringify(payload).replace(/</g,'\\u003c'))
if(preview){$('sample').srcdoc=html;$('viewer').showModal();return}
if(!confirm('Передать покупателю '+count+' вариантов по ценам «'+$('tier').value+'»? В файле строк — '+rows.length+'. Проверьте совместимость и исключите лишние варианты перед отправкой.'))return
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));a.download='Выбор оборудования.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
let brands=[];
function maker(a){return a[1]}
let restoreBrand=null
function candidates(i){return data[i][1].filter(a=>price(a)&&result(i,a)[10]!=null&&!hiddenOffers[i+'-'+p.indexOf(a)]).sort((a,b)=>price(a)-price(b))}
function plan(b,fill){
let rows={},own=0,others=0,fixed=0,total=0
data.forEach(([r],i)=>{
let old=chosen[i],locked=old&&!old.auto,options=locked?[]:candidates(i)
let a=locked?p[old.id]:options.find(a=>maker(a)===b)||(fill?options[0]:null)
if(!a)return
if(locked)fixed++
if(maker(a)===b)own++;else others++
rows[i]=locked?old:{id:p.indexOf(a),n:r[4],auto:true}
let v=amount(a,rows[i].n);total=v===null?NaN:total+v})
return {rows,own,others,fixed,total}}
function describe(){
let x=plan($('maker').value,$('fill').checked)
$('estimate').textContent='Основной бренд — '+x.own+' из '+q.length+' · Остальные товары — '+x.others+' · Без выбора — '+(q.length-x.own-x.others)+' · Сохранено вручную — '+x.fixed+' · '+(isNaN(x.total)?'Без цены — вне суммы':money(x.total))}
function fillMissing(){
let next={...chosen},added=0
data.forEach(([r],i)=>{
if(next[i])return
let a=candidates(i)[0]
if(a){next[i]={id:p.indexOf(a),n:r[4],auto:true};added++}
})
if(!added)return alert('Нет незаполненных строк с доступными вариантами для автоподбора.')
restoreBrand=chosen;chosen=next;$('filter').selectedIndex=0;$('find').value='';draw()
$('undoBrand').hidden=false
}
function suggest(){
let scores=[...new Set(data.flatMap(([,hits])=>hits.map(maker)).filter(Boolean))].map(b=>[b,plan(b,false)]).filter(x=>x[1].own).sort((a,b)=>b[1].own-a[1].own||a[1].total-b[1].total)
if(!scores.length)return alert('Нет распознанных брендов с подходящими ценами.')
$('maker').replaceChildren()
for(let [b,x] of scores)add($('maker'),'option',b+' · '+x.own+' поз.').value=b
describe();$('brandDlg').showModal()}
function applyBrand(){
let b=$('maker').value,x=plan(b,$('fill').checked)
restoreBrand=chosen;chosen=x.rows;$('brandDlg').close();$('filter').selectedIndex=0;$('find').value='';draw()
$('undoBrand').hidden=false}
function undoBrand(){chosen=restoreBrand;restoreBrand=null;$('undoBrand').hidden=true;draw()}
const notice=$('status');
let pending=false,loading=false,stamp=0;
function load(){
 if(loading)return;
 loading=true;
 window.sitePrices().then(({byKey})=>{
  prepare(byKey);loading=false;
  notice.textContent=p.length.toLocaleString('ru-RU')+' товаров · цены сайта';
  if(pending)run();
 }).catch(()=>{loading=false;notice.textContent='Не удалось загрузить каталог. Нажмите «Подобрать аналоги» для повтора.'});
}
function run(){
 if(!p.length){pending=true;notice.textContent='Загружаем каталог…';load();return}
 pending=false;
 const out=[];
 for(const text of $('lines').value.split(/\r?\n/)){
  const fields=window.tdParseLine(text);
  if(!fields.length)continue;
  const [name,n]=fields;
  if(fields.length!==2||!name||name.length>350||!/^\d+$/.test(n)||+n<1||+n>1000000){
   notice.textContent='Проверьте строку '+(out.length+1)+'. Пример ввода — PA11008; 20';return;
  }
  out.push(['Заявка',out.length+1,out.length+1,name,+n]);
 }
 if(!out.length||out.length>500){notice.textContent='Введите от 1 до 500 позиций.';return}
 q=out;data=match(p,q);showControls(true);
 $('filter').selectedIndex=0;init();notice.textContent='Загружено позиций — '+q.length;
 if(q.length===1)$('item0').open=true;
 $('results').scrollIntoView({block:'start'});
}
function showControls(ready){
 $('results').hidden=false;
 for(const el of document.querySelectorAll('#results button,#results input,#results select'))el.disabled=!ready;
 $('all').disabled=!ready;
 if(!ready){
  $('list').replaceChildren();$('stats').textContent='Добавьте список, чтобы увидеть аналоги';
  $('count').textContent='В КП　0 позиций';$('total').textContent='0,00 ₽';$('undoBrand').hidden=true;
 }
}
function reset(){
 stamp++;pending=false;showControls(false);
 notice.textContent='';files[1]='Список товаров';$('source').textContent='Цены каталога technodom.pro';
}
$('lines').oninput=reset;
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 e.target.value='';reset();const id=stamp;notice.textContent='Читаем таблицу…';
 try{const text=await window.tdReadList(file);if(id!==stamp)return;files[1]=file.name;$('lines').value=text;run()}
 catch(err){notice.textContent=err.message||'Проверьте файл Excel.'}
};
showControls(false);
$('run').onclick=run;
$('example').onclick=()=>{reset();$('lines').value='PA11008 20\nНасос 25/40; 2\nТруба нержавейка 28 мм; 8';run()};
$('next').onclick=()=>{
 const items=selected();
 if(!items.length||!confirm('Добавить в заявку '+items.length+' из '+q.length+' позиций? Контакты можно указать на следующем шаге.'))return;
 try{
  const cart=JSON.parse(localStorage.getItem('td-cart')||'[]');
  for(const [,a,quantity] of items){
   const {key,sku,name,official,unit,category}=a.site;
   const old=cart.find(x=>x.key===key);
   if(old)old.quantity+=quantity;else cart.push({key,sku,name:official||name,unit,category,quantity});
  }
  localStorage.setItem('td-cart',JSON.stringify(cart));location.assign('/request/?added=1#requestCount');
 }catch{alert('Не удалось сохранить заявку. Скачайте КП в Excel.')}
};
load();
try{
 const input=sessionStorage.getItem('td-picker-input');
 sessionStorage.removeItem('td-picker-input');
 if(input){$('lines').value=input;run()}
}catch{}
