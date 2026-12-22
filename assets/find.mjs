// Search and technical facets derived from explicit catalogue names and stored parameters.
// Derived facets never invent compatibility or overwrite the article, source name, price or URL.
const indexed=new WeakMap();
const normText=v=>String(v??'').toLowerCase().replaceAll('ё','е').replace(/[\u00a0\u202f]/g,' ').replace(/[–—−]/g,'-');
export const skuKey=value=>String(value??'').toLowerCase()
 .replace(/[аеорсухкмтвн]/g,c=>({'а':'a','е':'e','о':'o','р':'p','с':'c','у':'y','х':'x','к':'k','м':'m','т':'t','в':'b','н':'h'})[c])
 .replace(/[^\p{L}\p{N}]+/gu,'');
const nameOf=p=>[p.official_name,p.guide?.title,p.name].filter(Boolean).join(' ');
const codeOf=p=>String(p.category||p.catalog_category||'').slice(0,2);
const normFractions=s=>String(s??'').replace(/(\d)(?=[¼½¾⅛⅜⅝⅞])/g,'$1 ').normalize('NFKC').replace(/[⁄∕]/g,'/').replace(/(\d)\s*\/\s*(?=\d)/g,'$1/');
const threadSize=s=>normFractions(s).replace(/(^|[^0-9/])([1-4])[\s,.]+(1\/[248]|3\/4|3\/8|5\/8|7\/8)(?![0-9/])/g,'$1$2$3');
const inchPrint=v=>threadSize(v).trim().replace(/[″“”]/g,'"').replace(/^([1-4])([13]\/[248])(?="$|$)/,'$1 $2').replace(/^([1-4])([57]\/8)(?="$|$)/,'$1 $2').replace(/\s+"/g,'"').replace(/^(\d+(?:\s\d\/\d)?|\d\/\d)$/,'$1"');
const inches=s=>[...new Set((threadSize(s).match(/(?<![\d/])(?:[1-4]?[1357]\/[248]|[1-9]\d?)\s*["″”](?!\d)|(?<![\d/])(?:[1-4]?[1357]\/[248])(?![\d/])/g)||[]).map(inchPrint))];
const hasBall=s=>/(?:^|[^а-я])(?:кран(?:ы)?\s+(?:шаров[а-я]*|шар\.?(?=\s|$)|ш\.)|шаров[а-я]*\s+кран(?:ы)?|шар\.\s*кран)(?=$|[^а-я])/i.test(normText(s));
const accessory=s=>/^(?:ручк[аи]|рукоятк[аи]|ремкомплект|прокладк[аи]|уплотнен[иея]|шток|гайка|сальник|комплект\s+для)/i.test(normText(s).trim());
export function isBallValve(p){return !accessory(p.official_name||p.name)&&[p.official_name,p.guide?.title,p.name].some(hasBall)}
export function isPipeProduct(p){
 if(!['01','02','03','16','21','22','27','29'].includes(codeOf(p)))return false;
 return [p.official_name,p.guide?.title,p.name].some(v=>{
  const n=normText(v).trim();
  if(/^(?:муфт|тройник|отвод|угол|кран|фитинг|переходник|ножниц|труборез|хомут|креплен|заглуш|соедин|комплект|коллектор|изол|гильз|держател|пружин|пресс|резак)/.test(n))return false;
  return /^(?:(?:[a-z0-9._/-]+|про\s+аква|валтек|ртп)\s+){0,4}(?:труб(?:а|ы|ка)(?:вк|мк|нк)?)(?![а-я])/.test(n);
 });
}
export function sewerSystem(p){
 if(codeOf(p)!=='03')return '';
 const n=normText(nameOf(p));
 if(/(?:малошум|бесшум|stilte|стилте|skolan|silent|silenta|sinikon\s+comfort\s+plus)/.test(n))return 'Малошумная';
 if(/(?:наружн|наруж\.|(?:^|[^а-я])нк(?=$|[^а-я])|пвх[- ]?нк)/.test(n))return 'Наружная';
 if(/(?:внутрен|внутр\.|comfort|комфорт|(?:^|[^а-я])вк(?=$|[^а-я]))/.test(n))return 'Внутренняя';
 return '';
}
function pairs(value){
 const t=normText(value);
 const out=new Set();
 const pair=/(?:^|[^а-яa-z])(вн(?:утренн[а-я]*)?|вр|в|нар(?:ужн[а-я]*)?|нр|н)[.\s/×хx-]+(вн(?:утренн[а-я]*)?|вр|в|нар(?:ужн[а-я]*)?|нр|н)(?=$|[^а-яa-z])/g;
 const kind=v=>v.startsWith('в')?'ВР':'НР';
 for(const m of t.matchAll(pair)){const a=kind(m[1]),b=kind(m[2]);out.add(a===b?a+'/'+b:'ВР/НР')}
 for(const m of t.matchAll(/(?:^|[^а-яa-z])(вв|нн|вн|нв)(?=$|[^а-яa-z])/g)){
  // Single "вн" in a supplier description often abbreviates internal thread, not a pair.
  if(m[1]==='вв')out.add('ВР/ВР');if(m[1]==='нн')out.add('НР/НР');
 }
 return [...out];
}
const compatible=(a,b)=>a===b||String(a).replaceAll(' ','')===String(b).replaceAll(' ','');
const firstSourced=(p,extract)=>{const a=extract(p.official_name||p.guide?.title||''),b=extract(p.name||'');if(a.length&&b.length&&!a.some(x=>b.some(y=>compatible(x,y))))return [];return a.length?a:b};
function pressure(s){return [...new Set([...normText(s).matchAll(/(?:^|[^a-zа-я])(?:pn|пн)\s*[-–]?\s*(\d{1,3}(?:[.,]\d+)?)(?![\d.,])/g)].map(m=>'PN '+m[1].replace(',','.')))]}
function handles(s){
 const t=normText(s),a=[];
 if(/бабочк|(?:^|[^а-я])р\/б(?:$|[^а-я])/.test(t))a.push('Бабочка');
 if(/рычаг|рычажн|(?:^|[^а-я])р\/р(?:$|[^а-я])/.test(t))a.push('Рычаг');
 if(/флажк|флажков/.test(t))a.push('Флажок');
 return a;
}
function materials(s){const t=normText(s),a=[];if(/латун|(?:^|[\s,])лат[.,\s]/.test(t))a.push('Латунь');if(/нержавеющ|нерж\.?\s+стал|aisi\s*30[46]/.test(t))a.push('Нержавеющая сталь');if(/углеродистая сталь|стальной корпус/.test(t))a.push('Сталь');return a}
const unionPattern=/(^|[^а-яa-z])(?:американ[а-я]*|амер\.?|(?:полу)?сгон[а-я]*|сг\.)(?=$|[^а-яa-z])/;
const unionQuery=/(^|[^а-яa-z])(?:(?:со|с|c)\s+)?(?:американ[а-я]*|амер\.?|(?:полу)?сгон[а-я]*|сг\.)(?=$|[^а-яa-z])/g;
const pumpCirculation=p=>/цирк(?:уляц|[. ])/i.test(nameOf(p));
function pumpModels(p){
 if(codeOf(p)!=='19'||!pumpCirculation(p))return [];
 const s=normText(p.name+' '+p.official_name+' '+p.sku),m=new Set();
 for(const x of s.matchAll(/(?<!\d)(15|20|25|32|40|50|65|80|100)\s*[-/]\s*(2|3|4|5|6|7|8|9|10|12|15|16|20|30|40|50|60|70|80|90|100|120|150|160|200)(?!\d)/g))m.add(x[1]+'/'+(+x[2]>=30&&+x[2]%10===0?+x[2]/10:+x[2]));
 return [...m];
}
function pipeDiameter(p){
 const f=p.filters||[];
 if(f[1]!=null&&f[1]!=='')return String(f[1]).replace(',','.');
 if(!isPipeProduct(p))return '';
 const text=normText([p.official_name,p.name].filter(Boolean).join(' ')).replace(/(\d),(\d)/g,'$1.$2');
 const m=text.match(/(?:^|[\sø⌀d])(\d{2,3}(?:\.\d+)?)(?=\s*(?:[xх×*]\s*\d|мм|mm))/i);
 return m?m[1]:'';
}
function copyFilters(p){
 const base=p.filters||[];
 if(Array.isArray(base))return base.slice();
 const a=[];for(const [k,v] of Object.entries(base))if(/^\d+$/.test(k))a[+k]=v;return a;
}
const normalizeFacet=(v,fn)=>Array.isArray(v)?[...new Set(v.map(fn).filter(Boolean))]:fn(v);
export function enrichAttributes(p){
 const f=copyFilters(p),n=nameOf(p),code=codeOf(p);
 if(f[3]!=null)f[3]=normalizeFacet(f[3],v=>/\/|["″]/.test(String(v))?inchPrint(v):String(v));
 if(f[0]=='латунь')f[0]='Латунь';
 if(f[2]!=null&&/^pn\s*[- ]?\d/i.test(String(f[2])))f[2]=String(f[2]).replace(/^pn\s*[- ]?/i,'PN ');
 if(isPipeProduct(p)&&!f[1]){const d=pipeDiameter(p);if(d)f[1]=+d;}
 if(isBallValve(p)){
  const existing=Array.isArray(f[3])?f[3]:f[3]?[f[3]]:[];
  const sizes=firstSourced(p,inches);
  if(!existing.length&&sizes.length)f[3]=sizes;
  const officialEnds=pairs(p.official_name||p.guide?.title||''), rawEnds=pairs(p.name||'');
  const e=firstSourced(p,pairs);
  if(officialEnds.length&&rawEnds.length&&!e.length)f[16]=null;
  if(e.length===1){if(!f[16])f[16]=e[0];else if(f[16]!==e[0])f[16]=null;}
  else if(e.length>1)f[16]=null;
  const h=firstSourced(p,handles);if(h.length===1){if(!f[17])f[17]=h[0];else if(f[17]!==h[0])f[17]=null;}else if(h.length>1)f[17]=null;
  const pn=firstSourced(p,pressure);
  if(/pn\s+уточняется/i.test(p.official_name||''))f[2]=null;
  else if(pn.length===1){if(!f[2])f[2]=pn[0];else if(String(f[2])!==pn[0])f[2]=null;}
  else if(pn.length>1)f[2]=null;
  const mat=firstSourced(p,materials);if(!f[0]&&mat.length===1)f[0]=mat[0];
  const shape=normText(n);if(!f[18]&&/углов/.test(shape)&&!/прям[а-я]+/.test(shape))f[18]='Угловой';else if(!f[18]&&/прям[а-я]+/.test(shape)&&!/углов/.test(shape))f[18]='Прямой';
  if(unionPattern.test(normText(n)))f[26]='С американкой';
 }
 if(code==='19'&&!f[15]&&pumpCirculation(p))f[15]='Циркуляционный';
 if(code==='03'){const sys=sewerSystem(p);if(sys)f[27]=sys}
 if(code==='23'&&/водонагревател/i.test(n)){
  // Volume is entered only where the product name expressly labels the capacity.
  const v=normText(n).match(/(?:об[ъь]ем[а-я]*\s*[=:]?\s*|(?<!\d))(\d{1,4})\s*(?:литр[а-я]*|л)(?=$|[^а-я])/);
  if(v)f[28]=+v[1];
 }
 return {...p,filters:f};
}
function normalize(value){
 return threadSize(normText(value))
 .replace(/\bpn[\s‑–-]*(?=\d)/g,'pn').replace(/(?:пн)\s*[- ]*(?=\d)/g,'pn')
 .replace(/(\d)\s*(?:мм|mm)(?![a-zа-я])/g,'$1 мм')
 .replace(/[ø⌀]\s*(?=\d)/g,'').replace(/(\d)\s*[xх×]\s*(?=\d)/g,'$1x').replace(/(\d),(?=\d)/g,'$1.')
 .replace(/(?:про[\s-]*аква|pro[\s-]*aqua)/g,'pro aqua').replace(/валтек|вальтек/g,'valtec')
 .replace(/(^|[^а-яa-z])(мви|ртп|каль?де|роммер|термекс|бакси|навьен|навиен|лд|гебо|остендорф|джемикс|шай[нн]х[оу]|шинхо)(?=$|[^а-яa-z])/g,(_,s,b)=>s+({мви:'mvi',ртп:'rtp',калде:'kalde',кальде:'kalde',роммер:'rommer',термекс:'thermex',бакси:'baxi',навьен:'navien',навиен:'navien',лд:'ld',гебо:'gebo',остендорф:'ostendorf',джемикс:'jemix',шайнхо:'shinhoo',шайнху:'shinhoo',шинхо:'shinhoo'})[b])
 .replace(/нержавейк[аеиу]|нержавеющ(?:ая|ей|ую)\s+стал[ьи]|нерж\.?\s+стал[ьи]/g,'нержавеющая сталь')
 .replace(/(?:полипропиленов[а-я]+|полипропилен|(?<![а-яa-z])(?:ппр|пп-р|ppr|pp-r)(?![а-яa-z]))/g,'полипропилен')
 .replace(/канализац[а-я]*/g,'канализац').replace(/наружн[а-я]*\.?/g,'наружн').replace(/внутренн[а-я]*|внутр\./g,'внутрен')
 .replace(/сер(?:ый|ая|ые|ого|ой|ую|ые)(?![а-я])/g,'серый').replace(/бел(?:ый|ая|ые|ого|ой|ую)(?![а-я])/g,'белый')
 .replace(/котлы/g,'котел').replace(/газовы[ей]/g,'газов').replace(/электрически[ей]/g,'электрич')
 .replace(/фитинги/g,'фитинг').replace(/шаров(ой|ый|ые)|шарвый|шарвой/g,'шаров')
 .replace(/(^|[^а-я])шар\.(?=$|[^а-я])/g,'$1шаров').replace(/(^|[^а-я])шар(?=\s)/g,'$1шаров')
 .replace(/холодн(ая|ой|ого)/g,'холодн').replace(/вод(а|ы|оснабжени[ея])/g,'вод')
 .replace(/(^|[^а-я])трубы(?=$|[^а-я])/g,'$1труба').replace(/(^|[^а-я])краны(?=$|[^а-я])/g,'$1кран')
 .replace(/(?:^|[\s,])цирк\.?(?=$|[\s,])/g,' циркуляционный')
 .replace(/(^| )(?:труба|тройник|отвод)(вк|мк|нк)(?= |$)/g,m=>m.replace(/(вк|мк|нк)$/,' $1'))
 .replace(/\s+/g,' ').trim();
}
const isInox=p=>codeOf(p)==='21'||(/^VALTEC$/i.test(p.brand)&&/^VTi\.(?:900\.304L?\.|(?:90[1-9]|93[1-3]|941|95[0-9]|961|971|980)\.I\.)/i.test(p.sku));
// Only plain socket fittings with a single, explicit diameter. Mixed, threaded
// and reducing connections must not inherit an equal-size alternative.
export function fittingProfile(p){
 if(codeOf(p)!=='01'||!/^шт\.?$/i.test(p.unit||''))return '';
 const n=normText(p.name).replace(/\s+/g,' ').trim();
 const plain=n.match(/^(муфта|тройник|заглушка)\s*(?:ppr\s*)?[?ø]?(\d{2,3})(?= |,|$)/);
 const bend=n.match(/^угол(?:ок|ьник)? (45|90)(?: град\.?|°)\s*[?ø]?(\d{2,3})(?= |,|$)/);
 const rtp=n.match(/^уголppr\s*(\d{2,3})[xх×](45|90)(?= |,|$)/);
 const match=plain||bend||rtp;
 if(!match)return '';
 const suffix=n.slice(match[0].length).split(/[., ]+/).filter(Boolean);
 if(!suffix.every(word=>['ppr','pro-aqua','slt','aqua','valtec','kalde','pn25бел','pn25сер','серый','белый','ртп','rtp','шт'].includes(word)))return '';
 const diameter=rtp?rtp[1]:match[2];
 if(!/^(16|20|25|32|40|50|63|75|90|110)$/.test(diameter))return '';
 const shape=plain?plain[1]:'угол '+(bend?bend[1]:rtp[2])+'°';
 return shape+' · ППР · '+diameter+' мм';
}
// Compare only the parameters shown to the buyer. Inputs have enriched filters.
export function alternativeProfile(p){
 const code=codeOf(p),f=p.filters||[],n=String(p.name||'').toLowerCase(),full=nameOf(p).toLowerCase();
 if(/уцен|брак|кончились|снят с производства/.test(full))return '';
 if(code==='01'){
  if(p.unit!=='м')return fittingProfile(p);
  const m=n.match(/^труба\s+.*?(\d{2,3})\s*[хx×]\s*(\d+(?:[.,]\d+)?)\s*мм/);
  if(!m||f[0]!=='Полипропилен'||+m[1]!==+f[1]||!/^PN \d+$/.test(f[2]))return '';
  const pn=n.match(/pn[ -]*(\d+)/);
  if(!pn||f[2]!=='PN '+pn[1])return '';
  const layer=f[7]||'';
  if(!layer&&(!/^труба pn[- ]/.test(n)||/арм|стекл|алюм|fb|ppr-al/.test(full)))return '';
  return ['труба ППР',m[1]+'×'+m[2].replace('.',',')+' мм',f[2],layer].filter(Boolean).join(' · ');
 }
 if(!/^шт\.?$/i.test(p.unit||''))return '';
 if(code==='04'&&/^радиатор /.test(n)&&!/нижн|vdr|вертикал/.test(full)&&!f[12]?.startsWith('Ниж')){
  const m=n.match(/(\d{3})\/(\d{2,3})\s+(\d+)\s*сек/);
  const material=/бимет|bimet/.test(n)?'Биметалл':/алюм|alum/.test(n)?'Алюминий':'';
  if(!m||!material||+m[3]!==+f[11]||(f[0]&&f[0]!==material))return '';
  return ['радиатор',material,m[1]+'/'+m[2],m[3]+' секц.',f[12]].filter(Boolean).join(' · ');
 }
 if(code!=='05'&&code!=='06')return '';
 const sizes=inches(full);
 if(sizes.length!==1||f[3]&&[].concat(f[3]).join()!==sizes[0])return '';
 if(code==='05'){
  if(!isBallValve(p)||!f[16]||!f[17]||f[26]||f[18]&&f[18]!=='Прямой')return '';
  if(/газ|датчик|полив|шланг|фильтр|угл|сгон|со сг|америк|гш|штуц|дренаж|слив|фланц|радиат|термо|тр[её]х|обратн|пресс|свар|полусг|накид|редуц|переход/.test(full))return '';
  const pn=full.match(/(?:pn|ру)\s*[- ]?(\d+)/);
  if(pn&&f[2]&&'PN '+pn[1]!==f[2])return '';
  return ['шаровой кран',sizes[0],f[16],f[17],f[0],f[2]||(pn&&'PN '+pn[1])].filter(Boolean).join(' · ');
 }
 if(/перех|разъ|разь|сгон|удл|уплот|коллект|америк|датчик|[хx×]\s*\d|,уп,/.test(full))return '';
 const m=n.match(/^(?:vt\.\d+\s+)?(муфта|тройник|ниппель)\s+(вн\.р\.|нар\.р\.|нн|латвр\/вр\/вр|латвр\/вр|латнр)\s*\d/);
 if(!m)return '';
 const end=/^(вн|латвр)/.test(m[2])?'ВР':'НР';
 return [m[1],sizes[0],Array(m[1]==='тройник'?3:2).fill(end).join('/')].join(' · ');
}

export function alternativeAdvice(p){
 return ({
  '04':'Сверьте теплоотдачу, рабочее давление, подключение и габариты.',
  '05':'Сверьте назначение, материал, давление, проход и монтажную длину.',
  '06':'Сверьте стандарт резьбы, материал, покрытие и рабочее давление.'
 })[codeOf(p)]||(p.unit==='м'?'Сверьте назначение, армирование, температуру и длину отрезка.':'Сверьте серию, цвет, рабочее давление и допустимую температуру.');
}
function index(p){
 let entry=indexed.get(p);if(entry)return entry;
 const name=normalize([p.name,p.official_name,p.guide?.title].filter(Boolean).join(' '));
 const f=enrichAttributes(p).filters;
 const pipe=isPipeProduct(p),radiator=/(^|[^а-я])радиатор(?![а-я])/.test(name);
 const valve=/(^|[^а-я])кран(?![а-я])/.test(name)&&!accessory(p.official_name||p.name);
 const pump=/(^|[^а-я])насос(?![а-я])/.test(name);
 const ball=isBallValve(p),ends=f[16]||'';
 const sys=sewerSystem(p);
 const meta=normalize([p.brand,f[0],f[1],f[2],f[3],f[7],f[9],f[10],f[12],f[17],f[18],f[22],f[25],f[26],f[27],
   codeOf(p)==='01'?'полипропилен':'',codeOf(p)==='03'?'канализация':'',codeOf(p)==='16'?'теплый пол':'',
   sys==='Внутренняя'?'внутрен':sys==='Наружная'?'наружн':sys==='Малошумная'?'малошумная':'',
   f[11]?f[11]+' секц':''].join(' '));
 const text=name+' '+meta+(isInox(p)?' нержавеющая сталь':'')+(valve&&unionPattern.test(name)?' американка':'')+(ball?' кран шаров':'');
 const size=pipe?(f[1]!=null?String(f[1]):pipeDiameter(p)):'';
 const panel=radiator&&name.match(/\b\d{2}\/(\d{3})\/(\d{3,4})\b/);
 entry={name,pipe,radiator,valve,pump,ball,ends,text,code:skuKey(p.sku),f,size,panel,pumpModels:pumpModels(p),sys};
 indexed.set(p,entry);return entry;
}
// Household queries are suggestions, never automatic substitutions in orders.
function intent(term){
 const q=term.trim().toLowerCase().replaceAll('ё','е').replace(/\s+/g,' ');
 if(/^насос(?:ы)? (?:для|на) дач[уи]$/.test(q))return 'pump';
 if(/^фильтр(?:ы)? под (?:мойку|раковину)$/.test(q))return 'water';
 if(/^(?:замена батареи|поменять батарею|радиаторы? для квартиры|батарея для квартиры)$/.test(q))return 'heat';
 if(/^сифон(?:ы)? (?:для |под )?(?:раковины|раковину|умывальника)$/.test(q))return 'sink';
 if(/^(?:кран|вентиль) (?:для |на )?стиральн(?:ой машины|ую машину)$/.test(q))return 'washer';
 if(/^(?:течет|капает) кран$/.test(q))return 'leak';
 if(/^кран шаровй$/.test(q))return 'typo';
 if(/^тройник\s+20\s*[хx×]\s*20\s*[хx×]\s*20(?:\s*мм)?$/.test(q))return 'tee';
 return '';
}
const help={
 pump:['Откуда нужно подавать воду? Для выбора насоса уточните глубину, уровень воды и расстояние до дома.',[['Из скважины','/catalog/?q=насос+для+скважины'],['Поверхностные насосы','/catalog/?q=насос+поверхностный']]],
 water:['Варианты для питьевой воды. Проверьте габариты под мойкой, давление и возможность подключения к сливу.',[['Водоочистка','/catalog/water-treatment/']]],
 heat:['Для замены радиатора уточните тип подключения, межосевое расстояние и рабочее давление в доме.',[['Радиаторы и комплектующие','/catalog/04/']]],
 washer:['Проверьте резьбу и место подключения. Для подключения через тройник и отдельный вывод нужны разные краны.',[['Подводка','/catalog/flexible-connectors/']]],
 sink:['Сверьте диаметр выпуска раковины и входа в канализацию. Нужен ли отвод для стиральной машины?', [['Все сифоны','/catalog/?q=сифон']]],
 leak:['Где появилась течь? Для подбора замены уточните тип крана и размер соединений. При активной протечке перекройте воду, если это безопасно.',[['Шаровые краны','/catalog/?q=кран+шаровой'],['Помощь с подбором','/contacts/']]],
 typo:['Показаны результаты по запросу «кран шаровой».',[]],
 tee:['Равнопроходные тройники 20 мм. Проверьте материал трубы и способ монтажа — пресс и аксиальные соединения требуют разного инструмента.',[['Другие тройники 20 мм','/catalog/?q=тройник+20']]]
};
export const shoppingHelp=term=>help[intent(term)];
const household={
 pump:/скважинный насос|насос (?:поверхностный|скважинный|колодезный)|насосная станция/,
 water:/система обратного осмоса|система очистки питьевой воды/,
 heat:/^радиатор (?:алюминиевый|биметалл|стальной|панельный)/,
 washer:/(?:вентиль|кран).*(?:ст\.?\s*маш|стир\.?\s*маш|стиральн)/,
 sink:/сифон.*(?:умывальник|раковин)/,
 tee:/тройник (?:аксиальный )?(?:равносторонний|равнопроходной)(?: [а-яa-z-]+)? 20(?: мм|,|$)/
};

export function search(rows,term,{classify=()=>[],guided=false}={}){
 const raw=String(term||'').trim().toLowerCase();
 if(!raw)return rows.slice();
 const compact=/\d/.test(raw)&&/^[\p{L}\p{N}\s._\/\-]+$/u.test(raw)?skuKey(raw):'';
 if(compact){
  const literal=rows.filter(p=>String(p.sku).toLowerCase()===raw);
  if(literal.length)return literal;
  const exact=rows.filter(p=>skuKey(p.sku)===compact);
  if(exact.length)return exact;
 }
 const task=intent(raw);
 if(task==='typo')return search(rows,'кран шаровой',{classify,guided});
 if(household[task])return rows.filter(p=>[p.official_name,p.name].some(n=>n&&household[task].test(n.toLowerCase().replaceAll('ё','е').replace(/\s+/g,' '))));
 // Resolve pair aliases before stemming "внутренняя" so ВН/ВН cannot become a mixed joint.
 let ends='';
 const valveIntent=/(?:^|\s)кран(?:ы)?(?:\s|$)/i.test(raw);
 let input=raw;
 if(valveIntent){
  input=input.replace(/(?:^|[\s,])(вн(?:утренн[а-я]*)?|вр|в|нар(?:ужн[а-я]*)?|нр|н)[.\s/×хx–—-]+(вн(?:утренн[а-я]*)?|вр|в|нар(?:ужн[а-я]*)?|нр|н)(?=$|[\s,])/giu,(_,a,b)=>{
   const k=x=>x.startsWith('в')?'ВР':'НР',x=k(a),y=k(b);ends=x===y?x+'/'+y:'ВР/НР';return ' ';
  }).replace(/(?:^|\s)(вв|нн|вн|нв)(?=$|\s)/gi,(_,pair)=>{ends=pair==='вв'?'ВР/ВР':pair==='нн'?'НР/НР':'ВР/НР';return ' '});
 }
 let query=normalize(input)
 .replace(/(^| )насосы(?= |$)/g,'$1насос')
 .replace(/(^| )(циркуляционн|скважинн|дренажн|поверхностн|погружн)ые(?= |$)/g,'$1$2ый')
 .replace(/(^| )насосные станции(?= |$)/g,'$1насосная станция')
 .replace(/(^| )муфты(?= |$)/g,'$1муфта').replace(/(^| )тройники(?= |$)/g,'$1тройник')
 .replace(/(^|\s)(?:батарея|батареи|батарею|радиаторы)(?:\s+отопления)?(?=$|\s)/g,'$1радиатор')
 .replace(/(^|\s)бойлеры?(?=$|\s)/g,'$1водонагревател')
 .replace(/скважин(?:ы|у|ный|ные|ного)?(?=$|\s)/g,'скважин')
 .replace(/(?:^|\s)водонагреватель(?=$|\s)/g,' водонагревател').trim();
 const inoxBrand=query.match(/^(?:(valtec|mvi) нержавеющая сталь|нержавеющая сталь (valtec|mvi))$/);
 if(inoxBrand){const brand=(inoxBrand[1]||inoxBrand[2]).toUpperCase();return rows.filter(p=>p.brand===brand&&isInox(p))}
 if(/^(?:коллектор(?:ы|ная группа)? для теплого пола|коллектор теплого пола)$/.test(query)){
  return rows.filter(p=>codeOf(p)==='07'&&/коллектор(?:ная группа|ный блок)|коллектор .*(?:расх|в сборе)/i.test(p.name));
 }
 const isPipe=/(^| )труба( |$)/.test(query),isValve=/(^| )кран( |$)/.test(query),isPump=/(^| )насос( |$)/.test(query),isRadiator=/(^| )радиатор( |$)/.test(query),isHeater=/(^| )водонагревател(?:ь|и)?( |$)/.test(query);
 const wantBall=isValve&&/\bшаров\b|(?:^|\s)шаров(?=\s|$)/.test(query);
 let sections='',pumpModel='',heaterVolume='',floorSize='';
 if(isValve){query=threadSize(query).replace(/(\d\/\d)["″]/g,'$1').replace(unionQuery,'$1американка').replace(/\s+/g,' ').trim();}
 if(isPump){
  // Models 25/6 and 25-60 describe the common circulation-pump designation, not an arbitrary flow.
  query=query.replace(/(?:^|\s)(15|20|25|32|40|50|65|80|100)\s*[-/ ]\s*(2|3|4|5|6|7|8|9|10|12|15|16|20|30|40|50|60|70|80|90|100|120|150|160|200)(?=\s|$)/,(_,a,b)=>{pumpModel=a+'/'+(+b>=30&&+b%10===0?+b/10:+b);return ' '}).trim();
 }
 if(isHeater){query=query.replace(/(?:^|\s)(\d{1,4})\s*(литр[а-я]*|л)(?=$|\s)/,(_,volume)=>{heaterVolume=volume;return ' '}).trim();}
 if(isRadiator)query=query.replace(/(\d{3,4})x(?=\d{3,4})/g,'$1 ').replace(/(?:^| )(\d+)\s*секц(?:ии|ий|ия)?\.?(?= |$)/g,(_,n)=>{sections=n;return ' '});
 const floor=query.match(/^теплый пол(?:\s+(\d{2,3}))?$/);
 if(floor)floorSize=floor[1]||'';
 const diameter=isPipe?query.match(/(?:^| )(\d{2,3})(?= |$|x)/)?.[1]:'';
 const panelSize=isRadiator&&query.match(/(?:^| )(\d{3}) (?:мм )?(\d{3,4})(?= |$)/);
 const knownBrands=['pro aqua','slt aqua','valtec','mvi','rtp','kalde','rommer','thermex','baxi','navien','ld','gebo','ostendorf','jemix','reon','wester','enolgas','dendor','royal thermo','сантехмастер','indigo','aqualink','aqualine','shinhoo','aquahit','tenrad','alcadrain'];
 const padded=' '+query+' ',brandTerms=knownBrands.filter(b=>padded.includes(' '+b+' ')),onlyBrand=brandTerms.length===1?brandTerms[0]:'';
 const words=query.split(/\s+/).filter(t=>t&&t!=='для'&&!(t==='мм'&&(diameter||isRadiator)));
 const fraction=words.find(w=>/^\d{1,2}\/\d$/.test(w)),inch=fraction&&new RegExp('(^|[^0-9/])'+fraction+'(?![0-9/])');
 const tests=words.map(t=>{
  if(/^\d+\/\d+$/.test(t)){const re=new RegExp('(^|[^0-9/])'+t+'(?![0-9/])');return s=>re.test(s)}
  if(/^\d+$/.test(t)){const re=new RegExp((isRadiator?'(^|[^0-9])':'(^|[^0-9/])')+t+(isRadiator?'(?![0-9])':'(?![0-9/])'));return s=>re.test(s)}
  if(/^pn\d+$/.test(t)){const re=new RegExp(t+'(?![0-9])');return s=>re.test(s)}
  return s=>s.includes(t);
 });
 const prefix=[],primary=[],other=[],secondary=[];
 for(const p of rows){
  const e=index(p);
  if(compact.length>=3&&!raw.includes(' ')&&e.code.startsWith(compact)){prefix.push(p);continue}
  if(onlyBrand&&normalize(String(p.brand||''))!==onlyBrand)continue;
  if((isValve&&!e.valve)||(wantBall&&!e.ball)||(isPump&&!e.pump)||(isPipe&&!e.pipe)||(isRadiator&&!e.radiator))continue;
  if(isHeater&&!e.name.includes('водонагревател'))continue;
  if(ends&&e.ends!==ends)continue;
  if(pumpModel&&!e.pumpModels.includes(pumpModel))continue;
  if(heaterVolume&&!(String(e.f[28])===heaterVolume||new RegExp('(^|[^0-9/])'+heaterVolume+'(?![0-9/])').test(e.name)))continue;
  if(sections&&String(e.f[11])!==sections)continue;
  if(diameter&&String(e.size)!==diameter)continue;
  if(panelSize&&(panelSize[1]!==String(e.f[9]||e.panel?.[1])||panelSize[2]!==String(e.f[10]||e.panel?.[2])))continue;
  if(inch&&!inch.test(e.text))continue;
  if(floor){
   if(codeOf(p)!=='16'&&!/теплый пол/.test(e.name))continue;
   if(floorSize&&!(e.pipe&&e.size===floorSize)&&!new RegExp('(^|[^0-9/])'+floorSize+'(?![0-9/])').test(e.name))continue;
   primary.push(p);continue;
  }
  if(guided&&words.length&&!e.name.includes(words[0]))continue;
  if(tests.every(test=>test(e.text))){
   if((diameter&&!e.f[1])||/кончились|снят с производства/.test(e.name))other.push(p);
   else primary.push(p);continue;
  }
  if(isPipe||isPump||isValve||isRadiator||isHeater)continue;
  if(!e.wide)e.wide=e.text+' '+normalize([p.sku,codeOf(p)==='23'?'':p.category,...classify(p),p.description].join(' '));
  if(tests.every(test=>test(e.wide)))secondary.push(p);
 }
 if(prefix.length)return prefix;
 const result=primary.concat(other,secondary);
 const simple=query.match(/^(муфта|тройник|заглушка) полипропилен (\d{2,3})(?: мм)?$/);
 if(simple){
  const target=simple[1]+' · ППР · '+simple[2]+' мм';
  result.sort((a,b)=>Number(fittingProfile(b)===target)-Number(fittingProfile(a)===target));
 }
 return result;
}
