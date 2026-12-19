// Audit the exact fast catalogue plus the same overlays used in the public UI.
// Run: node scripts/audit-catalog.cjs [--details]
// Local files are checked for presence and nonzero size. External URLs are counted
// separately; this script does not claim that remote images are available.
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const failures=[];
global.window={};
global.document={querySelector:s=>s==='[data-catalog]'?{dataset:{group:'all'}}:null};
global.location={search:''};
global.fetch=async url=>{
 const pathname=new URL(url,'https://technodom.pro').pathname;
 const target=path.resolve(root,'.'+pathname);
 if(!target.startsWith(root+path.sep))throw Error('Unexpected path: '+pathname);
 try {const data=JSON.parse(fs.readFileSync(target,'utf8'));return {ok:true,json:async()=>data}}
 catch(error){failures.push({pathname,error:String(error)});return {ok:false,json:async()=>null}}
};
require('../assets/catalog-data.js');
(async()=>{
 const products=await window.TD_PRODUCTS_PROMISE;
 const seen=new Set(),duplicates=[],bySku=new Map(),brands=new Map(),missingPhotos=[],brokenLocal=[];
 const blank=()=>({total:0,description:0,localPhoto:0,externalPhoto:0,photoMissing:0,both:0});
 const total=blank();
 const add=(stat,desc,kind)=>{stat.total++;if(desc)stat.description++;stat[kind]++;if(desc&&(kind==='localPhoto'||kind==='externalPhoto'))stat.both++};
 for(const p of products){
  const key=JSON.stringify([p.sku,p.name,p.catalog_category||p.category]);
  if(seen.has(key)){duplicates.push(key);continue} seen.add(key);
  if(!bySku.has(p.sku))bySku.set(p.sku,[]);bySku.get(p.sku).push({name:p.name,brand:p.brand});
  const desc=Boolean(String(p.guide?.summary||p.description||'').trim());
  const image=String(p.image||'');
  let kind='photoMissing';
  if(image&&!/placeholder|no[-_]?image|no[-_]?photo|default[-_]?image/i.test(image)){
   if(/^https?:\/\//i.test(image))kind='externalPhoto';
   else if(image.startsWith('/assets/')){
    const filename=path.resolve(root,'.'+image);
    try {if(filename.startsWith(root+path.sep)&&fs.statSync(filename).isFile()&&fs.statSync(filename).size>0)kind='localPhoto';else brokenLocal.push({sku:p.sku,image})}
    catch {brokenLocal.push({sku:p.sku,image})}
   }
  }
  if(kind==='photoMissing')missingPhotos.push({sku:p.sku,name:p.name,brand:p.brand});
  const brand=p.brand||'Бренд не указан';
  if(!brands.has(brand))brands.set(brand,blank());
  add(brands.get(brand),desc,kind);add(total,desc,kind);
 }
 const withPct=s=>({...s,descriptionMissing:s.total-s.description,descriptionPct:Math.round(s.description/s.total*1000)/10,photoReferencePct:Math.round((s.localPhoto+s.externalPhoto)/s.total*1000)/10,bothPct:Math.round(s.both/s.total*1000)/10});
 const report={date:new Date().toISOString(),source:'assets/fast/list.json and runtime overlays',limitations:'Presence of local files and nonempty descriptions only; remote photos and technical accuracy not independently verified.',rows:products.length,uniqueProducts:seen.size,uniqueSkus:bySku.size,duplicates:duplicates.length,duplicateSkuCount:[...bySku.values()].filter(v=>v.length>1).length,failedDataFiles:failures,total:withPct(total),brands:Object.fromEntries([...brands].sort(([a],[b])=>a.localeCompare(b,'ru')).map(([name,s])=>[name,withPct(s)])),brokenLocal};
 if(process.argv.includes('--details')){report.missingPhotos=missingPhotos;report.sharedSkus=Object.fromEntries([...bySku].filter(([,v])=>v.length>1))}
 console.log(JSON.stringify(report,null,2));
 if(failures.length||duplicates.length||brokenLocal.length)process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1});
