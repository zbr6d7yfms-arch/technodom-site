// Run from the repository root: node scripts/test-commercial-integrity.cjs
// Tests public catalog/detail prices, conflict handling and dated warehouse stock.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const runtime=fs.readFileSync('assets/catalog-data.js','utf8');
const read=path=>JSON.parse(fs.readFileSync(path,'utf8'));
const offersPath='assets/catalog-offers-20261221.json',snapshot=read(offersPath);
const key=p=>JSON.stringify([p.sku,p.name,p.catalog_category||p.category]);
const guarded=new Set(['VT.1550.UCZ.220','VTm.281.PN.001615','VTc.594.EMNX.0705']);
async function load(sku='',day=snapshot.date,override={}){
 const window={},document={querySelector:s=>s===(sku?'[data-product]':'[data-catalog]')?{dataset:sku?{sku}:{group:'all'}}:null};
 const fetch=async url=>{
  const path=new URL(url,'https://www.technodom.pro').pathname.slice(1);
  const data=Object.hasOwn(override,path)?override[path]:read(path);
  return {ok:true,json:async()=>data};
 };
 class FixedDate extends Date{static now(){return Date.parse(day+'T12:00:00Z')}}
 vm.runInNewContext(runtime,{window,document,fetch,location:{search:''},URLSearchParams,console,Date:FixedDate});
 // Skip DOM UI setup, but run the same commercial snapshots as a browser.
 document.createElement=()=>({});
 return {rows:await window.TD_PRODUCTS_PROMISE,window};
}
(async()=>{
 const {rows,window}=await load(),by=new Map(rows.map(p=>[key(p),p]));
 assert.equal(by.size,rows.length,'Product identities must be unique');
 for(const p of rows){
  if(p.brand==='VALTEC'&&guarded.has(p.sku)||p.brand==='BAXI'&&p.sku==='7813724'&&/\b1\.31F\b/i.test(p.name)){
   assert.equal(p.price,null);assert.ok(p.priceWarning);
  }
  if(p.offerAvailability==='available')assert.ok(Number.isFinite(p.offerStock)&&p.offerStock>0);
 }
 for(const sku of [...guarded,'7813724','PA11008','VT.214.N.04']){
  const detail=(await load(sku)).rows.filter(p=>p.sku===sku);
  assert.ok(detail.length,'Missing product detail '+sku);
  for(const p of detail){
   const list=by.get(key(p));assert.ok(list,'Missing listing '+sku);
   assert.equal(p.price,list.price);assert.equal(p.priceWarning,list.priceWarning);assert.equal(p.offerStock,list.offerStock);
  }
 }
 const parts=Object.values(read('assets/fast/choices.json').parts);
 for(const p of await window.tdResolveOffers(parts)){
  assert.ok(by.has(key(p)),'Missing accessory '+p.sku);
  assert.equal(p.price,by.get(key(p)).price,'Accessory price diverges: '+p.sku);
 }
 const pastDate=new Date(Date.parse(snapshot.date+'T00:00:00Z')+2*86400000).toISOString().slice(0,10);
 const stale=(await load('',pastDate)).rows;
 assert.ok(stale.every(p=>!['available','out'].includes(p.offerAvailability)),'Stale numeric stock survived');
 const sku='PA11008';
 if(snapshot.items[sku]?.length===1){
  const modified=JSON.parse(JSON.stringify(snapshot)),entry=modified.items[sku][0];
  modified.items[sku].push([...entry.slice(0,3),123456789,0]);
  const conflict=(await load('',snapshot.date,{[offersPath]:modified})).rows.find(p=>p.sku===sku);
  assert.ok(conflict);assert.equal(conflict.price,null);assert.equal(conflict.offerAvailability,null);assert.ok(conflict.priceWarning);
 }
 console.log('Commercial integrity passed:',rows.length,'catalog cards,',parts.length,'accessories');
})().catch(err=>{console.error(err);process.exitCode=1});
