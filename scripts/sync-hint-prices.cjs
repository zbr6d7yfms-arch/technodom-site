// Run from the repository root. Check by default, pass --write to refresh prices only.
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const {identity}=require('./product-seo-core.cjs');
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const hintsPath='assets/fast/hints.json';
const routes=JSON.parse(fs.readFileSync('assets/seo-routes.js','utf8').trim().replace(/^window\.TD_SEO_ROUTES\s*=\s*/,'').replace(/;$/,''));
const runtime=fs.readFileSync('assets/catalog-data.js','utf8');

async function load(detail){
 const selector=detail?'[data-product]':'[data-catalog]';
 const document={querySelector:s=>s===selector?{dataset:{}}:null};
 const window={},errors=[];
 const fetch=async url=>{
  const file=new URL(url,'https://www.technodom.pro').pathname.slice(1);
  try{
   // Load all detail buckets together, through the same overlays as a single card.
   const data=detail&&/^assets\/fast\/\d+\.json$/.test(file)
    ?Array.from({length:128},(_,i)=>read('assets/fast/'+i+'.json')).flat():read(file);
   return {ok:true,json:async()=>data};
  }catch(e){errors.push(file);throw e}
 };
 vm.runInNewContext(runtime,{document,window,fetch,location:{search:''},URLSearchParams,console});
 // Enable browser-only offer snapshots after synchronous UI setup is skipped.
 document.createElement=()=>{};
 const products=await window.TD_PRODUCTS_PROMISE;
 assert.equal(errors.length,0,'Missing or invalid data: '+errors.join(', '));
 const byRoute=new Map();
 for(const p of products){
  const route=routes[identity(p)];
  assert.ok(route&&!byRoute.has(route),'Missing or duplicate route: '+p.sku);
  byRoute.set(route,p);
 }
 return byRoute;
}

(async()=>{
 const list=await load(false),cards=await load(true),hints=read(hintsPath);
 assert.ok(list.size>0);
 assert.equal(hints.length,list.size);
 assert.equal(cards.size,list.size);
 const seen=new Set();
 let changes=0;
 for(const row of hints){
  const [sku,name,,,,price,unit,,url]=row;
  const card=cards.get(url),p=list.get(url);
  assert.ok(p&&card&&!seen.has(url),'Unmatched or duplicate hint: '+url);
  seen.add(url);
  for(const entry of [card,p]){
   assert.deepEqual([entry.sku,entry.name,entry.unit],[sku,name,unit],url);
   assert.equal(entry.price,card.price,'Catalog/card price mismatch: '+url);
  }
  if(price===card.price)continue;
  assert.ok((Number.isFinite(card.price)&&card.price>0)||(card.price===null&&card.priceWarning),'Invalid replacement: '+url);
  row[5]=card.price;
  changes++;
 }
 console.log('Products:',list.size,'Hint price differences:',changes);
 if(!changes)return;
 if(!process.argv.includes('--write'))throw Error('Run node scripts/sync-hint-prices.cjs --write');
 fs.writeFileSync(hintsPath,JSON.stringify(hints));
})().catch(error=>{console.error(error);process.exitCode=1});
