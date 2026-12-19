// The same search rules run in the full catalogue and in header suggestions.
const indexed=new WeakMap();
// Supplier names spell mixed inch sizes both as 1 1/2" and as 11/2".
const threadSize=s=>s.replace(/(^|[^0-9/])([1-4])\s+(1\/[24]|3\/4)(?![0-9/])/g,'$1$2$3');
export const skuKey=value=>String(value??'').toLowerCase()
 .replace(/[аеорсухкмтвн]/g,c=>({'а':'a','е':'e','о':'o','р':'p','с':'c','у':'y','х':'x','к':'k','м':'m','т':'t','в':'b','н':'h'})[c])
 .replace(/[^\p{L}\p{N}]+/gu,'');

function normalize(value){
 return value.toLowerCase().replace(/(\d)(?=[¼½¾⅛⅜⅝⅞])/g,'$1 ').normalize('NFKC')
  .replace(/[⁄∕]/g,'/').replace(/(\d)\s*\/\s*(?=\d)/g,'$1/')
  .replace(/\bpn[\s‑–-]*(?=\d)/g,'pn').replace(/(\d)\s*(?:мм|mm)(?![a-zа-я])/g,'$1 мм')
  .replace(/[ø⌀]\s*(?=\d)/g,'').replace(/(\d)\s*[xх×]\s*(?=\d)/g,'$1x').replace(/(\d),(?=\d)/g,'$1.')
  .replace(/(?:про[\s-]*аква|pro[\s-]*aqua)/g,'pro aqua').replace(/валтек|вальтек/g,'valtec')
  .replace(/(^|[^а-яa-z])(мви|ртп|каль?де|роммер|термекс|бакси|навьен|навиен|лд|гебо|остендорф|джемикс)(?=$|[^а-яa-z])/g,(_,s,b)=>s+({мви:'mvi',ртп:'rtp',калде:'kalde',кальде:'kalde',роммер:'rommer',термекс:'thermex',бакси:'baxi',навьен:'navien',навиен:'navien',лд:'ld',гебо:'gebo',остендорф:'ostendorf',джемикс:'jemix'})[b])
  .replace(/нержавейк[аеиу]|нержавеющ(?:ая|ей|ую)\s+стал[ьи]|нерж\.?\s+стал[ьи]/g,'нержавеющая сталь')
  .replaceAll('ё','е').replace(/котлы/g,'котел').replace(/газовы[ей]/g,'газов').replace(/электрически[ей]/g,'электрич')
  .replace(/фитинги/g,'фитинг').replace(/шаров(ой|ый|ые)/g,'шаров').replace(/(^|[^а-я])шар\.(?=$|[^а-я])/g,'$1шаров').replace(/(^|[^а-я])шар(?=\s)/g,'$1шаров').replace(/холодн(ая|ой|ого)/g,'холодн')
  .replace(/вод(а|ы|оснабжени[ея])/g,'вод').replace(/(^|[^а-я])трубы(?=$|[^а-я])/g,'$1труба')
  .replace(/(^|[^а-я])краны(?=$|[^а-я])/g,'$1кран').replace(/\s+/g,' ').trim();
}

// A union-type ball valve is also commonly called an "американка".
const unionPattern=/(^|[^а-яa-z])(?:американ[а-я]*|амер\.?|(?:полу)?сгон[а-я]*|сг\.)(?=$|[^а-яa-z])/;
const unionQuery=/(^|[^а-яa-z])(?:(?:со|с|c)\s+)?(?:американ[а-я]*|амер\.?|(?:полу)?сгон[а-я]*|сг\.)(?=$|[^а-яa-z])/g;
// Header hints have a lightweight index that may still store the source category.
const isInox=p=>p.category?.startsWith('21.')||(/^VALTEC$/i.test(p.brand)&&/^VTi\.(?:900\.304L?\.|(?:90[1-9]|93[1-3]|941|95[0-9]|961|971|980)\.I\.)/i.test(p.sku));
function index(p){
 let entry=indexed.get(p);
 if(entry)return entry;
 const plain=normalize([p.name,p.guide?.title||p.official_name].join(' '))
  .replace(/^(труба|тройник|отвод)(вк|мк|нк)(?= |$)/,'$1 $2')
  .replace(/(^| )пп(?=\d)/g,'$1пп ').replace(/(^| )цирк\.?(?= |$)/g,'$1циркуляционный');
 const name=plain.includes('кран')?threadSize(plain):plain;
 const f=p.filters||[];
 const pipe=/^(?:труба|трубка)(?![а-я])/.test(name);
 const radiator=/(^|[^а-я])радиатор(?![а-я])/.test(name);
 const valve=/(^|[^а-я])кран(?![а-я])/.test(name);
 const pump=/(^|[^а-я])насос(?![а-я])/.test(name);
 // An unmarked joint never qualifies as a particular pair of thread ends.
 const ends=f[16]||(/(?:вн|вр)[./ -]+(?:вн|вр)(?![а-я])/.test(name)?'ВР/ВР':
  /(?:нар|нр)[./ -]+(?:нар|нр)(?![а-я])/.test(name)?'НР/НР':
  /(?:вн|вр)[./ -]+(?:нар|нр)(?![а-я])|(?:нар|нр)[./ -]+(?:вн|вр)(?![а-я])/.test(name)?'ВР/НР':'');
 const meta=normalize([p.brand,f[0],f[1],f[2],f[3],f[7],f[9],f[10],f[12],f[22],f[25],
  p.category?.startsWith('01.')?'полипропилен':'',p.category?.startsWith('03.')?'канализация':'',f[11]?f[11]+' секц':''].join(' '));
 const text=name+' '+meta+(isInox(p)?' нержавеющая сталь':'')+(valve&&unionPattern.test(name)?' американка':'');
 const size=pipe&&(f[1]||name.match(/(?:^|[\s?d])(\d{2,3}(?:\.\d+)?)(?=\s*(?:[x*(]\s*\d|мм|,))/)?.[1]);
 const panel=radiator&&name.match(/\b\d{2}\/(\d{3})\/(\d{3,4})\b/);
 entry={name,pipe,radiator,valve,pump,ends,text,code:skuKey(p.sku),f,size,panel};
 indexed.set(p,entry);
 return entry;
}

export function search(rows,term,{classify=()=>[],guided=false}={}){
 const raw=term.trim().toLowerCase();
 if(!raw)return rows.slice();
 const compact=/\d/.test(raw)&&/^[\p{L}\p{N}\s._\/\-]+$/u.test(raw)?skuKey(raw):'';
 // Keep distinct variants when the article is shared between different sizes.
 if(compact){
  const literal=rows.filter(p=>p.sku.toLowerCase()===raw);
  if(literal.length)return literal;
  const exact=rows.filter(p=>index(p).code===compact);
  if(exact.length)return exact;
 }
 let query=normalize(raw)
  .replace(/канализац(?:ионная|ионные|ии|ия)(?=$| )/g,'канализац')
  .replace(/(^|\s)(?:батарея|батареи|батарею|радиаторы)(?:\s+отопления)?(?=$|\s)/g,'$1радиатор')
  .replace(/(^|\s)бойлеры?(?=$|\s)/g,'$1водонагревател')
  .replace(/(^|\s)(?:ппр|пп-р|ppr|pp-r)(?=$|\s)/g,'$1полипропилен')
  .replace(/скважин(?:ы|у|ный|ные|ного)?(?=$|\s)/g,'скважин')
  .replace(/^внутренняя канализация$/,'внутрен').replace(/^наружная канализация$/,'наружн');
 const inoxBrand=query.match(/^(?:(valtec|mvi) нержавеющая сталь|нержавеющая сталь (valtec|mvi))$/);
 if(inoxBrand){
  const brand=(inoxBrand[1]||inoxBrand[2]).toUpperCase();
  return rows.filter(p=>p.brand===brand&&isInox(p));
 }
 const isPipe=/(^| )труба( |$)/.test(query);
 const isValve=/(^| )кран( |$)/.test(query);
 const isPump=/(^| )насос( |$)/.test(query);
 const isRadiator=/(^| )радиатор( |$)/.test(query);
 const isHeater=/(^| )водонагревател(?:ь|и)?( |$)/.test(query);
 let ends='',sections='';
 if(isValve){
  query=threadSize(query).replace(/(\d\/\d)["″]/g,'$1').replace(unionQuery,'$1американка').replace(/\s+/g,' ').trim();
  query=query.replace(/(?:^| )(вр[ /-]+вр|нр[ /-]+нр|вр[ /-]+нр|нр[ /-]+вр|вв|нн|вн|нв)(?= |$)/g,(_,pair)=>{
   const key=pair.replace(/[р /-]/g,'');
   ends=key==='вв'?'ВР/ВР':key==='нн'?'НР/НР':'ВР/НР';return ' ';
  });
 }
 if(isRadiator){
  query=query.replace(/(\d{3,4})x(?=\d{3,4})/g,'$1 ').replace(/(?:^| )(\d+)\s*секц(?:ии|ий|ия)?\.?(?= |$)/g,(_,n)=>{sections=n;return ' '});
 }
 const diameter=isPipe?query.match(/(?:^| )(\d{2,3})(?= |$|x)/)?.[1]:'';
 const panelSize=isRadiator&&query.match(/(?:^| )(\d{3}) (?:мм )?(\d{3,4})(?= |$)/);
 // A brand mentioned explicitly is an exact filter, not a substring (LD is not KALDE).
 const knownBrands=['pro aqua','slt aqua','valtec','mvi','rtp','kalde','rommer','thermex','baxi','navien','ld','gebo','ostendorf','jemix','reon','wester','enolgas','dendor','royal thermo','сантехмастер','indigo','aqualink','aqualine','shinhoo','aquahit','tenrad','alcadrain'];
 const padded=' '+query+' ';
 const brandTerms=knownBrands.filter(b=>padded.includes(' '+b+' '));
 const onlyBrand=brandTerms.length===1?brandTerms[0]:'';
 const words=query.split(/\s+/).filter(t=>t&&t!=='для'&&!(t==='мм'&&(diameter||isRadiator)));
 const fraction=isValve&&words.find(w=>/^\d{1,2}\/\d$/.test(w));
 const inch=fraction&&new RegExp('(^|[^0-9/])'+fraction+'(?![0-9/])');
 const tests=words.map(t=>{
  if(/^\d+\/\d+$/.test(t)){
   const re=new RegExp('(^|[^0-9/])'+t+'(?![0-9/])');
   return s=>re.test(s);
  }
  if(/^\d+$/.test(t)){
   const re=new RegExp((isRadiator?'(^|[^0-9])':'(^|[^0-9/])')+t+(isRadiator?'(?![0-9])':'(?![0-9/])'));
   return s=>re.test(s);
  }
  if(/^pn\d+$/.test(t)){const re=new RegExp(t+'(?![0-9])');return s=>re.test(s)}
  return s=>s.includes(t);
 });
 const prefix=[],primary=[],other=[],secondary=[];
 for(const p of rows){
  const e=index(p);
  if(compact.length>=3&&!raw.includes(' ')&&e.code.startsWith(compact)){prefix.push(p);continue}
  if(onlyBrand&&normalize(String(p.brand||''))!==onlyBrand)continue;
  if((isValve&&!e.valve)||(isPump&&!e.pump)||(isPipe&&!e.pipe)||(isRadiator&&!e.radiator))continue;
  if(isHeater&&!e.name.includes('водонагревател'))continue;
  if(ends&&e.ends!==ends)continue;
  if(sections&&String(e.f[11])!==sections)continue;
  if(diameter&&String(e.size)!==diameter)continue;
  if(panelSize&&(panelSize[1]!==String(e.f[9]||e.panel?.[1])||panelSize[2]!==String(e.f[10]||e.panel?.[2])))continue;
  if(inch&&!inch.test(e.name))continue;
  if(guided&&words.length&&!e.name.includes(words[0]))continue;
  if(tests.every(test=>test(e.text))){
   if((diameter&&!e.f[1])||/кончились|снят с производства/.test(e.name))other.push(p);
   else primary.push(p);
   continue;
  }
  if(isPipe||isPump||isValve||isRadiator||isHeater)continue;
  if(!e.wide)e.wide=e.text+' '+normalize([p.sku,p.category?.startsWith('23.')?'':p.category,...classify(p),p.description].join(' '));
  if(tests.every(test=>test(e.wide)))secondary.push(p);
 }
 if(prefix.length)return prefix;
 return primary.concat(other,secondary);
}
