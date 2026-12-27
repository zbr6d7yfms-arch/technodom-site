(()=>{
// Brands withdrawn from the public assortment. Keep exclusion even after a price import.
const retiredBrand=/(?:^|[^\p{L}])(?:meer[\s-]*plast|мир[\s-]*пласт|кросс|kross|cross)(?=$|[^\p{L}])/iu;
const retiredSku=new Set(["52410-07R.-2","52410-01R","52410-02R","52410-03R","52410-04R","52410-05R","52410-06R","52410-07R","52410-07R.-1","120562.-1","120563","120564","120565"]);
const publicProduct=p=>!retiredSku.has(String(p.sku||''))&&![p.brand,p.name,p.official_name].some(v=>retiredBrand.test(String(v||'')));
const detailPage=!!document.querySelector('[data-product]');
const params=new URLSearchParams(location.search);
const requestedSku=document.querySelector('[data-product]')?.dataset.sku||params.get('sku')||'';
const root=document.querySelector('[data-catalog]');
const group=root?.dataset.group||'all';
const exactCategory=root?.dataset.category||'';
// Public, dated offer snapshot. Only selling prices and available public stock from the main warehouse.
const sewerCategory='03. Канализационные трубы и фитинги';
let sewerOffer;
async function applySewerOffer(products){
 if(typeof document.createElement!=='function'||!products.some(p=>(p.catalog_category||p.category)===sewerCategory))return products;
 const snapshot=await (sewerOffer??=fetch('/assets/sewer-prices-stock.json',{cache:'no-cache'})
  .then(r=>r.ok?r.json():null).catch(()=>null));
 if(!snapshot?.items)return products;
 return products.map(p=>{
  if((p.catalog_category||p.category)!==sewerCategory||!Object.hasOwn(snapshot.items,p.sku))return p;
  const entry=snapshot.items[p.sku]?.find(e=>e[0]===p.name&&e[1]===p.unit);
  if(!entry)return p;
  const [,,cents,availability,stock]=entry;
  return {...p,...(Number.isSafeInteger(cents)&&cents>0?{price:cents/100}:{}),
   ...(Number.isFinite(stock)&&stock>=0&&availability===(stock>0?'available':'out')?
    {offerAvailability:availability,offerStock:stock,offerDate:snapshot.date}:{})};
 });
}
// Verified selling prices and numeric quantities from the main warehouse only.
let verifiedOffers;
async function applyVerifiedOffers(products){
 if(typeof document.createElement!=='function'||!products.length)return products;
 const data=await (verifiedOffers??=fetch('/assets/catalog-offers-20261221.json',{cache:'no-cache'})
  .then(r=>r.ok?r.json():null).catch(()=>null));
 if(!data?.items)return products;
 return products.map(p=>{
  const cat=(p.catalog_category||p.category||'').slice(0,2);
  const entries=Object.hasOwn(data.items,p.sku)&&Array.isArray(data.items[p.sku])
   ?data.items[p.sku].filter(e=>e[0]===p.name&&e[1]===cat&&e[2]===p.unit):[];
  // A duplicated commercial record may never silently supply the first price or stock.
  if(entries.length>1&&entries.some(e=>e[3]!==entries[0][3]||e[4]!==entries[0][4]))
   return {...p,price:null,offerAvailability:null,offerStock:null,offerDate:null,mainWarehouseSnapshot:true,priceWarning:'Цена и остаток уточняются: конфликт данных поставщика.'};
  const [,,,cents,stock]=entries[0]||[];
  return {...p,...(Number.isSafeInteger(cents)&&cents>0?{price:cents/100}:{}),
   ...(Number.isFinite(stock)&&stock>=0?
    {offerAvailability:stock>0?'available':'out',offerStock:stock,offerDate:data.date,mainWarehouseSnapshot:data.stockSnapshot===true}:
    data.stockSnapshot===true?{offerAvailability:null,offerStock:null,offerDate:null,mainWarehouseSnapshot:true}:{})};
 });
}
// Dated public stock labels for the allowlisted partner-catalogue pilot.
let partnerStock;
async function applyPartnerStock(products){
 if(typeof document.createElement!=='function'||!products.length)return products;
 const data=await (partnerStock??=fetch('/assets/catalog-partner-stock.json',{cache:'no-cache'})
  .then(r=>r.ok?r.json():null).catch(()=>null));
 if(!data?.entries)return products;
 const now=Date.now();
 return products.map(p=>{
  const cat=p.catalog_category||p.category;
  if(p.mainWarehouseSnapshot===true)return p;
  if(!Object.hasOwn(data.entries,p.sku))return p;
  const entry=data.entries[p.sku]?.find(e=>e.name===p.name&&e.category===cat&&e.unit===p.unit);
  if(!entry)return p;
  const seen=Date.parse(entry.checked_at);
  const recent=Number.isFinite(seen)&&seen<=now+300000&&now-seen<7200000;
  if(!recent||entry.label!=='many')return {...p,offerAvailability:null,offerStock:null,offerDate:null,partnerStockAt:null};
  return {...p,offerAvailability:'many',offerStock:null,offerDate:null,partnerStockAt:entry.checked_at};
 });
}
// Dates in warehouse exports are calendar dates in Moscow, not live quantities.
// Keep today's and yesterday's snapshots; older or invalid dates are unconfirmed.
function expireStockSnapshot(products){
 const today=new Date(Date.now()+3*60*60*1000).toISOString().slice(0,10);
 const cutoff=new Date(Date.parse(today+'T00:00:00Z')-86400000).toISOString().slice(0,10);
 return products.map(p=>{
  if(!['available','out'].includes(p.offerAvailability))return p;
  const date=p.offerDate;
  if(typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&date>=cutoff&&date<=today&&Number.isFinite(Date.parse(date))&&new Date(Date.parse(date)).toISOString().slice(0,10)===date)return p;
  return {...p,offerAvailability:null,offerStock:null,offerDate:null};
 });
}
// Limit display corrections to audited products. Source names remain cart and route keys.
const reviewedThreads={
 "GEBO":new Set(["01.260.28.07"]),
 "AQUALINK":new Set(["02372", "04513", "04514", "3960", "02545", "03953", "02546", "04492", "04493", "01152"]),
 "LD":new Set(["LD 47.112.1.32.M02", "LD.67.505.32", "LD 47.112.1.40.M02", "LD 47.121.1.32.M02", "LD.67.507.40х32", "LD 47.141.1.32.M02", "LD.67.504.32", "LD.67.514.32", "LD 47.122.1.32.M02", "LD 47.142.1.32.M02", "LD.67.504.40", "LD 47.122.1.40.M02", "LD 47.111.1.32.M02"]),
 "VALTEC":new Set(["VTc.596.EMNX.0705", "VT.087.N.0745", "VT.214.N.07", "VT.214.N.08", "VT.161.N.07", "VT.161.N.08", "VT.227.N.07", "VT.215.N.07", "VT.215.N.08", "VT.0606.0.07", "VT.087.N.0845"]),
 "MVI":new Set(["BV.912.08", "SE.560.07", "BV.911.07", "BV.911.08", "BV.830.07", "SE.755.07", "SE.755.08", "BL.210.07", "BL.220.07", "BL.210.08", "BL.220.08", "BV.920.07", "BV.920.08"]),
 "AquaHit":new Set(["CV.720.07", "CV.720.08"]),
 "PRO AQUA":new Set(["CVL-f32-f32x", "CVL-f40-f40x", "CVH-f40-f40x"])
};
function displayThreads(value){
 if(Array.isArray(value))return value.map(displayThreads);
 if(typeof value!=='string')return value;
 return value.replace(/(?<![\d/])(11\/2|11\/4|21\/2)(?=["″])/g,m=>m[0]+' '+m.slice(1));
}
function reviewVariants(p){
 if(p.brand==='VALTEC'&&['VT.1550.UCZ.220','VTm.281.PN.001615','VTc.594.EMNX.0705'].includes(p.sku))
  p={...p,priceWarning:'У этого артикула несколько цен. Уточните предложение у менеджера.'};
 if(!Object.hasOwn(reviewedThreads,p.brand)||!reviewedThreads[p.brand].has(p.sku))return p;
 const specs={...p.technical_specs};
 for(const k of ['connection_sizes','thread_sizes_from_name','dimensions_from_name'])
  if(specs[k])specs[k]=displayThreads(specs[k]);
 return {...p,official_name:displayThreads(p.official_name||p.name),description:displayThreads(p.description),technical_specs:specs};
}
// Keep source identifiers and routes intact while preventing unverified prices from becoming a quote.
function guardCommercialData(products){
 return products.map(p=>{
  const disputed=p.brand==='VALTEC'&&['VT.1550.UCZ.220','VTm.281.PN.001615','VTc.594.EMNX.0705'].includes(p.sku);
  const wrongBaxi=p.brand==='BAXI'&&p.sku==='7813724'&&/\b1\.31F\b/i.test(p.name);
  if(wrongBaxi)return {...p,price:null,offerAvailability:null,offerStock:null,offerDate:null,
   manufacturer_url:'https://service.baxi.ru/info/index?ProductSearch%5Bseries%5D=ECO+LIFE',
   priceWarning:'Артикул производителя ECO Life 1.31F — 7814108. Код 7813724 относится к ECO Life 31F. Уточните модель и цену у менеджера.'};
  if(disputed)return {...p,price:null,priceWarning:'У этого артикула несколько цен. Уточните предложение у менеджера.'};
  return p;
 });
}
const resolvePublicOffers=products=>applySewerOffer(products).then(applyVerifiedOffers).then(applyPartnerStock).then(expireStockSnapshot).then(guardCommercialData);
window.tdResolveOffers=resolvePublicOffers;
window.tdBucket=sku=>Array.from(sku).reduce((n,c)=>(31*n+c.codePointAt(0))%128,0);
function originalData(){
const officialPromise=fetch('/mvi-stainless-official.json',{cache:'force-cache'}).then(r=>r.ok?r.json():({})).catch(()=>({}));
const photoPromise=Promise.all(['/manufacturer-photos.json','/manufacturer-photos-batch-2.json','/manufacturer-photos-batch-3.json','/manufacturer-photos-batch-4.json','/manufacturer-photos-batch-5.json','/manufacturer-photos-batch-6.json','/manufacturer-photos-batch-7.json','/manufacturer-photos-batch-8.json','/manufacturer-photos-batch-9.json','/manufacturer-photos-batch-10.json', '/manufacturer-photos-batch-11.json', '/manufacturer-photos-batch-12.json', '/manufacturer-photos-batch-13.json', '/manufacturer-photos-batch-14.json', '/manufacturer-photos-batch-15.json', '/manufacturer-photos-batch-16.json', '/manufacturer-photos-batch-17.json','/manufacturer-photos-batch-18.json','/manufacturer-photos-batch-19.json','/manufacturer-photos-batch-20.json','/manufacturer-photos-batch-21.json','/manufacturer-photos-batch-22.json','/manufacturer-photos-batch-23.json','/manufacturer-photos-batch-24.json','/manufacturer-photos-batch-25.json','/manufacturer-photos-batch-26.json','/manufacturer-photos-batch-27.json','/manufacturer-photos-batch-28.json','/manufacturer-photos-batch-29.json','/manufacturer-photos-batch-30.json','/manufacturer-photos-batch-31.json','/manufacturer-photos-batch-32.json','/manufacturer-photos-batch-33.json','/manufacturer-photos-batch-34.json','/manufacturer-photos-batch-35.json','/manufacturer-photos-batch-36.json','/manufacturer-photos-batch-37.json','/manufacturer-photos-batch-38.json','/manufacturer-photos-batch-39.json','/manufacturer-photos-batch-40.json','/manufacturer-photos-batch-41.json','/manufacturer-photos-batch-42.json','/manufacturer-photos-batch-43.json','/manufacturer-photos-batch-44.json','/manufacturer-photos-batch-45.json','/manufacturer-photos-batch-46.json','/manufacturer-photos-batch-47.json','/manufacturer-photos-batch-48.json','/manufacturer-photos-batch-49.json','/manufacturer-photos-batch-50.json','/manufacturer-photos-batch-51.json','/manufacturer-photos-batch-52.json','/manufacturer-photos-batch-53.json','/manufacturer-photos-batch-54.json','/manufacturer-photos-batch-55.json','/manufacturer-photos-batch-56.json','/manufacturer-photos-batch-57.json','/manufacturer-photos-batch-58.json','/manufacturer-photos-batch-59.json','/manufacturer-photos-batch-60.json','/manufacturer-photos-batch-61.json','/manufacturer-photos-batch-62.json','/manufacturer-photos-batch-63.json','/manufacturer-photos-batch-64.json','/manufacturer-photos-batch-65.json','/manufacturer-photos-batch-66.json'].map(url=>fetch(url,{cache:'force-cache'}).then(r=>r.ok?r.json():({})).catch(()=>({}))));
// The price file carries the official title; restore the original identity for existing links, photos and cart keys.
const basePromise=fetch('/TECHNODOM_catalog_2.json?v=20261220-names-2',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('catalog');return r.json()}).then(base=>({...base,products:(base.products||[]).map(p=>p.source_name?{...p,name:p.source_name,official_name:p.official_name||p.name}:p)}));
const fetchPatches=names=>Promise.all([...names].sort().map(name=>fetch('/'+name,{cache:'force-cache'}).then(r=>r.ok?r.json():({products:[]})).catch(()=>({products:[]}))));
const groupFor=value=>{
const c=String(value||'').trim();
if(c.startsWith('03.')||c.startsWith('03 '))return'waste';
if(['01','02','21','22','24','27','29'].some(x=>c.startsWith(x+'.')))return'pipes';
if(c.startsWith('07.'))return'collectors';
if(c.startsWith('12.'))return'water';
if(c.startsWith('19.'))return'pumps';
if(['11','17'].some(x=>c.startsWith(x+'.')))return'tools';
if(c.startsWith('18.')||c.startsWith('20.')||['05','06','08','09','10','25'].some(x=>c.startsWith(x+'.')))return'valves';
if(['04','13','16','23','26'].some(x=>c.startsWith(x+'.')))return'heating';
if(c.startsWith('30.'))return'sanitary';
if(c.startsWith('36.'))return'other';
if(c.startsWith('14.')||c.startsWith('15.'))return'tools';
return'other';
};
const isCatalogCover=src=>{
if(!src||typeof src!=='string')return false;
try{
const u=new URL(src,'https://technodom.pro/');
if(!['www.proaqua.pro','proaqua.pro'].includes(u.hostname))return false;
const name=decodeURIComponent(u.pathname.split('/').pop()).toLowerCase();
return u.pathname.includes('/350_320_2/')||['pp_r.jpg','prokan.jpg','stilte-plus.jpg','системы-канализации_!.jpg','латунная-группа.jpg','втп.jpg'].includes(name);
}catch{return false;}
};
const mergeProducts=(base,patches,official,photos)=>{
const byKey=new Map(),bySku=new Map(),patchSkuCounts=new Map(),imageBySku=new Map(),skuCounts=new Map();
(base.products||[]).forEach(p=>{const k=String(p.sku||'');skuCounts.set(k,(skuCounts.get(k)||0)+1)});
patches.flatMap(x=>x.products||[]).forEach(p=>{const sku=String(p.sku||'');byKey.set((p.sku||'')+'::'+(p.name||''),p);bySku.set(sku,p);patchSkuCounts.set(sku,(patchSkuCounts.get(sku)||0)+1);if(p.image)imageBySku.set(sku,p.image)});
return (base.products||[]).filter(p=>p.published!==false&&publicProduct(p)).map(p=>{
const sku=String(p.sku||'');const exactPatch=byKey.get((p.sku||'')+'::'+(p.name||''));const uniqueSkuPatch=skuCounts.get(sku)===1&&patchSkuCounts.get(sku)===1?bySku.get(sku):null;const patch=exactPatch||uniqueSkuPatch||{};
const product={...p,catalog_category:p.category};
if(patch.name&&patch.name!==p.name) product.legacy_name=patch.name;
for(const key of ['brand','description','image','manufacturer_url','technical_documentation_url','technical_source','technical_specs']){
if(patch[key]!==undefined&&patch[key]!==null&&patch[key]!=='')product[key]=patch[key];
}
if(sku&&skuCounts.get(sku)===1&&p.brand==='MVI'&&Object.hasOwn(official,sku.toUpperCase())){
const item=official[sku.toUpperCase()];
product.official_name=item.official_name;
product.image=item.image;
product.manufacturer_url=item.manufacturer_url;
}
if(sku==='61072'&&skuCounts.get(sku)===1){
product.brand='AQUAFLAX CLASSIC';
product.official_name='Уплотнительная паста для льна AQUAFLAX CLASSIC 80 г';
product.description='Графитовая паста для герметизации резьбовых соединений при монтаже трубопроводов холодной и горячей воды. Применяется вместе с сантехническим льном.';
product.technical_specs={package_mass_g:80,type:'графитовая уплотнительная паста'};
product.manufacturer_url='https://re-st.ru/catalog/water-and-gas/aquaflax-classic-tuba-80g/';
product.technical_documentation_url='';
product.technical_source='Официальная карточка СантехМастер Групп: AQUAFLAX CLASSIC, туба 80 г.';
}
if(isCatalogCover(product.image))product.image='';
if(!product.image&&skuCounts.get(sku)===1&&!isCatalogCover(imageBySku.get(sku)))product.image=imageBySku.get(sku)||'';
if(sku&&!product.image){
const originalBrand=p.brand;
const code=sku.trim().toUpperCase();
for(const brand of ['FIT','LUBRIUM','AQUAFLAX CLASSIC','СантехМастер','AQUAFLAX NANO','ХЕМКОР','AQUALINE','AQUALINK','PRO AQUA','VALTEC','MVI','ROMMER','РТП','SLT AQUA','LD','KALDE','GEBO','JEMIX','BAXI','INDIGO','ALCADRAIN','Shinhoo','АНИ','THERMEX','DENDOR','АКВАБРАЙТ','ENOLGAS','REON','ДЖИЛЕКС','WESTER','ДЕКАСТ','TENRAD','ROYAL THERMO','ПЕНОФОЛ','ГИДРОТЕК','ТИЛИТ','RIDVAL','МЕТЕР','ROCKWOOL','ЭКОРОЛЛ','CIMM','WAVIN','ZONT','ARDERIA','HAIER','EDISSON','AquaHit','САНСФЕРА','WATERGATE','ARROWHEAD','VANDJORD','РУБЕЖ','WESTER','HORNHOF','BALLU','GARANTERM','ГИДРОТЕК','АКВАБРАЙТ','VONTRON','ARDERIA','UNIOM','PlastiFix','SPRINT','БЭЗ']){
if(originalBrand&&originalBrand!=='Бренд не указан'&&originalBrand!==brand)continue;
const identityKey=code+'\u001f'+product.name;
const photoKey=brand==='DENDOR'?identityKey:code;
const options=photos.map(table=>table?.[brand]).filter(pack=>pack?.skus);
const exact=options.find(pack=>Object.hasOwn(pack.skus,identityKey));
const item=exact?.photos?.[exact.skus[identityKey]]??options.filter(pack=>Object.hasOwn(pack.skus,photoKey)).map(pack=>pack.photos?.[pack.skus[photoKey]]).find(entry=>Array.isArray(entry)&&!isCatalogCover(entry[0]));
if(!item)continue;
const [image,source,scope]=item;
const isKaldeAsset=brand==='KALDE'&&typeof image==='string'&&/^\/assets\/catalog-kalde\/kalde-\d+\.(jpg|png)$/.test(image)&&typeof source==='string'&&/^https:\/\/dn\.ru\/storage\/certificates\/kalde\/kalde-katalog-truby\.pdf#page=\d+$/.test(source);
const isRommerAsset=brand==='ROMMER'&&typeof image==='string'&&/^\/assets\/catalog-rommer\/(compact|ventil)\.png$/.test(image)&&typeof source==='string'&&/^https:\/\/www\.rommer\.ru\/upload\/iblock\/42b\/x18hstw27p5czrnah9nfv02danpiaxu1\/Rommer-stalnye-panelnye\.pdf#page=(5|10)$/.test(source);
const isSvkGray=brand==='PRO AQUA'&&!!exact&&/^PA[A-Z0-9]+G$/.test(code)&&/сер[ыа]/i.test(product.name)&&/^https:\/\/svk-plast\.ru\/catalog\/position-[%0-9A-Za-z]+$/.test(source);
const isRoyalCatalog=brand==='ROYAL THERMO'&&product.brand===brand&&!!exact&&/^https:\/\/www\.c-o-k\.ru\/library\/catalogs\/royal-thermo\/(?:30895\/111776|35462\/129011)\.pdf\?download=#page=(?:10|12|13|20|26)$/.test(source);
const isLdCatalog=brand==='LD'&&product.brand===brand&&!!exact&&/^https:\/\/www\.c-o-k\.ru\/library\/catalogs\/ld\/(?:34431\/123800\.pdf\?download=#page=(?:9|11|13)|34436\/123805\.pdf\?download=#page=(?:10|11)|34434\/123803\.pdf\?download=#page=4|37791\/138734\.pdf\?download=#page=13|38740\/143550\.pdf\?download=#page=18)$/.test(source);
const isRommerType30=brand==='ROMMER'&&product.brand===brand&&!!exact&&((scope==='series'&&/^RRS-2010-305\d{3}$/.test(code)&&/30\/500\/\d+.*боковое подключение Compact/i.test(product.name)&&source==="https://www.rommer.ru/catalog/stalnye_panelnye_radiatory_otopleniya/rommer_stalnye_panelnye_radiatory_s_bokovym_podklyucheniem_compact/stalnye_panelnye_radiatory_compact_30_tip/rommer_stalnye_panelnye_radiatory_compact_30_tip_vysota_500/rommer-30500900-radiator-stalnoy-panelnyy-bokovoe-podklyuchenie-compact/")||(scope==='exact'&&code==='RRS-2020-305100'&&source==="https://www.rommer.ru/catalog/stalnye_panelnye_radiatory_otopleniya/rommer_stalnye_panelnye_radiatory_s_nizhnim_podklyucheniem_ventil/rommer_stalnye_panelnye_radiatory_ventil_30_tip/rommer_stalnye_panelnye_radiatory_ventil_tip_30_vysota_500/rommer-305001000-radiator-stalnoy-panelnyy-nizhnee-pravoe-podklyuchenie-ventil/"));
const isPenLit=brand==='ПЕНОФОЛ'&&product.brand===brand&&!!exact&&/^https:\/\/(?:titan706\.ru\/doc\/katalog-penofol\.pdf#page=7|zavodlit\.ru\/upload\/iblock\/27b\/abof0onsa3bute5encvxrvp21nk21b5f\.pdf#page=(?:12|15))$/.test(source);
const isHydroDealer=brand==='ГИДРОТЕК'&&product.brand===brand&&!!exact&&/^https:\/\/electrical\.ru\/product\/[a-z0-9-]+$/.test(source);
const isTilitCatalog=brand==='ТИЛИТ'&&(!product.brand||product.brand==='Бренд не указан')&&!!exact&&/^240\d{6}$/.test(code)&&/тилит/i.test(product.name)&&/^14\./.test(product.category)&&/^https:\/\/modernheating\.ru\/upload\/iblock\/d36\/LIT_catalog2021\.pdf#page=(?:22|23|24|31|33|34)$/.test(source);
const isRidvalCatalog=brand==='RIDVAL'&&(!product.brand||product.brand==='Бренд не указан')&&!!exact&&/^\d{10}$/.test(code)&&/ridval/i.test(product.name)&&/^https:\/\/(?:spb\.teplokomplect\.ru\/catalogue\/show\/(?:zatvor-diskovyy|klapan-obratnyy|filtr-setchatyy)-[a-z0-9-]*ridval-[a-z0-9-]+\/|pfrk-drk\.ru\/(?:shop\/detali-truboprovodov\/(?:zadvizhka-klinovaya-ridval-rvg-10-s-obrezinennym-k|klapan-obratnyy-ridval-rvc-25-flantsevyy)\/|zadvizhki\/zadvizhka-klinovaya-ridval-rvg-12-pod-elektroprivo\/))$/.test(source);
const isMeterCatalog=brand==='МЕТЕР'&&(!product.brand||product.brand==='Бренд не указан')&&!!exact&&/^МЕТЕР\s+/i.test(product.name)&&/^(12|20)\./.test(product.category)&&/^https:\/\/meter\.ru\/product\/(?:svu-15-110-mm-(?:s|bez)-kmch|meter-sv-20-s-kmch|meter-vk-(?:25h|32[gh]|40[gh]|50[gh])|meter-tb-1|meter-dm-02)$/.test(source);
const isInsulationCatalog=(!product.brand||product.brand==='Бренд не указан')&&!!exact&&/^14\./.test(product.category)&&((brand==='ROCKWOOL'&&/^Цилиндр ROCKWOOL 80 Кф D\d+ T30, м$/i.test(product.name)&&source==='https://rvul.ru/upload/iblock/c7c/v3hcvzlm3hqohfbjwiyfqsz4bjluwiv5/rockwool_tech_insulation_07.2023.pdf#page=8')||(brand==='ЭКОРОЛЛ'&&/^Цилиндр Экоролл 100 фольга размеры\s+\d+\*30/i.test(product.name)&&source==='https://ecoroll.ru/catalog_of_cylinders_f'));
const isCimmCatalog=brand==='CIMM'&&(!product.brand||product.brand==='Бренд не указан')&&!!exact&&/^CM\.(?:ERE|AFE|AFESB)\s/.test(product.name)&&/^13\./.test(product.category)&&((scope==='series'&&/^https:\/\/valtec\.ru\/catalog\/recommended\/baki_membrannye\/bak_membrannyj_dlya_(?:otopleniya|vodosnabjeniya|vodosnabjeniya_gorizontalnyj)\.html$/.test(source))||(scope==='exact'&&code==='821000'&&source==='https://www.teplograd.ru/catalog/serie/rasshiritelnye_baki/cimm_ere_ce_1000'));
const isSewer45=!!exact&&/^03\./.test(product.category)&&((brand==='PRO AQUA'&&/^https:\/\/(?:image\.stoking\.ru\/uploads\/image\/stoking-library\/pro-aqua\/205587\/006087\.pdf#page=[3-6]|dn\.ru\/storage\/certificates\/pro-aqua\/fitingi\/catalog-pro-aqua\.pdf#page=(?:120|124|128|134)|www\.proaqua\.pro\/catalog\/fitingi\/fitingi-dlya-vnutrenney-kanalizatsii\/(?:troynik-87-5|troynik-perekhodnoy-87-5|krestovina-odnoploskostnaya-perekhodnaya-87-5|otvod-87-5)-pro-aqua-comfort\/)$/.test(source))||(brand==='РТП'&&product.brand===brand&&/^https:\/\/rtp\.ru\/upload\/iblock\/7cf\/259ui6kqr2i43iafduvxuxv0u1blwhbv\.pdf#page=(?:7|8|9|10)$/.test(source))||(brand==='ХЕМКОР'&&/Хемкор/i.test(product.name)&&/^https:\/\/dn\.ru\/storage\/certificates\/hemkor\/trubi\/katalog-truby-hemkor-kanalizacija\.pdf#page=(?:14|16)$/.test(source))||(brand==='WAVIN'&&/W X-Stream|W S-Xtream/.test(product.name)&&(source==='https://www.c-o-k.ru/library/catalogs/egoplast/32978/117951.pdf#page=66'||source==='https://www.pex-a.ru/g-v/wavin/fitting-x-stream/?p=1')));
const isPpr46=!!exact&&/^01\./.test(product.category)&&((brand==='KALDE'&&/^https:\/\/(?:dn\.ru\/storage\/certificates\/kalde\/kalde-katalog-truby\.pdf#page=(?:35|36|43|44|45|48|54|55|56)|www\.caldera\.ge\/uploads\/catalog\/kalde_ppr\.pdf#page=44)$/.test(source))||(brand==='РТП'&&product.brand===brand&&/^https:\/\/dn\.ru\/storage\/certificates\/rosturplast\/nasosy\/catalog_rtp_all_2023\.pdf#page=(?:13|14|15|23)$/.test(source))||(brand==='VALTEC'&&product.brand===brand&&/^https:\/\/valtec\.ru\/catalog\/sistemy_polipropilenovyh_truboprovodov\/instrument_dlya_montazha_trub_iz_polipropilena\/(?:svarochnyj_remontnyj_komplekt_dlya_polipropilenovyh_trub|komplekt_svarochnogo_oborudovaniya_mini)\.html$/.test(source)));
const isHeat47=!!exact&&/^23\./.test(product.category)&&((brand==='ZONT'&&/^ML\d{4,8}$/.test(code)&&/^https:\/\/(?:zont\.online\/(?:product\/[a-z\d%-]+\/|dlya-chastnogo-klienta\/dopolnitelnoe-oborudovanie\/)|zontonline\.ru\/termostaty-i-kontrollery-zont\/[a-z\d-]+)$/.test(source))||(brand==='THERMEX'&&/^15122[1-4]$/.test(code)&&/^https:\/\/thermex\.ru\/catalog\/seriya-nixen\/thermex-nixen-(?:150|200|250|300)-f-combi\/$/.test(source)));
const isHeat48=!!exact&&/^23\./.test(product.category)&&((brand==='ARDERIA'&&/^220(?:13(?:54|56|57|58|59|60|75|76|77|78)|22(?:08|09|11|12|13|14))$/.test(code)&&/^https:\/\/www\.c-o-k\.ru\/library\/catalogs\/arderia\/37533\/137033\.pdf#page=(?:9|13|17)$/.test(source))||(brand==='HAIER'&&/^GA0U0[WXYZ]U00RU$/.test(code)&&source==='https://haierproff.ru/heaters/catalog/electric_boilers/voltron/'+code+'/')||(brand==='THERMEX'&&code==='151124'&&source==='https://thermex.ru/catalog/seriya-if-pro-wi-fi-/thermex-if-50-v-pro-wi-fi/')||(brand==='EDISSON'&&/^(?:121003|121004)$/.test(code)&&/^https:\/\/shop\.thermex\.ru\/catalog\/kruglye-nakopitelnye-vodonagrevateli\/edisson-er-(?:80|100)-v$/.test(source)));
const isFitting49=!!exact&&((brand==='AquaHit'&&product.brand===brand&&((/^08\./.test(product.category)&&/^FW\.110\.0[4-9]$/.test(code)&&source==='https://proconsim.ru/file.php?item=922100720&typ=7-%D0%BA1929#page=3')||(/^09\./.test(product.category)&&/^CV\.720\.0[4-9]$/.test(code)&&source==='https://proconsim.ru/storage/product/7-%D0%BA1774/922100680.pdf#page=3')||(/^0[67]\.|^10\./.test(product.category)&&/^(?:BF\.301\.0[45]|MU\.301\.06|TR\.350\.01)$/.test(code)&&/^https:\/\/fermo\.ru\/product\/(?:81397122|868100797|868065082|868109796)-[a-z0-9-]+$/.test(source))||(/^05\./.test(product.category)&&code==='BV.320.06'&&source==='https://sankt-peterburg.proconsim.ru/product/922100362/')))||(brand==='САНСФЕРА'&&/^22\./.test(product.category)&&/Стандарт\+/i.test(product.name)&&/^161(?:0[1-9]|1[1-4])$/.test(code)&&/^https:\/\/manaro\.ru\/product\/mufta-zazhimnaya-standart-(?:nr|vr)-[a-z0-9-]+\/$/.test(source)));
const isGebo50=!!exact&&brand==='GEBO'&&product.brand===brand&&/^22\./.test(product.category)&&/Тройник GEBO/i.test(product.name)&&/^(?:31534|Я0{10}63(?:22|23|24|25|26))$/.test(code)&&source==='https://www.baheko.dk/images/docs/index/GEBO_QUICK.pdf#page=2';
const isLit51=!!exact&&((/^14\./.test(product.category)&&['ТИЛИТ','ПЕНОФОЛ'].includes(brand)&&/^(?:240\d{6}|11000012)$/.test(code)&&/^https:\/\/zavodlit\.ru\/upload\/iblock\/27b\/abof0onsa3bute5encvxrvp21nk21b5f\.pdf#page=(?:18|20|22|23|26|32|33|42|44|48)$/.test(source))||(brand==='ENOLGAS'&&/^09\./.test(product.category)&&/^H\.161\.(?:0[4-9]|1[01])$/.test(code)&&/EUROSTOP/.test(product.name)&&source==='https://valtec.ru/document/technical/H.161-0717.pdf#page=1')||(brand==='WATERGATE'&&product.brand===brand&&/^05\./.test(product.category)&&/^H\.012\.0[4-9]$/.test(code)&&source==='https://valtec.ru/document/technical/H.012-1020.pdf#page=1'));
const isIns52=!!exact&&product.brand===brand&&((brand==='ПЕНОФОЛ'&&/^14\./.test(product.category)&&/^00-000002(?:65|67|69|70|71|72|82|83|84|85)$/.test(code)&&/Black/i.test(product.name)&&/^https:\/\/(?:www\.izoteh\.pro\/(?:rulon-penofol-black-tip-[ac]-[a-z0-9-]+|vspenennyy-polietilen\/zavod-lit\/rulon-penofol-black-tip-c)|izomir-zavod\.ru\/product\/list-penofol-black-tip-a-evroblok-(?:20|30|40)-mm-0-6x1-m\/)$/.test(source))||(brand==='VALTEC'&&/^14\./.test(product.category)&&((/^VT\.SP\.02[BR]\.1809$/.test(code)&&/^https:\/\/valtec\.ru\/catalog\/sistemy_(?:polipropilenovyh_truboprovodov|metallopolimernyh_i_polimernyh_truboprovodov)\/teploizolyaciya_dlya_trub\/teploizolyaciya_valtec_super_protekt_(?:krasnaya|sinyaya)_v_otrezkah\.html$/.test(source))||(/^VT\.LAR\.4850\.[BR]$/.test(code)&&source==='https://valtec.ru/catalog/tehnicheskaya_teploizolyaciya/teploizolyaciya/lenta_armirovannaya_samokleyashayasya.html')))||(brand==='GEBO'&&/^22\./.test(product.category)&&/^01\.260\.28\.0[789]$/.test(code)&&source==='https://www.gebo.group/en/p/Cast-iron-sealing-clamp-short-version-for-steel-pipe-Type-DSK-with-EPDM-Sealing/01.260.28.01'));
const isWater53=!!exact&&((brand==='ARROWHEAD'&&/^05\./.test(product.category)&&/Arrowhead/i.test(product.name)&&/^F[AF]75M(?:08|10|14|16|18|20|22)-RUS$/.test(code)&&/^https:\/\/arrow-head\.ru\/catalogs\/krany\/seriya-(?:fa|ff)\/[a-z0-9-]+\/$/.test(source))||(brand==='ДЖИЛЕКС'&&/^19\./.test(product.category)&&/Оголовок скважинный/.test(product.name)&&/^(?:600[2-5]|601[569]|6100)$/.test(code)&&/^https:\/\/boiler-gas\.ru\/content\/Docs\/catalog-jeelex-2021-3\.pdf#page=[56]$/.test(source))||(brand==='VALTEC'&&/^12\./.test(product.category)&&/^VHM-T-15\/(?:0,6|1,5)-(?:С-)?[ОП]$/.test(code)&&/^https:\/\/valtec\.ru\/catalog\/pribory_ucheta\/teploschetchiki\/teploschetchik_kvartirnyj_s_tahometricheskim_rashodomerom_(?:dlya_ustanovki_na_obratnyj_truboprovod_vhm_t|i_vyhodom_rs_485)\.html$/.test(source))||(brand==='RIDVAL'&&/^18\./.test(product.category)&&/^ЭМ(?:0050|0065|0100|0150|0200|0300)0403$/.test(code)&&/RVD M(?:05|07|10|15|20|30)\.24 380В/.test(product.name)&&source==='https://ridval.ru/katalog/elektroprivodyi/elektroprivod-rvd-m.html'));
const isPumps54=!!exact&&/^19\./.test(product.category)&&((brand==='ДЖИЛЕКС'&&/^(?:850[023]|300[01]|370[01]|4017|4022|4721|475[12]|4001|7014|7151|981[34]|900[28]|911[0145])$/.test(code)&&/^https:\/\/www\.c-o-k\.ru\/library\/catalogs\/dzhileks\/33034\/118050\.pdf#page=(?:23|39|40|45|46|47|51|116|117|129|135|151|152)$/.test(source))||(brand==='JEMIX'&&((/^(?:ВН-[34]-[0-9-]+|CP-158|TBC3-5 WAYS)$/.test(code)&&/^https:\/\/jemix\.ru\/images\/A5Jemix\.pdf#page=(?:5|7|10|11)$/.test(source))||(/^(?:FESTOCK-750|CUT-1100|CUT-1500|SUPERCUT-1800|SUPERCUT-2200)$/.test(code)&&/^https:\/\/jemix\.ru\/ru\/produktsiya\/fekalnye-nasosy\/fekal-nyj-nasos-jemix-serii-(?:festock-dlya-tyazhelykh-uslovij|cut-s-rezhushchim-nozhom|supercut-s-rezhushchim-nozhom-tipa-grinder)$/.test(source))))||(brand==='Shinhoo'&&product.brand===brand&&/^(?:7121200[13456]|71223001)$/.test(code)&&/^https:\/\/shinhoopump\.ru\/upload\/iblock\/2ba\/aviao1aszusy6ajpwrg1f08oc7kw08ed\/[A-Za-z0-9%]+\.pdf#page=19$/.test(source)));
const isEq55=!!exact&&((/^19\./.test(product.category)&&((brand==='Shinhoo'&&((/^5532100[1-3]$/.test(code)&&/^https:\/\/fwater\.ru\/upload\/iblock\/995\/cfgydppnrimshvrtjswd5nls8j3wxqoi\/SHINHOO\._TSIRKULYATSIONNYE_NASOSY_C_MOKRYM_ROTOROM\.pdf#page=7$/.test(source))||(code==='71242011'&&product.brand===brand&&source==='https://shinhoopump.ru/product/standart_nasosy/basic-pro/basic-pro-50-12sf-3-380v/')))||(brand==='VANDJORD'&&code==='76511001'&&/CITILIFT TRIO/.test(product.name)&&source==='https://gf-shop.ru/kanalizacionnaya-ustanovka-vandjord-citilift-trio')||(brand==='ДЖИЛЕКС'&&/^(?:1518|1519|1520)$/.test(code)&&/Малыш/.test(product.name)&&/^https:\/\/rtreid\.ru\/catalog\/\d+-nasos-vibratsionnyy-malysh-napor-60-metrov-kabel-(?:10|15|25)-metrov-nizhniy-zabor\/$/.test(source))))||(/^04\./.test(product.category)&&brand==='ROYAL THERMO'&&product.brand===brand&&((/^RTVSVDR500(?:04|06|08|10|12)$/.test(code)&&/Vittoria Super.*VDR/.test(product.name)&&/^https:\/\/b2b\.rusklimat\.com\/catalog\/product\/radiator-royal-thermo-vittoria-super-500-vdr-(?:4|6|8|10|12)-sekts\/$/.test(source))||(/^RTBNSS500(?:06|08|12)$/.test(code)&&/Silver Satin/.test(product.name)&&/^https:\/\/krasnoyarsk\.usk-rus\.ru\/products\/radiator-bimetallicheskij-royal-thermo-biliner-500-newsilver-satin-[a-z0-9-]+$/.test(source)))));
const isEq56=!!exact&&((/^03\./.test(product.category)&&brand==='РУБЕЖ'&&product.brand==='Бренд не указан'&&/^ПМ\/(?:25|32|40|50|65|80|160)$/.test(code)&&/Муфта противопожарная ПМ.*\(Рубеж\)/i.test(product.name)&&source==='https://mk-27.ru/protivopozharnoe-oborudovanie/mufta-protivopozharnaya/mufta-protivopozharnaya-rubezh-pm-'+code.split('/')[1]+'/')||(/^04\./.test(product.category)&&product.brand===brand&&((brand==='ROYAL THERMO'&&/^RTISN500(?:04|06|08|10|12)$/.test(code)&&/Indigo Super\+ 500/.test(product.name)&&source==='https://stoking.ru/products/radiator-bimetallicheskiy-royal-thermo-indigo-super-4-500-760-vt')||(brand==='ROMMER'&&/^RRS-2020-(?:305(?:110|150|170|190|210|220)|303230)$/.test(code)&&/нижнее правое подключение Ventil/.test(product.name)&&(code==='RRS-2020-305190'?/^https:\/\/www\.rommer\.ru\/catalog\/[a-z_\/0-9-]+\/rommer-ventil-hygiene-rommer-305001900-radiator-stalnoy-panelnyy-nizhnee-pravoe-podklyuchenie-ventil\/$/.test(source):source==='https://www.teplodvor.ru/rommer-'+code.toLowerCase()+'.html')))));
const isEq57=!!exact&&((/^07\./.test(product.category)&&brand==='WESTER'&&/^ШР[ВН]-[1-7]-П$/.test(code)&&/Шкаф коллекторный.*WESTER ПРЕМИУМ/.test(product.name)&&source==='https://hydro-mag.ru/f/produkciya_wester.pdf#page=85')||(brand==='VALTEC'&&product.brand===brand&&((/^05\./.test(product.category)&&((/^VT\.314\.N\.0[4678]$/.test(code)&&/PERFECT, стальная рукоятка/.test(product.name)&&source==='https://valtec.ru/catalog/truboprovodnaya_armatura/sharovye_krany_dlya_vody_perfect/kran_sharovoj_usilennyj_valtec_perfect_vt314n.html')||(code==='VT.226.N.05'&&/полусгоном/.test(product.name)&&source==='https://prof-santehnika.ru/catalog/armatura-zapornaya/sharovye-krany/sharovyy-kran-valtec-base-s-polusgonom-3-4-naruzhnaya-naruzhnaya-vt-226-n-05/')))||(/^07\./.test(product.category)&&code==='VT.501.S.06'&&/лев\./.test(product.name)&&source==='https://prof-santehnika.ru/catalog/armatura-predokhranitelnaya/vozdukhootvodchiki/vozdukhootvodchik-valtec-dlya-radiatorov-avtomaticheskiy-levyy-1-vt-501-s-06/')||(/^20\./.test(product.category)&&((/^VT\.085\.N\.0[679]07$/.test(code)&&/мембранный/.test(product.name)&&source==='https://valtec.ru/catalog/reguliruyuschaya_armatura/reduktory_davleniya_dlya_vody/reduktor_davleniya_reguliruemyj_membrannyj_vt085n.html')||(/^VT\.086\.NH\.0[69]$/.test(code)&&/поршневой PN25/.test(product.name)&&source==='https://valtec.ru/catalog/reguliruyuschaya_armatura/reduktory_davleniya_dlya_vody/reduktor_davleniya_porshnevoj_vt.086.nh.html')||(/^VT\.087\.N\.0[4689]45$/.test(code)&&/Редуктор давления VALTEC/.test(product.name)&&source==='https://infavorit.ru/product/reduktor-davleniya-porshnevoy-valtec-vt-087-n-'+code.split('.').pop()+'/'))))));
const isEq58=!!exact&&product.brand==='Бренд не указан'&&((/^18\./.test(product.category)&&brand==='HORNHOF'&&/Клапан балансировочный латунный.*HORNHOF/.test(product.name)&&/^HBR4451(?:ECO)?(?:\.-[1-5])?$/.test(code)&&(code.includes('ECO')?source==='https://armariks.ru/49_Hornhof_Reg/pasport_balansirovochnyj_klapan_hbr4451eco.pdf#page=1':source==='https://dn.ru/storage/certificates/hornhof/hornhof-pasport.pdf#page=1'))||(/^20\./.test(product.category)&&brand==='ENOLGAS'&&/^S\.2281N\.0[4-7]$/.test(code)&&/Двухход\.шар\.кран с сервопр\./.test(product.name)&&source==='https://valtec.ru/catalog/recommended/klapany_i_vozduhootvodchiki/kran_sharovoj_s_servoprivodom.html')||(/^08\./.test(product.category)&&((brand==='ENOLGAS'&&/^H\.157\.0[46789]$/.test(code)&&/Фильтр сетчатый/.test(product.name)&&source==='https://valtec.ru/catalog/recommended/filtry/filtr_setchatyj.html')||(brand==='VALTEC'&&((/^FT\.187\.0[56]$/.test(code)&&/без эл-та/.test(product.name)&&source==='https://valtec.ru/catalog/recommended/filtry/filtr_dlya_vody.html')||(code==='FT.188'&&/нитяной 10/.test(product.name)&&source==='https://valtec.ru/catalog/recommended/filtry/filtrolement_smennyj_nityanoj.html')||(code==='FT.189'&&/нейлоновый/.test(product.name)&&source==='https://valtec.ru/catalog/recommended/filtry/filtrolement_smennyj_nejlonovyj.html')||(code==='R.194'&&/Ключ для пласт\.фильтра/.test(product.name)&&source==='https://valtec.ru/document/Price_VALTEC_2023_ch_2.pdf#page=280'))))));
const isEq59=!!exact&&/^23\./.test(product.category)&&((brand==='BAXI'&&product.brand===brand&&/Baxi ECO\s+LIFE (?:24F|31F|1\.14F|1\.24F)[, ]/.test(product.name)&&/^(?:7814104|7813724|7860077|7814105)$/.test(code)&&source==='https://www.c-o-k.ru/library/catalogs/baxi/37834/139161.pdf#page=11')||(product.brand==='Бренд не указан'&&((brand==='BALLU'&&/Ballu/i.test(product.name)&&/^(?:BEC\/ETMR-2000|BHH\/M-09N|BKN-3|BHP-P2-3|BFH\/(?:S-0[4]|S-10|С-29)|BOH\/CL-(?:07WRN 1500|09WRN 2000))$/.test(code)&&/^https:\/\/(?:b2b\.rusklimat\.com\/catalog\/product\/[a-z0-9-]+\/|www\.rusklimat\.ru\/(?:penza|samara)\/product\/maslyanyy-radiator-ballu-classic-boh-cl-[a-z0-9-]+)$/.test(source))||(brand==='GARANTERM'&&/^11600[1-3]$/.test(code)&&/Garanterm ER/.test(product.name)&&/^https:\/\/shop\.thermex\.ru\/catalog\/kruglye-nakopitelnye-vodonagrevateli\/garanterm-er-(?:50|80|100)-v$/.test(source))||(brand==='THERMEX'&&/THERMEX/.test(product.name)&&((code==='ЭДЭБ00120'&&/H 15 O \(pro\)/.test(product.name)&&source==='https://shop.thermex.ru/catalog/nakopitelnye-vodonagrevateli-malogo-obyema/thermex-h-15-o-pro')||(code==='ЭДЭБ01019'&&/TitaniumHeat 50 V Slim/.test(product.name)&&source==='https://shop.thermex.ru/catalog/kruglye-nakopitelnye-vodonagrevateli/thermex-titaniumheat-50-v-slim')||(code==='ЭДЭБ00583'&&/IRP 200 V \(combi\)/.test(product.name)&&source==='https://www.thermex.com/uploads/pages/Catalog_THERMEX_2025.pdf#page=76')))||(brand==='EDISSON'&&code==='121003'&&/EDISSON ER 80 V/.test(product.name)&&source==='https://www.santehnica.ru/product/218661.html'))));

const isEq60=!!exact&&((/^20\./.test(product.category)&&brand==='PRO AQUA'&&product.brand===brand&&/^PRV-F(?:15|20)$/.test(code)&&/Редуктор давления ProAqua/.test(product.name)&&source==='https://www.proaqua.pro/catalog/armatura/reduktory-davleniya-vody-dlya-vodosnabzheniya/reduktor-davleniya-pro-aqua58/')||(/^08\./.test(product.category)&&brand==='ГИДРОТЕК'&&product.brand==='Бренд не указан'&&/^(?:300[12]|301[123])$/.test(code)&&/Корпус.*HTC-/.test(product.name)&&/^https:\/\/asdelectro\.ru\/catalog\/[0-9]+-korpus-magistralnogo-filtra-[a-z0-9-]+\/$/.test(source))||(/^08\./.test(product.category)&&(brand==='АКВАБРАЙТ'||brand==='VONTRON')&&[brand,'Бренд не указан'].includes(product.brand)&&((code==='АБФ-ОСМО-5  ПРОМО'&&brand==='АКВАБРАЙТ'&&source==='https://aquabright.ru/ru/produktsiya/sistemy-2/abf-osmo-5-promo')||(code==='ВПК- 5М'&&brand==='АКВАБРАЙТ'&&source==='https://aquabright.ru/ru/produktsiya/kartridzhi/verevochnye-kartridzhi-serii-vpk')||(code==='ULP1812-75'&&brand==='VONTRON'&&source==='https://aquabright.ru/ru/produktsiya/zapchasti-i-komplektuyushchie/vontron')))||(/^08\./.test(product.category)&&brand==='LD'&&/^LD 57\.111\.1\.(?:40|50) L$/.test(code)&&/Фильтр косой латунный LD Pride/.test(product.name)&&/^https:\/\/ld-global\.by\/catalog\/filtry\/filtry-latunnye\/[a-z0-9.-]+\/$/.test(source)));

const isEq61=!!exact&&((/^04\./.test(product.category)&&brand==='ROMMER'&&product.brand===brand&&/^RRS-2010-303\d{3}$/.test(code)&&/30\/300\/\d+.*боковое подключение Compact/.test(product.name)&&source==='https://thermomir.ru/subitem/stalnoy-panelnyiy-radiator-rommer-30-300-'+(Number(code.slice(-3))*10)+'-'+code.toLowerCase())||(/^08\./.test(product.category)&&brand==='LD'&&product.brand===brand&&/^LD 57\.111\.1\.(?:40|50) L$/.test(code)&&/Фильтр косой латунный LD Pride/.test(product.name)&&/^https:\/\/hydroset\.ru\/catalog\/goods\/filtr-kosoy-latunnyy-ld-pride-57-(?:40|50)-v-v-du-(?:40|50)-ru-25-(?:2|4)-sht-ld\/9248[89]\/$/.test(source))||(/^08\./.test(product.category)&&brand==='ГИДРОТЕК'&&product.brand==='Бренд не указан'&&/^(?:3003|3004|8019)$/.test(code)&&/^Корпус.*(?:HTC-10SL|HSH-10BB)/.test(product.name)&&/^https:\/\/electrical\.ru\/product\/[a-z0-9-]+$/.test(source)&&source.endsWith('-'+code))||(/^23\./.test(product.category)&&brand==='ARDERIA'&&product.brand==='Бренд не указан'&&code==='21013117'&&/Клапан трехходовой ARDERIA.*Датчик ГВС/.test(product.name)&&source==='https://enginer-pro.ru/catalog/kotly-otopleniya/kotly-elektricheskie/elektricheskie-kotly-arderia/klapan-trehhodovoy-arderia-34-s-elektroprivodom-komplekt-datchik-gvs-v-komplekte/'));

const isEq62=!!exact&&product.brand===brand&&((/^14\./.test(product.category)&&brand==='VALTEC'&&/^VT\.VZT\.(16|20)\.[BR]0?$/.test(code)&&/Втулка защитная на теплоизоляцию/.test(product.name)&&/^https:\/\/valtec\.ru\/catalog\/[a-z0-9_\/]+\/vtulka_zashitnaya_na_teploizolyaciyu_(16|20)_mm(?:_novaya)?\.html$/.test(source))||(/^16\./.test(product.category)&&brand==='VALTEC'&&/^https:\/\/valtec\.ru\/catalog\//.test(source)&&((code==='VT.STL.8E.0'&&/Беспроводной зональный контроллер/.test(product.name)&&source.endsWith('/besprovodnoj_zonalnyj_kontroller.html'))||(code==='VT.ZC6.0.24'&&/Зональный коммуникатор на 6 каналов/.test(product.name)&&source.endsWith('/zonalnyj_kommunikator.html'))))||(/^18\./.test(product.category)&&brand==='DENDOR'&&code==='017W'&&/^Затвор "DENDOR" DN (350|400|500) PN 16 с редуктором/.test(product.name)&&source==='https://dn.ru/zatvor/zatvor-ruchnoi/dendor/017w-ru16/dn'+product.name.match(/DN (350|400|500)/)[1])||(((/^20\./.test(product.category)&&/^SE\.(?:45[56]\.04|755\.0[57]|555\.0[45])$/.test(code))||(/^18\./.test(product.category)&&/^BL\.(?:510\.0[456]|520\.08|611\.04)$/.test(code)))&&brand==='MVI'&&/Регулятор|Редуктор/.test(product.name)&&/^https:\/\/(?:www\.)?mvi-rus\.ru\/(?:catalog\/[a-z0-9\/-]+\.html|upload\/iblock\/[A-Za-z0-9\/-]+\/[A-Za-z0-9.%_-]+\.pdf#page=1)$/.test(source)));

const isEq63=!!exact&&((brand==='VALTEC'&&product.brand===brand&&(/^12\./.test(product.category)&&((code==='VT.LR.M2.0'&&/LoRAWAN.*2 сч/.test(product.name)&&source==='https://valtec.ru/catalog/sistemy_dispetcherizacii/schetchiki_impulsov/schetchik_impulsov_besprovodnoj_lorawan.html')||(code==='VT.RS.M16.0'&&/RS485 16-ти канальный/.test(product.name)&&source==='https://valtec.ru/catalog/sistemy_dispetcherizacii/schetchiki_impulsov/schetchik_impulsov_provodnoj_universalnyj_c_vyhodom_rs_485.html')||(code==='VT.WM.250.1'&&/RS232, до 250/.test(product.name)&&source==='https://valtec.ru/catalog/sistemy_dispetcherizacii/koncentratory/koncentrator_universalnyj.html')||(code==='VT.MBUS.232.50'&&/42 В.*50 приб/.test(product.name)&&source==='https://teplomatica.ru/valtec-konverter-m-bus-rs232-vneshn-pit-42-v-krepl-na-din-reyke-do-50-prib-uch-199900/'))||(/^20\./.test(product.category)&&code==='VT.USPD.R1.0'&&/Устройство сбора и передачи данных/.test(product.name)&&source==='https://valtec.ru/catalog/elementy_avtomatiki/wi_fi_ustrojstvo_sbora_i_peredachi_dannyh/wi_fi_ustrojstvo_sbora_i_peredachi_dannyh.html')))||(/^03\./.test(product.category)&&product.brand==='Бренд не указан'&&((brand==='ALCADRAIN'&&/^APV3[12]$/.test(code)&&new RegExp((code==='APV31'?'горизонтальный':'вертикальный')+'.*'+code).test(product.name)&&source==='https://www.alcadrain.com/floor-drains/plastic-floor-drains/'+code.toLowerCase()+'-detail')||(brand==='UNIOM'&&code==='K100W'&&/Обратный клапан для стир\. машины \(белый\)/.test(product.name)&&source==='https://mirsan.by/catalog/product/sifon-dlya-stiralnoy-mashiny-obratnyy-klapan-uniom-k100w/'))));

const isEq64=!!exact&&((/^15\./.test(product.category)&&((brand==='AQUAFLAX NANO'&&product.brand===brand&&/^6112[456]$/.test(code)&&/чесаный.*ЕВРО/.test(product.name)&&/^https:\/\/re-st\.ru\/catalog\/water-and-gas\/evropeyskiy-len-(?:50g|100g-1|200g)\/$/.test(source))||(product.brand==='Бренд не указан'&&((brand==='PlastiFix'&&/^6115[34]$/.test(code)&&/Замазка сантехническая PlastiFix/.test(product.name)&&/^https:\/\/re-st\.ru\/catalog\/water-and-gas\/plastifix-(?:250|50)-gramm\/$/.test(source))||(brand==='SPRINT'&&/^6105[67]$/.test(code)&&/Уплотнительная нить Sprint.*бокс, блистер/.test(product.name)&&/^https:\/\/re-st\.ru\/catalog\/water-and-gas\/nit-sprint-(?:100-m-1|160-m)\/$/.test(source))||(brand==='LUBRIUM'&&((code==='61146'&&/400 мл Lubrium/.test(product.name)&&source==='https://re-st.ru/catalog/water-and-gas/santekhnicheskaia-smazka-lubrium/')||(code==='61144'&&/LUBRIUM, тюбик 60 гр/.test(product.name)&&source==='https://santehgud.ru/catalog/uplotnitelnye_materialy_/germetiziruyushchaya_pasta/santekhnicheskaya_smazka_lubrium/santekhnicheskaya_smazka_lubrium_tyubik_60_gr_evroslot_1_25')))))))||(/^26\./.test(product.category)&&brand==='INDIGO'&&product.brand===brand&&/^MW(?:50|60)-(?:40|50|60) БЕЗ\/УПАК$/.test(code)&&/Полотенцесушитель M б\/п.*Полиров.*INDIGO без упак/.test(product.name)&&source==='https://irkutsk.santehnica.ru/product/'+({'MW50-40':'256695','MW50-50':'256783','MW50-60':'256835','MW60-40':'257591','MW60-50':'257599','MW60-60':'257603'}[code.split(' ')[0]])+'.html'));

const isEq65=!!exact&&/^18\./.test(product.category)&&product.brand==='Бренд не указан'&&((brand==='LD'&&/^7[45]\d{2}(?:\.-\d)?$/.test(code)&&/^Кран шаровый REGULA (?:под сварку|фланцевый)/.test(product.name)&&/^https:\/\/ld-global\.com\/products\/\d+--ld_regula_control_fully_welded_reduced_bore_ball_valve_with_(?:horizontal_gearbox_flange_flange|lever_handle_(?:weld_weld|flange_flange))_dn_\d+_pn_\d+_carbon_steel_gost\/$/.test(source)&&((product.name.includes('под сварку')&&source.includes('_weld_weld_'))||(product.name.includes('фланцевый')&&source.includes('_flange_flange_')))&&product.name.includes('редуктором')===source.includes('_horizontal_gearbox_')&&source.includes('_dn_'+product.name.match(/DN(\d+)/)?.[1]+'_pn_'+product.name.match(/PN(\d+)/)?.[1]+'_'))||(brand==='RIDVAL'&&/^250(?:200|250|300)3011$/.test(code)&&product.name.includes('Клапан обратный фланцевый Ridval тип RVC 25 DN'+code.slice(3,6)+' PN10/16')&&source==='https://ridval.ru/katalog/klapanyi/klapan-obratnyij-ridval-rvc25.html'));

const isEq66=!!exact&&/^13\./.test(product.category)&&((product.brand==='Бренд не указан'&&((brand==='БЭЗ'&&/\(БЭЗ\)/.test(product.name)&&((/^(?:93852|21064|18157|55731|68334|34799|59350|30971|19240|20724)$/.test(code)&&/^https:\/\/bavemz\.ru\/(?:gidroakkumulyatory|rasshiritelnye-baki)\/[a-z0-9-]+-bez(?:-nizhnee-podklyuchenie)?\/$/.test(source))||(code==='76576'&&source==='https://unipump.ru/product--rasshiritelnyy-bak-vertikalnyy-rv-80-bez/')))||(brand==='WESTER'&&code==='WAO19'&&/WESTER WAO 19л 10 бар/.test(product.name)&&source==='https://enginer-pro.ru/catalog/baki-rasshiritelnye/baki-dlya-sistem-vodosnabzheniya/gidroakkumulyatory-wester/gidroakkumulyator_wester_wao_19_litrov_gorizontalnyy/')))||(brand==='VALTEC'&&product.brand===brand&&/горизонтальный.*СИНИЙ/.test(product.name)&&((code==='VT.AO.B.060024'&&source==='https://valtec.ru/catalog/baki_membrannye/baki_membrannye_dlya_sistem_vodosnobzheniya/membrannyj_bak_dlya_vodosnabjeniya_gorizontalnyj.html')||(code==='VT.AO.B.060050'&&source==='https://santex-house.ru/product/gidroakkumulyator-valtec-vtaob--50l-gorizontalnij-so-smennoj-membranoj-na-opornih-stojkah-vt.ao.b.060050/'))));

const isVerifiedWeb=!!exact&&/^\/assets\/catalog-verified\/[a-f0-9]{24}\.jpg$/.test(image)&&(isEq66||isEq65||isEq64||isEq63||isEq62||isEq61||isEq60||isEq59||isEq58||isEq57||isEq56||isEq55||isPumps54||isWater53||isIns52||isLit51||isGebo50||isFitting49||isHeat48||isHeat47||isPpr46||isSewer45||isCimmCatalog||isInsulationCatalog||isMeterCatalog||isRidvalCatalog||isTilitCatalog||isPenLit||isHydroDealer||isRommerType30||isLdCatalog||isRoyalCatalog||isSvkGray||/^https:\/\/(?:santehstandart\.com|rtp\.ru|hemkor\.ru|indigorus\.ru|baxi\.ru|decast\.com|aniplast\.ru|jeelex\.ru|www\.santehgud\.ru|sanriks\.ru|fwater\.ru|www\.fit-instrument\.ru|slt-aqua\.ru|tenrad\.ru|www\.proaqua\.pro)\//.test(source));
const isRtpWeb=brand==='РТП'&&!!exact&&/^\d+$/.test(code)&&image==='/assets/catalog-rtpweb/rtp-'+code+'.jpg'&&/^https:\/\/rtp\.ru\/product\/[a-z0-9_-]+\/$/.test(source);
const isRtpAsset=brand==='РТП'&&typeof image==='string'&&/^\/assets\/catalog-rtp\/rtp-\d+\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/dn\.ru\/storage\/certificates\/rtp\/fitingi\/cat-rtp-2025\.pdf#page=\d+$/.test(source);
const isMviWeb=brand==='MVI'&&product.brand===brand&&!!exact&&/^[A-Z0-9.-]+$/.test(code)&&image==='/assets/catalog-mviweb/mvi-'+code.toLowerCase().replaceAll('.','-')+'.jpg'&&/^https:\/\/mvi-rus\.ru\/catalog\/[a-zA-Z0-9_/-]+\.html$/.test(source);
const isMviAsset=isMviWeb||brand==='MVI'&&typeof image==='string'&&/^\/assets\/catalog-mvi\/mvi-\d+\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/www\.mvi-rus\.ru\/upload\/MVI_technical_catalog_2025\.pdf#page=\d+$/.test(source);
const isValtecPrice=brand==='VALTEC'&&product.brand===brand&&!!exact&&/^\/assets\/catalog-vprice\/vp-\d+-\d+\.jpg$/.test(image)&&source==='https://valtec.ru/document/valtec-full-price-2026-12-03.xlsx';
const isValtecAsset=isValtecPrice||brand==='VALTEC'&&typeof image==='string'&&/^\/assets\/catalog-valtec\/valtec-(?:tech-)?\d+\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/valtec\.ru\/document\/(?:Catalog_VALTEC|TechCat_compressed)\.pdf#page=\d+$/.test(source);
const isProaquaAsset=brand==='PRO AQUA'&&typeof image==='string'&&/^\/assets\/catalog-proaqua\/proaqua-(?:(?:37360|35609|35610)-)?\d+\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/www\.c-o-k\.ru\/library\/catalogs\/egoplast\/(?:37360\/136365\.pdf\?download|35609\/130264\.pdf|35610\/130265\.pdf)#page=\d+$/.test(source);
const isDendorAsset=brand==='DENDOR'&&typeof image==='string'&&/^\/assets\/catalog-dendor\/dendor-(47gv|017w|010c|012f|kms|021y)\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/dn\.ru\/storage\/certificates\/dendor\/klapany\/catalog\.pdf#page=(24|68|142|146|168|200)$/.test(source);
const isAquabrightAsset=brand==='АКВАБРАЙТ'&&typeof image==='string'&&/^\/assets\/catalog-aq\/aq-\d+(?:-\d+){1,4}\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/aquabright\.ru\/catalogs\/Aqua%202024%20web%20A5\.pdf#page=\d+$/.test(source);
const isJemixAsset=brand==='JEMIX'&&typeof image==='string'&&/^\/assets\/catalog-jem\/jem-\d+(?:-\d+){1,4}\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/dn\.ru\/storage\/certificates\/jemix\/nasosy\/katalog-nasosy-jemix\.pdf#page=\d+$/.test(source);
const isAlcadrainAsset=brand==='ALCADRAIN'&&typeof image==='string'&&/^\/assets\/catalog-al\/al-\d+(?:-\d+){1,4}\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/www\.domotex\.ru\/upload\/docs\/Alca-catalog-2023\.pdf#page=\d+$/.test(source);
const isEnolgasAsset=brand==='ENOLGAS'&&typeof image==='string'&&/^\/assets\/catalog-en\/en-\d+(?:-\d+){1,4}\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/valtec\.ru\/document\/TechCat_compressed\.pdf#page=\d+$/.test(source);
const isUnioAsset=brand==='PRO AQUA'&&!!exact&&/^UNIO\s/i.test(product.name)&&typeof image==='string'&&/^\/assets\/catalog-unio\/unio-\d+-\d+\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/www\.c-o-k\.ru\/library\/catalogs\/egoplast\/36688\/133967\.pdf#page=(12|13|14|15)$/.test(source);
const isReonAsset=brand==='REON'&&!!exact&&/\bREON\b/i.test(product.name)&&typeof image==='string'&&/^\/assets\/catalog-reonp?\/reonp?-\d+(?:-\d+){1,4}\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/reon-armatura\.ru\/upload\/iblock\/(?:cbe\/tavnw4kysmq5l1t1lpboiuck91hs3icz\/REON_KATALOG_2026-23\.06\.2026\.pdf|df1\/nkr0hx1xgx7a3ab20g2aotretzybzjls\/Prays_REON_01\.12\.26\.pdf)#page=\d+$/.test(source);
const isStilteAsset=brand==='PRO AQUA'&&!!exact&&/\bStilte\b/i.test(product.name)&&typeof image==='string'&&/^\/assets\/catalog-stil\/stil-[67]-\d+\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/www\.c-o-k\.ru\/library\/catalogs\/egoplast\/36683\/133961\.pdf#page=[67]$/.test(source);
const isJeelexAsset=brand==='ДЖИЛЕКС'&&!!exact&&/джилекс/i.test(product.name)&&typeof image==='string'&&/^\/assets\/catalog-je(?:price)?\/je(?:price)?-\d+-\d+\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/(?:jeelex\.ru\/upload\/iblock\/bba\/44hgt55g149hqxnwlobjk3a4we2gvgv9\/KATALOG-1\.12_2026-20kh21-s-oblozhkoy\.pdf|www\.c-o-k\.ru\/library\/catalogs\/dzhileks\/36744\/134051\.pdf)#page=\d+$/.test(source);
const isWesterAsset=brand==='WESTER'&&!!exact&&/\bWESTER\b/i.test(product.name)&&typeof image==='string'&&/^\/assets\/catalog-westp?\/westp?-\d+-\d+\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/dn\.ru\/storage\/certificates\/wester\/(?:baki\/baki-wester-2015-katalog\.pdf|gidroakkumulyatory\/pasport-premium_wav_wao\.pdf)#page=\d+$/.test(source);
const isDecastAsset=brand==='ДЕКАСТ'&&!!exact&&/декаст/i.test(product.name)&&typeof image==='string'&&/^\/assets\/catalog-decast\/decast-\d+-\d+\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/dn\.ru\/storage\/pasport\/dekast\/katalog_decast\.pdf#page=\d+$/.test(source);
if((isUnioAsset||isReonAsset||isStilteAsset||isJeelexAsset||isWesterAsset||isVerifiedWeb||isRtpWeb||isDecastAsset)&&product.brand&&product.brand!=='Бренд не указан'&&product.brand!==brand)continue;
if(typeof image!=='string'||(!image.startsWith('https://')&&!isKaldeAsset&&!isRommerAsset&&!isRtpAsset&&!isMviAsset&&!isValtecAsset&&!isProaquaAsset&&!isDendorAsset&&!isAquabrightAsset&&!isJemixAsset&&!isAlcadrainAsset&&!isEnolgasAsset&&!isUnioAsset&&!isReonAsset&&!isStilteAsset&&!isJeelexAsset&&!isWesterAsset&&!isVerifiedWeb&&!isRtpWeb&&!isDecastAsset)||typeof source!=='string'||!source.startsWith('https://'))continue;
if((isRommerAsset||isRtpAsset||isMviAsset||isValtecAsset||isProaquaAsset||isDendorAsset||isAquabrightAsset||isJemixAsset||isAlcadrainAsset||isEnolgasAsset)&&product.brand!==brand)continue;
product.image=image;
if(isKaldeAsset||isRommerAsset||isRtpAsset||isMviAsset||isValtecAsset||isProaquaAsset||isDendorAsset||isAquabrightAsset||isJemixAsset||isAlcadrainAsset||isEnolgasAsset||isUnioAsset||isReonAsset||isStilteAsset||isJeelexAsset||isWesterAsset||isVerifiedWeb||isRtpWeb||isDecastAsset){
product.image_source_url=source;
product.image_caption=brand==='TENRAD'&&scope==='series'?'Фото серии TENRAD. Размер и комплектация указаны в карточке.':isEq66?(scope==='exact'?'Фото модели '+brand:'Фото серии '+brand+'. Точное исполнение указано в карточке.'):isEq65?('Фото серии '+brand+'. Точное исполнение указано в карточке.'):isEq64?(scope==='exact'?'Фото модели '+brand:'Фото серии '+brand+'. Точное исполнение указано в карточке.'):isEq63?(scope==='exact'?'Фото модели '+brand:'Фото серии '+brand+'. Точное исполнение указано в карточке.'):isEq62?(scope==='exact'?'Фото модели '+brand:'Фото серии '+brand+'. Точное исполнение указано в карточке.'):isEq61?(scope==='exact'?'Фото модели '+brand:'Фото серии '+brand+'. Точное исполнение указано в карточке.'):isEq60?(scope==='exact'?'Фото модели '+brand:'Фото серии '+brand+'. Точное исполнение указано в карточке.'):isEq59?(scope==='exact'?'Фото модели '+brand:'Фото серии '+brand+'. Точное исполнение указано в карточке.'):isEq58?(scope==='exact'?'Фото модели '+brand:'Фото серии '+brand+'. Точное исполнение указано в карточке.'):isEq57?(scope==='exact'?'Фото модели '+brand:'Фото серии '+brand+'. Точное исполнение указано в карточке.'):isEq56?(scope==='exact'?'Фото модели '+brand:'Фото серии '+brand+'. Точное исполнение указано в карточке.'):isEq55?(scope==='exact'?'Фото модели '+brand:'Фото серии '+brand+'. Точное исполнение указано в карточке.'):isPumps54?(scope==='exact'?'Фото модели '+brand:'Фото серии '+brand+'. Точное исполнение указано в карточке.'):isWater53?(scope==='exact'?'Фото модели '+brand:'Фото серии '+brand+'. Точное исполнение указано в карточке.'):isIns52?(/^VT\.LAR\./.test(code)?'Фото серии VALTEC: показаны оба цвета. Цвет товара указан в названии.':'Фото серии '+brand+'. Точное исполнение указано в карточке.'):isLit51?'Фото серии '+brand+'. Точное исполнение указано в карточке.':isGebo50?'Фото серии GEBO Quick TK (QT). Точные размеры указаны в карточке.':isFitting49?(scope==='series'?'Фото серии '+brand+'. Точное исполнение указано в карточке.':'Фото модели '+brand):isHeat48?(scope==='series'?'Фото серии '+brand+'. Точное исполнение указано в карточке.':'Фото модели '+brand):isHeat47?(scope==='series'?'Фото серии '+brand+'. Точное исполнение указано в карточке.':'Фото модели '+brand):isPpr46?(scope==='exact'?'Фото комплектации '+brand:'Фото серии '+brand+'. Точный размер и исполнение указаны в карточке.'):isSewer45?'Фото серии '+brand+'. Точный размер и исполнение указаны в карточке.':isCimmCatalog?(scope==='exact'?'Фото модели CIMM':'Фото серии CIMM. Объём и исполнение указаны в карточке.'):isInsulationCatalog?'Фото серии '+brand+'. Точный размер указан в карточке.':isMeterCatalog?(scope==='exact'?'Фото комплектации с сайта МЕТЕР':/\/product\/meter-(?:vk|sv)-/.test(source)?'Фото прибора МЕТЕР. Комплектность указана в карточке.':'Фото серии МЕТЕР. Шкала, размер и исполнение указаны в карточке.'):isRidvalCatalog?'Фото серии RIDVAL. Точный размер и исполнение указаны в карточке.':isTilitCatalog?'Фото серии ТИЛИТ из каталога завода ЛИТ. Точный размер указан в карточке.':isPenLit?'Фото серии «Пенофол». Точный размер указан в карточке.':isHydroDealer?'Фото серии «Гидротек». Точные параметры указаны в карточке.':isRommerType30&&scope==='series'?'Фото серии ROMMER Compact, тип 30. Точный размер указан в карточке.':isLdCatalog&&scope==='series'?'Фото серии LD. Исполнение и размер указаны в карточке.':isRoyalCatalog?'Фото серии Royal Thermo. Размер и число секций указаны в карточке.':isSvkGray?'Фото серии PRO AQUA Grise':isValtecPrice?'Фото серии из прайса VALTEC':isAlcadrainAsset&&scope==='exact'?'Фото модели из каталога ALCADRAIN':isAlcadrainAsset&&/^APZ(?:10|18)-/.test(code)?'Фото желоба ALCADRAIN. Решётка входит в комплект.':'Фото серии из каталога '+(isKaldeAsset?'Kalde':brand);
}else if(['tmb-spb.ru','www.fwater.ru','fwater.ru','inrusstrade.ru','kranikoff.ru','lunda.ru','sanriks.ru','www.santehgud.ru','santehgud.ru','santex-house.ru','www.santex-house.ru'].includes(new URL(source).hostname)){
product.image_source_url=source;
product.image_caption='Фото серии';
}else{
product.manufacturer_url=source;
}
product.image_scope=scope;
if(!isTilitCatalog&&!isRidvalCatalog&&!isMeterCatalog&&!isInsulationCatalog&&!isCimmCatalog&&!isSewer45&&!isPpr46&&!isHeat47&&!isHeat48&&!isFitting49&&!isLit51&&!isWater53&&!isPumps54&&!isEq55&&!isEq56&&!isEq57&&!isEq58&&!isEq59&&!isEq60&&!isEq61&&!isEq62&&!isEq63&&!isEq64&&!isEq65&&!isEq66)product.brand=brand;
break;
}
}

if(product.brand==='MVI'&&String(product.sku||'').toUpperCase().startsWith('SS.'))product.category='21. Системы из нержавеющей стали';
return product;
});
};
if(detailPage){
window.TD_PRODUCTS_PROMISE=basePromise.then(base=>
fetch('/enrichment-index.json',{cache:'force-cache'}).then(r=>r.ok?r.json():({})).catch(()=>({})).then(index=>{
const names=[...new Set(index[requestedSku]||[])];
return Promise.all([fetchPatches(names),officialPromise,photoPromise]).then(([patches,official,photos])=>mergeProducts(base,patches,official,photos));
})
);
}else{
window.TD_PRODUCTS_PROMISE=Promise.all([
basePromise,
fetch('/enrichment-index.json',{cache:'force-cache'}).then(r=>r.ok?r.json():({})).catch(()=>({}))
]).then(([base,index])=>{
const relevant=(base.products||[]).filter(p=>p.published!==false&&publicProduct(p)&&(exactCategory?p.category===exactCategory:(group==='all'||groupFor(p.category)===group)));
const names=[...new Set(relevant.flatMap(p=>index[String(p.sku||'')]||[]))];
return Promise.all([fetchPatches(names),officialPromise,photoPromise]).then(([patches,official,photos])=>mergeProducts(base,patches,official,photos));
});
}

return window.TD_PRODUCTS_PROMISE;
}
if(!detailPage&&!root&&!document.getElementById?.('requestItems')){window.TD_PRODUCTS_PROMISE=originalData().then(resolvePublicOffers);return}
const file=detailPage?window.tdBucket(requestedSku):'list';
// The notes apply only to the exact SKU, name, brand and unit they were written for.
// Attach reviewed content only to the original variant. Never change cart keys or SEO routes.
const reviewedContent=fetch('/assets/catalog-reviewed-v1.json').then(r=>r.ok?r.json():null).catch(()=>null);
function applyReviewed(products,data){
 if(!data?.items||!Array.isArray(data.texts)||!Array.isArray(data.photos))return products;
 return products.map(p=>{
  const variants=Object.hasOwn(data.items,p.sku)?data.items[p.sku]:null;
  if(!Array.isArray(variants))return p;
  const entry=variants.find(v=>Array.isArray(v)&&v[0]===p.name&&v[1]===(p.catalog_category||p.category)&&v[2]===p.brand&&v[3]===p.unit);
  if(!entry)return p;
  const [,,,,textId,photoId,title,brand]=entry;
  const result={...p};
  if(!p.description&&Number.isInteger(textId)&&data.texts[textId])result.description=data.texts[textId];
  if(title&&!p.official_name)result.official_name=title;
  if(brand&&p.brand==='Бренд не указан')result.brand=brand;
  const pair=Number.isInteger(photoId)&&data.photos[photoId];
  if(!p.image&&Array.isArray(pair)&&pair[0]){
   result.image=pair[0];
   result.image_source_url=pair[1];
   result.image_scope='series';
   result.image_caption='Фото серии. Размер, маркировка и комплектация могут отличаться. Параметры выбранного товара указаны в названии.';
  }
  return result;
 });
}
const verifiedPhotos=fetch('/assets/verified-detail-photos.json?v=2').then(r=>r.ok?r.json():{}).catch(()=>({}));
const replacements=fetch('/assets/card-photos.json?v=20261221-photo1',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({}));
const notes=fetch('/assets/card-guides.json').then(r=>r.ok?r.json():{}).catch(()=>({}));
const photoAdditions=fetch('/assets/catalog-photo-additions-v1.json').then(r=>r.ok?r.json():{}).catch(()=>({}));
const officialVerification=fetch('/assets/official-product-verification-v1.json?v=20261220-names-2',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);
const photoCache=fetch('/assets/catalog-photo-cache.json?v=20261221-photo1',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({}));
const kaldeNames=detailPage?null:fetch('/assets/kalde-names-v1.json?v=20261220-names-2',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({}));
window.TD_PRODUCTS_PROMISE=fetch('/assets/fast/'+file+'.json?v=20261220-names-2',{cache:'no-cache'}).then(async response=>{
 if(!response.ok)throw Error('Missing catalog index');
 const data=await response.json();
 if(detailPage)return data;
 return data.rows.map(row=>Object.fromEntries(data.keys.map((key,i)=>[key,row[i]])));
}).catch(()=>originalData()).then(async products=>{
 products=products.filter(publicProduct);
 const extra=await photoAdditions;
 const [guides,photos]=await Promise.all([notes,replacements]);
 // INOX-PRESS: exact catalog articles; diameters and threaded endings checked against the manufacturer passport.
 const inox={"VTI.905.I.108042":["108",null,null,null],"VTI.905.I.108054":["108",null,null,null],"VTI.905.I.004215":["42",null,null,null],"VTI.905.I.004218":["42",null,null,null],"VTI.905.I.005415":["54",null,null,null],"VTI.905.I.005418":["54",null,null,null],"VTI.905.I.005422":["54",null,null,null],"VTI.905.I.007622":["76,1",null,null,null],"VTI.905.I.007628":["76,1",null,null,null],"VTI.905.I.007635":["76,1",null,null,null],"VTI.905.I.007642":["76,1",null,null,null],"VTI.905.I.008922":["88,9",null,null,null],"VTI.905.I.008928":["88,9",null,null,null],"VTI.905.I.008935":["88,9",null,null,null],"VTI.905.I.008942":["88,9",null,null,"Вставка переходная VALTEC из нержавеющей стали 88,9 × 42 мм"],"VTI.903.I.108076":["108",null,null,null],"VTI.903.I.002818":["28",null,null,null],"VTI.903.I.003515":["35",null,null,null],"VTI.903.I.003522":["35",null,null,null],"VTI.903.I.004228":["42",null,null,null],"VTI.903.I.005435":["54",null,null,null],"VTI.903.I.007635":["76,1",null,null,null],"VTI.903.I.007642":["76,1",null,null,null],"VTI.903.I.007654":["76,1",null,null,null],"VTI.903.I.008954":["88,9",null,null,null],"VTI.903.I.008976":["88,9",null,null,null],"VTI.903.I.108089":["108",null,null,null],"VTI.957.I.001804":["18","1/2″","Наружная",null],"VTI.957.I.001805":["18","3/4″","Наружная",null],"VTI.957.I.002204":["22","1/2″","Наружная",null],"VTI.957.I.002205":["22","3/4″","Наружная",null],"VTI.957.I.002805":["28","3/4″","Наружная",null],"VTI.957.I.003506":["35","1″","Наружная",null],"VTI.956.I.001504":["15","1/2″","Внутренняя",null],"VTI.956.I.001804":["18","1/2″","Внутренняя",null],"VTI.956.I.001805":["18","3/4″","Внутренняя",null],"VTI.956.I.002204":["22","1/2″","Внутренняя",null],"VTI.956.I.002205":["22","3/4″","Внутренняя",null],"VTI.956.I.002805":["28","3/4″","Внутренняя",null],"VTI.956.I.003506":["35","1″","Внутренняя",null],"VTI.956.I.004208":["42","1 1/2″","Внутренняя",null],"VTI.957.I.001504":["15","1/2″","Наружная",null],"VTI.957.I.003507":["35","1 1/4″","Наружная",null],"VTI.957.I.004208":["42","1 1/2″","Наружная",null],"VTI.902.I.001505":["15","3/4″","Внутренняя",null],"VTI.931.I.10822108":["108",null,null,null],"VTI.931.I.10828108":["108",null,null,null],"VTI.931.I.10835108":["108",null,null,null],"VTI.931.I.10842108":["108",null,null,null],"VTI.931.I.10854108":["108",null,null,null],"VTI.931.I.10876108":["108",null,null,null],"VTI.931.I.10889108":["108",null,null,null],"VTI.931.I.421542":["42",null,null,null],"VTI.931.I.421842":["42",null,null,null],"VTI.931.I.762276":["76,1",null,null,null],"VTI.931.I.894289":["88,9",null,null,null],"VTI.931.I.541554":["54",null,null,null],"VTI.931.I.541854":["54",null,null,null],"VTI.932.I.350535":["35","3/4″","Внутренняя",null],"VTI.932.I.540954":["54","2″","Внутренняя",null],"VTI.932.I.540554":["54","3/4″","Внутренняя",null],"VTI.932.I.10809108":["108","2″","Внутренняя",null],"VTI.932.I.10805108":["108","3/4″","Внутренняя",null],"VTI.932.I.890689":["88,9","1″","Внутренняя",null],"VTI.932.I.890989":["88,9","2″","Внутренняя",null],"VTI.932.I.890589":["88,9","3/4″","Внутренняя",null],"VTI.931.I.422842":["42",null,null,null],"VTI.931.I.762876":["76,1",null,null,null],"VTI.931.I.764276":["76,1",null,null,null],"VTI.931.I.892289":["88,9",null,null,null],"VTI.931.I.892889":["88,9",null,null,null],"VTI.931.I.893589":["88,9",null,null,null],"VTI.900.304.1510.02":["15",null,null,null],"VTI.900.304.1810.02":["18",null,null,null],"VTI.900.304.2212.02":["22",null,null,null],"VTI.900.304.2812.02":["28",null,null,null],"VTI.900.304.3515.02":["35",null,null,null],"VTI.900.304.1208":["12",null,null,null],"VTI.900.304L.1510R":["15",null,null,null],"VTI.900.304.1810":["18",null,null,null],"VTI.900.304L.1810R":["18",null,null,null],"VTI.900.304.3515":["35",null,null,null],"VTI.900.304L.3515R":["35",null,null,null],"VTI.900.304.4215":["42",null,null,null],"VTI.900.304.5415":["54",null,null,null],"VTI.900.304.1810.X":["18",null,null,null],"VTI.900.304.8920":["88,9",null,null,null],"VTI.900.304.10820":["108",null,null,null],"VTI.900.304.7620":["76,1",null,null,null],"VTI.954.I.001804":["18","1/2″",null,null],"VTI.905.I.001815":["18",null,null,null],"VTI.905.I.002215":["22",null,null,null],"VTI.905.I.002218":["22",null,null,null],"VTI.905.I.002815":["28",null,null,null],"VTI.905.I.002818":["28",null,null,null],"VTI.905.I.002822":["28",null,null,null],"VTI.905.I.003515":["35",null,null,null],"VTI.905.I.003518":["35",null,null,null],"VTI.905.I.003522":["35",null,null,null],"VTI.905.I.003528":["35",null,null,null],"VTI.905.I.004222":["42",null,null,null],"VTI.905.I.004228":["42",null,null,null],"VTI.905.I.004235":["42",null,null,null],"VTI.905.I.005428":["54",null,null,null],"VTI.905.I.005435":["54",null,null,null],"VTI.905.I.005442":["54",null,null,null],"VTI.905.I.007654":["76,1",null,null,null],"VTI.905.I.008954":["88,9",null,null,null],"VTI.905.I.008976":["88,9",null,null,null],"VTI.905.I.108076":["108",null,null,null],"VTI.905.I.108089":["108",null,null,null],"VTI.907.I.001504":["15","1/2″","Внутренняя",null],"VTI.907.I.001804":["18","1/2″","Внутренняя",null],"VTI.907.I.002206":["22","1″","Внутренняя",null],"VTI.907.I.002204":["22","1/2″","Внутренняя",null],"VTI.907.I.002205":["22","3/4″","Внутренняя",null],"VTI.907.I.002806":["28","1″","Внутренняя",null],"VTI.907.I.002805":["28","3/4″","Внутренняя",null],"VTI.907.I.003507":["35","1 1/4″","Внутренняя",null],"VTI.907.I.004208":["42","1 1/2″","Внутренняя",null],"VTI.906.I.001504":["15","1/2″","Наружная",null],"VTI.906.I.001505":["15","3/4″","Наружная",null],"VTI.906.I.001804":["18","1/2″","Наружная",null],"VTI.906.I.001805":["18","3/4″","Наружная",null],"VTI.906.I.002206":["22","1″","Наружная",null],"VTI.906.I.002204":["22","1/2″","Наружная",null],"VTI.906.I.002205":["22","3/4″","Наружная",null],"VTI.906.I.002806":["28","1″","Наружная",null],"VTI.906.I.002805":["28",null,null,null],"VTI.906.I.003507":["35","1 1/4″","Наружная",null],"VTI.906.I.004208":["42","1 1/2″","Наружная",null],"VTI.906.I.005409":["54","2″","Наружная",null],"VTI.909.I.151622":["15",null,null,null],"VTI.909.I.283244":["28",null,null,null],"VTI.961.I.000015":["15",null,null,null],"VTI.961.I.000018":["18",null,null,null],"VTI.961.I.000022":["22",null,null,null],"VTI.961.I.000028":["28",null,null,null],"VTI.961.I.000035":["35",null,null,null],"VTI.961.I.000042":["42",null,null,null],"VTI.961.I.000054":["54",null,null,null],"VTI.961.I.000076":["76,1",null,null,null],"VTI.961.I.000089":["88,9",null,null,null],"VTI.941.I.001818":["18",null,null,null],"VTI.941.I.002222":["22",null,null,null],"VTI.941.I.002828":["28",null,null,null],"VTI.904.I.001515":["15",null,null,null],"VTI.904.I.001818":["18",null,null,null],"VTI.904.I.002828":["28",null,null,null],"VTI.904.I.003535":["35",null,null,null],"VTI.904.I.004242":["42",null,null,null],"VTI.904.I.005454":["54",null,null,null],"VTI.903.I.001815":["18",null,null,null],"VTI.903.I.001818":["18",null,null,null],"VTI.903.I.002218":["22",null,null,null],"VTI.903.I.003518":["35",null,null,null],"VTI.903.I.004222":["42",null,null,null],"VTI.903.I.004235":["42",null,null,null],"VTI.903.I.004242":["42",null,null,null],"VTI.903.I.005428":["54",null,null,null],"VTI.903.I.005442":["54",null,null,null],"VTI.903.I.005454":["54",null,null,null],"VTI.903.I.007676":["76,1",null,null,null],"VTI.903.I.008989":["88,9",null,null,null],"VTI.903.I.108108":["108",null,null,null],"VTI.971.I.001818":["18",null,null,null],"VTI.971.I.002828":["28",null,null,null],"VTI.957.I.005409":["54","2″","Наружная",null],"VTI.956.I.001505":["15","3/4″","Внутренняя",null],"VTI.956.I.005409":["54","2″","Внутренняя",null],"VTI.957.I.001505":["15","3/4″","Наружная",null],"VTI.955.I.151515":["15",null,null,null],"VTI.955.I.152222":["22",null,null,null],"VTI.955.I.152828":["28",null,null,null],"VTI.955.I.301515":["15",null,null,null],"VTI.955.I.302222":["22",null,null,null],"VTI.955.I.302828":["28",null,null,null],"VTI.955.I.451515":["15",null,null,null],"VTI.955.I.451818":["18",null,null,null],"VTI.955.I.452222":["22",null,null,null],"VTI.955.I.452828":["28",null,null,null],"VTI.902.I.001804":["18","1/2″","Внутренняя",null],"VTI.902.I.001805":["18","3/4″","Внутренняя",null],"VTI.902.I.003506":["35","1″","Внутренняя",null],"VTI.902.I.004208":["42","1 1/2″","Внутренняя",null],"VTI.901.I.001804":["18","1/2″","Наружная",null],"VTI.901.I.001805":["18","3/4″","Наружная",null],"VTI.901.I.002206":["22","1″","Наружная",null],"VTI.901.I.003506":["35","1″","Наружная",null],"VTI.901.I.004208":["42","1 1/2″","Наружная",null],"VTI.901.I.005409":["54","2″","Наружная",null],"VTI.908.I.001804":["18","1/2″",null,null],"VTI.908.I.001805":["18","3/4″",null,null],"VTI.908.I.004208":["42","1 1/2″",null,null],"VTI.908.I.005409":["54","2″",null,null],"VTI.980.I.076065":["76,1",null,null,null],"VTI.980.I.089080":["88,9",null,null,null],"VTI.980.I.042040":["42",null,null,null],"VTI.980.I.054050":["54",null,null,null],"VTI.980.I.108100":["108",null,null,null],"VTI.931.I.895489":["88,9",null,null,null],"VTI.931.I.897689":["88,9",null,null,null],"VTI.931.I.763576":["76,1",null,null,null],"VTI.931.I.108108108":["108",null,null,null],"VTI.931.I.181818":["18",null,null,null],"VTI.931.I.181518":["18",null,null,null],"VTI.931.I.221822":["22",null,null,null],"VTI.931.I.282222":["28",null,null,null],"VTI.931.I.282822":["28",null,null,null],"VTI.931.I.353535":["35",null,null,null],"VTI.931.I.424242":["42",null,null,null],"VTI.931.I.422242":["42",null,null,null],"VTI.931.I.423542":["42",null,null,null],"VTI.931.I.545454":["54",null,null,null],"VTI.931.I.542254":["54",null,null,null],"VTI.931.I.542854":["54",null,null,null],"VTI.931.I.543554":["54",null,null,null],"VTI.931.I.544254":["54",null,null,null],"VTI.931.I.767676":["76,1",null,null,null],"VTI.931.I.898989":["88,9",null,null,null],"VTI.932.I.180418":["18","1/2″","Внутренняя",null],"VTI.932.I.350435":["35","1/2″","Внутренняя",null],"VTI.932.I.540754":["54","1 1/4″","Внутренняя",null],"VTI.932.I.540654":["54","1″","Внутренняя",null],"VTI.932.I.540454":["54","1/2″","Внутренняя",null],"VTI.932.I.760676":["76,1","1″","Внутренняя",null],"VTI.932.I.760976":["76,1","2″","Внутренняя",null],"VTI.932.I.760576":["76,1","3/4″","Внутренняя",null],"VTI.933.I.180418":["18","1/2″","Наружная",null],"VTI.933.I.180518":["18","3/4″","Наружная",null],"VTI.933.I.420742":["42","1 1/4″","Наружная",null],"VTI.933.I.420642":["42","1″","Наружная",null],"VTI.931.I.281828":["28",null,null,null],"VTI.931.I.351835":["35",null,null,null],"VTI.959.I.001818":["18",null,null,null],"VTI.959.I.003535":["35",null,null,null],"VTI.959.I.004242":["42",null,null,null],"VTI.959.I.005454":["54",null,null,null],"VTI.959.I.007676":["76,1",null,null,null],"VTI.959.I.008989":["88,9",null,null,null],"VTI.958.I.001818":["18",null,null,null],"VTI.958.I.003535":["35",null,null,null],"VTI.958.I.004242":["42",null,null,null],"VTI.958.I.005454":["54",null,null,null],"VTI.958.I.007676":["76,1",null,null,null],"VTI.958.I.008989":["88,9",null,null,null],"VTI.959.I.108108":["108",null,null,null],"VTI.951.I.108108":["108",null,null,null],"VTI.951.I.001515":["15",null,null,null],"VTI.951.I.001818":["18",null,null,null],"VTI.951.I.003535":["35",null,null,null],"VTI.951.I.004242":["42",null,null,null],"VTI.951.I.005454":["54",null,null,null],"VTI.951.I.007676":["76,1",null,null,null],"VTI.951.I.008989":["88,9",null,null,null],"VTI.950.I.001818":["18",null,null,null],"VTI.950.I.003535":["35",null,null,null],"VTI.950.I.004242":["42",null,null,null],"VTI.950.I.005454":["54",null,null,null],"VTI.950.I.007676":["76,1",null,null,null],"VTI.950.I.008989":["88,9",null,null,null],"VTI.952.I.001804":["18","1/2″","Внутренняя",null],"VTI.952.I.001805":["18","3/4″","Внутренняя",null],"VTI.952.I.002806":["28","1″","Внутренняя",null],"VTI.953.I.001804":["18","1/2″","Наружная",null],"VTI.953.I.001805":["18","3/4″","Наружная",null]};
 const aquaNames={"ПП-10 М":["Полипропиленовый Картридж АКВАБРАЙТ для механической очистки воды ПП-10 М, шт","Картридж из спеченного полипропилена АКВАБРАЙТ ПП-10М"],"ПП-10 М-10 ББ":["Полипропиленовый Картридж АКВАБРАЙТ для механической очистки воды ПП-10 М-10 ББ, шт","Картридж из спеченного полипропилена АКВАБРАЙТ ПП-10М-10ББ"],"ПП-10 М-20 ББ":["Полипропиленовый Картридж АКВАБРАЙТ для механической очистки воды ПП-10 М-20 ББ, шт","Картридж из спеченного полипропилена АКВАБРАЙТ ПП-10М-20ББ"],"ПП-20 М":["Полипропиленовый Картридж АКВАБРАЙТ для механической очистки воды ПП-20 М, шт","Картридж из спеченного полипропилена АКВАБРАЙТ ПП-20М"],"ПП-20 М-10 ББ":["Полипропиленовый Картридж АКВАБРАЙТ для механической очистки воды ПП-20 М-10 ББ, шт","Картридж из спеченного полипропилена АКВАБРАЙТ ПП-20М-10ББ"],"ПП-20 М-20 ББ":["Полипропиленовый Картридж АКВАБРАЙТ для механической очистки воды ПП-20 М-20 ББ, шт","Картридж из спеченного полипропилена АКВАБРАЙТ ПП-20М-20ББ"],"ПП-5 М":["Полипропиленовый Картридж АКВАБРАЙТ для механической очистки воды ПП-5 М, шт","Картридж из спеченного полипропилена АКВАБРАЙТ ПП-5М"],"ПП-5 М-10 ББ":["Полипропиленовый Картридж АКВАБРАЙТ для механической очистки воды ПП-5 М-10 ББ, шт","Картридж из спеченного полипропилена АКВАБРАЙТ ПП-5М-10ББ"],"ПП-5 М-20 ББ":["Полипропиленовый Картридж АКВАБРАЙТ для механической очистки воды ПП-5 М-20 ББ, шт","Картридж из спеченного полипропилена АКВАБРАЙТ ПП-5М-20ББ"]};
 products=products.map(p=>{
  const code=String(p.sku||'').toUpperCase();
  const dimensions=p.brand==='VALTEC'&&(p.catalog_category||p.category).startsWith('20.')&&Object.hasOwn(inox,code)?inox[code]:null;
  if(dimensions){
   const [diameter,thread,gender,official]=dimensions;
   const filters=[...(p.filters||[])];
   filters[0]='Нержавеющая сталь';
   if(diameter)filters[1]=diameter;
   if(thread)filters[3]=thread;
   if(gender)filters[24]=gender;
   p={...p,catalog_category:p.catalog_category||p.category,category:'21. Системы из нержавеющей стали',filters};
   if(official) p={...p,official_name:official,official_name_source:'https://valtec.ru/document/technical/VT.INOX-PRESS-0526.pdf#page=5',
    technical_specs:{...p.technical_specs,connection_sizes:'88,9 × 42 мм'}};
  }
  const aquaName=p.brand==='АКВАБРАЙТ'&&Object.hasOwn(aquaNames,p.sku)?aquaNames[p.sku]:null;
  if(aquaName&&p.name===aquaName[0])p={...p,official_name:aquaName[1],official_name_source:'https://aquabright.ru/ru/produktsiya/kartridzhi/pp'};
  const guide=Object.hasOwn(guides,p.sku)?guides[p.sku]:null;
  if(guide&&p.name===guide.source&&p.unit===guide.unit&&p.brand===guide.brand)p={...p,guide};
  // A SKU may represent several sizes, even within a brand.
  const table=Object.hasOwn(photos,p.sku)?photos[p.sku]:null;
  const entry=table&&Object.hasOwn(table,p.name)?table[p.name]:null;
  if(entry&&entry[0]===p.brand){
   const [,image,source,caption]=entry;
   return {...p,image,image_source_url:source,image_scope:'series',image_caption:caption};
  }
  const byName=Object.hasOwn(extra,p.sku)?extra[p.sku]:null;
  const photo=byName&&Object.hasOwn(byName,p.name)?byName[p.name]:null;
  return !p.image&&Array.isArray(photo)?{...p,image:photo[0],image_caption:photo[1],image_scope:photo[2],image_source_url:photo[3]}:p;
 });
 products=applyReviewed(products,await reviewedContent);
 // Official manufacturer verification: original SKU and commercial data remain unchanged.
 const verification=await officialVerification;
 if(verification?.items)products=products.map(p=>{
  const variants=Object.hasOwn(verification.items,p.sku)?verification.items[p.sku]:null;
  const entry=Array.isArray(variants)?variants.find(v=>v.original_name===p.name&&v.original_brand===p.brand&&v.category===(p.catalog_category||p.category)&&v.unit===p.unit):null;
  if(!entry)return p;
  const updated={...p};
  if(entry.brand)updated.brand=entry.brand;
  // Keep the source category as the stable URL, favorites and cart identity.
  if(entry.supplemental_specs && entry.manufacturer_sku===p.sku){
   updated.catalog_category=p.catalog_category||p.category;
   updated.category=entry.display_category;
   if(entry.description)updated.description=entry.description;
   updated.technical_specs={...p.technical_specs,...entry.supplemental_specs};
   updated.official_name_source=entry.manufacturer_url;
   updated.name_verification=entry.match;
  }
  if(entry.verified_specs && entry.manufacturer_sku===p.sku){
   updated.catalog_category=p.catalog_category||p.category;
   updated.category=entry.display_category;
   updated.description=entry.description;
   updated.technical_specs={...entry.verified_specs};
   for(const key of ['compatible_pipe','fitting_type','nominal_diameter_dn']){
    if(p.technical_specs?.[key])updated.technical_specs[key]=p.technical_specs[key];
   }
   updated.official_name_source=entry.manufacturer_url;
   updated.name_verification=entry.match;
   const size=entry.verified_specs.dimensions_from_name;
   const filters=[...(p.filters||[])];
   if(entry.verified_specs.material)filters[0]=entry.verified_specs.material;
   const threads=size.match(/(?:\d+\s+)?\d+\/\d+["″]|\d+["″]/g);
   if(threads)filters[3]=[...new Set(threads)];
   updated.filters=filters;
   updated.verifiedFilters=true;
  }
  if(entry.official_name){
   updated.official_name=entry.official_name;
   if(p.guide)updated.guide={...p.guide,title:entry.official_name};
  }
  if(entry.manufacturer_url)updated.manufacturer_url=entry.manufacturer_url;
  if(entry.image){
   if(p.image&&p.image!==entry.image)updated.image_fallback=p.image;
   updated.image=entry.image;
   updated.image_source_url=entry.manufacturer_url;
   updated.image_scope=entry.image_scope;
   updated.image_caption=entry.image_caption;
  }
  return updated;
 });
 products=products.filter(publicProduct).map(reviewVariants);
 const verified=await verifiedPhotos;
 products=products.map(p=>{
  const match=verified[p.sku];
  // Require the reviewed image too, so a later manual replacement wins.
  if(!Array.isArray(match)||match[0]!==p.brand||match[1]!==p.image||!/^[a-f0-9]{64}\.(?:jpg|png|webp)$/.test(match[2]))return p;
  return {...p,image:'/assets/catalog-cache/'+match[2],image_fallback:p.image,
   image_source_url:match[3],image_scope:'series',
   image_caption:'Фото серии. Размер и исполнение уточняйте по артикулу '+p.sku+'.'};
 });
 const cache=await photoCache;
 products=products.map(p=>{
  const hit=cache[p.image];
  if(!hit||!/^\/assets\/catalog-cache\/[a-f0-9]{64}\.(?:jpg|png|webp)$/.test(hit.path)||!(hit.width>=180&&hit.height>=180))return p;
  return {...p,image_fallback:p.image_fallback||p.image,image:hit.path};
 });
 if(!products.some(p=>p.brand==='KALDE'))return products;
 const names=await (kaldeNames??fetch('/assets/kalde-names-v1.json?v=20261220-names-2',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).catch(()=>({})));
 return products.map(p=>{
  const entry=Object.hasOwn(names,p.sku)?names[p.sku]:null;
  return p.brand==='KALDE'&&Array.isArray(entry)&&entry[0]===p.name
   ? {...p,official_name:entry[1],official_name_source:entry[2],...(p.guide?{guide:{...p.guide,title:entry[1]}}:{})}:p;
 });
}).then(resolvePublicOffers);
})();
window.tdPick=(host,p,url)=>{
 const key=JSON.stringify([p.sku,p.name,p.catalog_category||p.category]);
 const row=document.createElement('div');
 row.className='td-picks';
 for(const [id,title] of [['favorites','Избранное'],['compare','Сравнение']]){
  const button=document.createElement('button');
  button.type='button';
  const read=()=>JSON.parse(localStorage.getItem('td-'+id)||'[]');
  function refresh(){
   const active=read().some(x=>x.key===key);
   button.textContent=(active?'✓ ':'+ ')+title;
   button.setAttribute('aria-pressed',active);
  }
  button.onclick=()=>{
   let list=read();
   if(list.some(x=>x.key===key))list=list.filter(x=>x.key!==key);
   else {
    if(id==='compare'&&list.length>=4)return alert('Можно сравнить до четырёх товаров. Уберите один из списка.');
    list.push({key,url});
   }
   localStorage.setItem('td-'+id,JSON.stringify(list));
   refresh();
  };
  refresh();
  row.append(button);
 }
 host.append(row);
};
// Shared by the fast catalog, individual product pages and the comparison table.
(()=>{
 if(typeof document.createElement!=='function')return;
 const demo=document.body.hasAttribute('data-stock-demo');
 const key=p=>JSON.stringify([p.sku||'',p.name||'',p.catalog_category||p.category||'']);
 const element=(tag,cls,text)=>{
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text!=null)el.textContent=text;
  return el;
 };
 const titles=['Материал','Диаметр, мм','Номинальное давление PN','Присоединительный размер','Мощность, кВт','Количество контуров','Установка котла','Армирование','Тип панели','Высота радиатора, мм','Длина радиатора, мм','Количество секций','Подключение радиатора','Напор, м','Расход, л/мин','Исполнение насоса','Резьба крана','Рукоятка','Форма крана','Количество выходов','Оснащение коллектора','Вход коллектора','Система труб','Соединение фитинга','Резьба фитинга','Первый размер фитинга, мм','Разъёмное соединение','Система канализации','Объём, л'];
 const short=['','Ø ','','','','Контуров: ','','Армирование: ','Тип ','Высота ','Длина ','Секций: ','','','','','','','','Выходов: ','','Вход: ','','','','Размер: '];
 const units={1:' мм',4:' кВт',9:' мм',10:' мм',13:' м',14:' л/мин',25:' мм',28:' л'};
 const facts=p=>{
  if(p.guide?.fields&&p.category.startsWith('03.')){
   return Object.entries(p.guide.fields).filter(([k])=>k!=='Цвет').map(([label,value])=>({
    label,value,text:(label==='Основная линия'?'Линия ':label==='Ответвление'?'Отвод ':label==='Диаметр'?'Ø ':'')+value
   }));
  }
  const result=[];
  for(const i of [1,25,3,16,24,2,26,27,28,4,5,6,8,9,10,11,12,13,14,15,17,18,19,20,21,7,23,22,0]){
   const value=[].concat(p.filters?.[i]??[]).join(' / ');
   if(!value||result.some(f=>f.value===value&&[0,22].includes(i)))continue;
   result.push({i,value,label:titles[i],text:(short[i]||'')+value+(units[i]||'')});
  }
  return result;
 };
 const price=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
 const money=n=>price.format(n/100)+' ₽';
 const cost=p=>p.price>0?Math.round(p.price*100):0;
 const read=()=>JSON.parse(localStorage.getItem('td-cart')||'[]');
 function adjust(entries,source){
  const cart=read();
  for(const [p,amount] of entries){
   const id=key(p);
   const item=cart.find(x=>x.key===id);
   const quantity=Number(item?.quantity||0)+amount;
   if(!Number.isSafeInteger(quantity)||quantity<0||quantity>2147483647)return false;
   if(item)item.quantity=quantity;
   else if(quantity)cart.push({key:id,sku:p.sku,name:p.official_name||p.name,unit:p.unit||'шт.',category:p.category,quantity});
  }
  localStorage.setItem('td-cart',JSON.stringify(cart.filter(x=>x.quantity>0)));
  if(source)window.tdStats?.added(entries.filter(([,qty])=>qty>0).map(([p])=>key(p)),source);
  window.dispatchEvent(new Event('td-update'));
  return true;
 }
 function quantity(p){
  const field=element('input');
  field.type='number';field.min='1';field.max='2147483647';field.required=true;field.value='1';
  field.inputMode='numeric';field.setAttribute('aria-label','Количество '+p.sku+', '+(p.unit||'шт.'));
  return field;
 }
 const balances=new Map();
 function stockInfo(p,n=1){
  const qty=balances.get(key(p));
  if(!demo&&p.offerAvailability==='many')return ['ok','В наличии: много'];
  if(!demo&&p.offerAvailability==='available'){
   const amount=price.format(p.offerStock)+' '+p.unit;
   return n>p.offerStock?['short','На складе '+amount+' · Не хватает '+price.format(n-p.offerStock)+' '+p.unit]:['ok','В наличии: '+amount];
  }
  if(!demo&&p.offerAvailability==='out')return ['out','Нет в наличии'];
  if(qty==null)return ['unknown','Наличие уточняется'];
  if(!qty)return ['out','Нет в наличии · демо'];
  return [qty>=n?'ok':'short',(qty>=n?'На складе ':'Доступно только ')+qty+' '+p.unit+' · демо'];
 }
 function stockBadge(p){
  const el=element('span','td-balance');
  if(!demo&&p.offerDate)el.title='Данные склада на '+p.offerDate.split('-').reverse().join('.');
  el.update=(n=1)=>{
   const [state,text]=stockInfo(p,n);
   el.dataset.state=state;el.textContent=text;
  };
  el.update();return el;
 }
 const ready=demo?fetch('/demo/catalog-stock',{cache:'no-store'}).then(r=>r.json()).then(data=>{
  if(data.demo===true)for(const [id,n] of Object.entries(data.balances))balances.set(id,n);
 }).catch(()=>{}):Promise.resolve();
 function showPhoto(img,p,caption){
  const dialog=element('dialog','td-photo-dialog');
  dialog.setAttribute('aria-label','Фото товара, артикул '+p.sku);
  const title=element('strong','',p.official_name||p.guide?.title||p.name);
  const bar=element('div','td-photo-bar');
  const close=element('button','','Закрыть ×');close.type='button';
  close.onclick=()=>dialog.close();
  bar.append(element('span','','Арт. '+p.sku),close);
  const area=element('div','td-photo-area');
  const large=img.cloneNode();
  large.loading='eager';
  if(img.dataset.fullPhoto){
   const preview=img.src;
   large.onerror=()=>{large.onerror=null;large.src=preview};
   large.src=img.dataset.fullPhoto;
  }
  area.append(large);
  const zoom=element('button','','Увеличить ×2');zoom.type='button';
  zoom.setAttribute('aria-pressed','false');
  function toggle(){
   const on=area.classList.toggle('magnified');
   zoom.textContent=on?'Целиком':'Увеличить ×2';
   zoom.setAttribute('aria-pressed',String(on));
   area.scrollLeft=(area.scrollWidth-area.clientWidth)/2;
   area.scrollTop=(area.scrollHeight-area.clientHeight)/2;
  }
  zoom.onclick=toggle;large.onclick=toggle;
  const bottom=element('div','td-photo-bar');
  bottom.append(element('span','',caption||''),zoom);
  dialog.append(bar,title,area,bottom);
  dialog.addEventListener('click',e=>{
   if(e.target!==dialog)return;
   const r=dialog.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  });
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  document.body.append(dialog);dialog.showModal();
 }
 // Exact thumbnail → larger local copy and manufacturer source.
 const detailCopies={
  "/assets/valtec-series/VT.PICC.G_0.jpg": [
    "/assets/catalog-verified/64e9363d7dc9a34fcb447a83.jpg",
    "https://valtec.ru/image/goods/1000x1000/VT.PICC.G/VT.PICC.G_0.jpg"
  ],
  "/assets/valtec-series/VT.922993.SS_0.jpg": [
    "/assets/catalog-verified/c624bcad7f630a002573d5df.jpg",
    "https://valtec.ru/image/goods/1000x1000/VT.922993.SS/VT.922993.SS_0.jpg"
  ],
  "/assets/valtec-series/VT.922994.SS_0.jpg": [
    "/assets/catalog-verified/c624bcad7f630a002573d5df.jpg",
    "https://valtec.ru/image/goods/1000x1000/VT.922994.SS/VT.922994.SS_0.jpg"
  ],
  "/assets/catalog-verified/3a8a2193c5ff08bd2ac298c9.jpg": [
    "/assets/catalog-verified/9bf65e82ebab4c4e993603ee.jpg",
    "https://valtec.ru/image/goods/1000x1000/RKEYRUS/RKEYRUS_0.jpg"
  ],
  "/assets/catalog-verified/3731bd5ce8fb2285a225a83a.jpg": [
    "/assets/catalog-verified/89f4a7ee3aeafec4cc3b9839.jpg",
    "https://valtec.ru/image/goods/1000x1000/10000004/10000004_0.jpg"
  ],
  "/assets/catalog-verified/fa1097997e72696141e7947d.jpg": [
    "/assets/catalog-verified/fa26cc9ba0b49d91a0b67e93.jpg",
    "https://valtec.ru/image/goods/1000x1000/ST-R-8%20B/ST-R-8%20B_0.jpg"
  ]
};
 function photo(p,host,detail=false){
  function fallback(){
   const note=element('span','photo-fallback');
   note.append(element('span','','Фото уточняется'));
   if(detail){
    const request=element('a','ask-photo','Запросить фото');
    const subject='Фото товара · '+p.sku;
    const body='Здравствуйте! Пришлите, пожалуйста, фото товара '+(p.official_name||p.guide?.title||p.name)+' (арт. '+p.sku+').';
    request.href='mailto:technodom.pro@bk.ru?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
    note.append(request);
   }
   host.replaceChildren(note);
  }
  if(!p.image||!(p.image.startsWith('https://')||p.image.startsWith('http://')||/^\/assets\/(?:valtec-series\/[A-Za-z0-9._-]+\.jpg|catalog-cache\/[a-f0-9]{64}\.(?:jpg|png|webp)|catalog-kalde\/kalde-\d+\.(?:jpg|png)|catalog-rommer\/(?:compact|ventil)\.png|catalog-rtp\/rtp-\d+\.jpg|catalog-mvi\/mvi-\d+\.jpg|catalog-valtec\/valtec-(?:tech-)?\d+\.jpg|catalog-proaqua\/proaqua-(?:(?:37360|35609|35610)-)?\d+\.jpg|catalog-dendor\/dendor-(?:47gv|017w|010c|012f|kms|021y)\.jpg|catalog-aq\/aq-\d+(?:-\d+){1,4}\.jpg|catalog-jem\/jem-\d+(?:-\d+){1,4}\.jpg|catalog-al\/al-\d+(?:-\d+){1,4}\.jpg|catalog-en\/en-\d+(?:-\d+){1,4}\.jpg|catalog-unio\/unio-\d+-\d+\.jpg|catalog-reonp?\/reonp?-\d+(?:-\d+){1,4}\.jpg|catalog-stil\/stil-[67]-\d+\.jpg|catalog-je(?:price)?\/je(?:price)?-\d+-\d+\.jpg|catalog-westp?\/westp?-\d+-\d+\.jpg|catalog-vprice\/vp-\d+-\d+\.jpg|catalog-rtpweb\/rtp-\d+\.jpg|catalog-mviweb\/mvi-[a-z0-9-]+\.jpg|catalog-verified\/[a-f0-9]{24}\.(?:jpg|svg)|catalog-decast\/decast-\d+-\d+\.jpg)$/.test(p.image)))return fallback();
  const img=element('img');
  const thread=p.guide?.fields?.['Размер резьбы'];
  let caption=p.image_scope!=='series'?'':thread
   ?'Фото серии. Размер на фото может отличаться. Выбрано '+thread+'.'
   :(p.image_caption||'Фото серии производителя. Исполнение может отличаться.');
  img.alt=(p.official_name||p.guide?.title||p.name);
  img.loading=detail?'eager':'lazy';img.decoding='async';img.referrerPolicy='no-referrer';
  // Keep thumbnails in lists. Only change the size segment of the same manufacturer's file.
  const sources=[];
  if(detail&&Object.hasOwn(detailCopies,p.image))sources.push(detailCopies[p.image][0]);
  if(detail&&p.image.startsWith('https://valtec.ru/image/goods/400x400/')){
   sources.push(p.image.replace('/400x400/','/1000x1000/'));
  }
  if(detail&&p.image.startsWith('https://www.mvi-rus.ru/upload/resize_cache/iblock/')&&p.image.includes('/220_200_1/')){
   sources.push(p.image.replace('/220_200_1/','/1200_1200_140cd750bba9870f18aada2478b24840a/'));
   sources.push(p.image.replace('/resize_cache/','/').replace('/220_200_1/','/'));
  }
  sources.push(p.image);
  img.onerror=()=>{
   if(sources.length){img.src=sources.shift();return}
   delete img.dataset.fullPhoto;
   const previous=p.image_fallback;
   if(previous&&previous!==p.image&&(/^(https?:\/\/|\/assets\/)/.test(previous))){
    if(!caption&&previous.startsWith('/assets/')&&!p.image.startsWith('/assets/catalog-cache/')){
     caption='Фото серии. Исполнение и размер могут отличаться.';
     host.append(element('small','product-photo-caption',detail?caption:'Фото серии'));
    }
    img.onerror=fallback;img.src=previous;return;
   }
   fallback();
  };
  if(detail&&typeof HTMLDialogElement!=='undefined'&&HTMLDialogElement.prototype.showModal){
   const open=element('button','td-open-photo');
   open.type='button';open.setAttribute('aria-label','Увеличить фото товара '+p.sku);
   open.append(img,element('span','','⤢'));
   open.onclick=()=>{if(img.naturalWidth)showPhoto(img,p,caption)};
   host.append(open);
  }else host.append(img);
  if(caption)host.append(element('small','product-photo-caption',detail?caption:'Фото серии'));
  // Match a measured derivative exactly. Never infer a different product from its SKU.
  if(detail&&/^https:\/\/(?:www\.fwater\.ru|rtp\.ru|indigorus\.ru|slt-aqua\.ru)\/upload\/resize_cache\/iblock\//.test(p.image)){
   const start=()=>{img.src=sources.shift()};
   const timer=setTimeout(start,1500);
   fetch('/assets/detail-photo-sizes.json?v=1').then(r=>r.ok?r.json():{}).then(index=>{
    if(img.hasAttribute('src'))return;
    const size=index[p.image];
    if(!size)return;
    const [width,height,bytes]=size;
    const full=p.image.replace('/resize_cache/','/').replace(/\/\d+_\d+_[^/]+\//,'/');
    if(bytes>650000||Math.max(width,height)>2500)img.dataset.fullPhoto=full;
    else sources.unshift(full);
   }).catch(()=>{}).finally(()=>{
    clearTimeout(timer);
    if(!img.hasAttribute('src'))start();
   });
  }else img.src=sources.shift();
 }
 window.tdGoods={key,element,titles,facts,money,cost,read,adjust,quantity,stockBadge,balances,ready,photo,demo};
})();

