// Run from the repository root. Read the same data/overlays as the storefront.
const fs=require('node:fs'),path=require('node:path');
const {refresh,identity,escape}=require('./product-seo-core.cjs');
global.window={};
global.document={querySelector:s=>s==='[data-catalog]'?{dataset:{group:'all'}}:null,getElementById:()=>null};
global.location={search:''};
global.fetch=async url=>{
 const file=new URL(url,'https://www.technodom.pro').pathname.slice(1);
 if(!fs.existsSync(file))return {ok:false,status:404};
 return {ok:true,json:async()=>JSON.parse(fs.readFileSync(file,'utf8'))};
};
require('../assets/catalog-data.js');
(async()=>{
 const products=await window.TD_PRODUCTS_PROMISE;
 const routes=JSON.parse(fs.readFileSync('assets/seo-routes.js','utf8').trim().replace(/^window\.TD_SEO_ROUTES\s*=\s*/,'').replace(/;\s*$/,''));
 if(!Array.isArray(products)||products.length<10000)throw Error('Incomplete catalog, aborting');
 const pending=[],used=new Set();
 for(const p of products){
  const route=routes[identity(p)];
  if(!route||!/^\/catalog\/[a-z0-9._%/-]+\/$/i.test(route)||route.includes('..')||used.has(route))throw Error('Missing or duplicate product route: '+p.sku);
  used.add(route);
  const file=route.slice(1)+'index.html';
  const old=fs.readFileSync(file,'utf8');
  // Never repurpose a page to a different SKU or variant.
  const unescape=s=>s.replace(/&(?:amp|quot|lt|gt|apos|#\d+|#x[0-9a-f]+);/gi,x=>({'&amp;':'&','&quot;':'"','&lt;':'<','&gt;':'>','&apos;':"'"})[x]??String.fromCodePoint(x.startsWith('&#x')?parseInt(x.slice(3,-1),16):Number(x.slice(2,-1))));
  for(const [name,value] of [['sku',p.sku],['name',p.name],['category',p.catalog_category||p.category]]){
   const match=old.match(new RegExp('data-'+name+'="([^"]*)"'));
   if(!match||unescape(match[1])!==String(value))throw Error('Product identity mismatch: '+file+' / '+name);
  }
  const next=refresh(old,p,route,fs.existsSync);
  if(next!==old)pending.push([file,next]);
 }
 // Check the entire input before changing any pages.
 for(const [file,next] of pending)fs.writeFileSync(file,next);
 const categories=['/','/catalog/','/catalog/pipes/','/catalog/waste/','/catalog/heating/','/catalog/water/','/catalog/valves/','/catalog/pumps/','/catalog/tools/','/catalog/collectors/','/brands/','/about/','/contacts/','/solutions/','/services/design/','/services/installation/','/library/'];
 categories.push(...["/catalog/termoreguliruyushchaya-armatura/","/catalog/schetchiki-vody/","/catalog/baki-rasshiritelnye-i-emkosti/","/catalog/teploizolyatsiya/","/catalog/raskhodnye-materialy/","/catalog/sistemy-napolnogo-otopleniya/","/catalog/instrument/","/catalog/promyshlennaya-armatura/","/catalog/nasosy/","/catalog/avtomatika-vozdukhootvodchiki-i-kip/","/catalog/sistemy-iz-nerzhaveyushchey-stali/","/catalog/soedinitelnye-el-ty-gebo-polsha/","/catalog/vodonagrevateli-elektricheskie/","/catalog/gazovaya-armatura/","/catalog/polotentsesushiteli-konvektory/","/catalog/napornye-truby-i-fitingi-iz-pnd/","/catalog/truby-stalnye-i-fitingi/","/catalog/polipropilenovye-truby-i-fitingi/","/catalog/metalloplastikovye-truby-i-fitingi/","/catalog/kanalizatsionnye-truby-i-fitingi/","/catalog/radiatory-i-komplektuyushchie/","/catalog/vodozapornaya-armatura/","/catalog/rezbovye-soedineniya-nikel/","/catalog/kollektornye-sistemy/","/catalog/filtry/","/catalog/obratnye-klapana/","/catalog/boiler-equipment/","/catalog/water-heaters/","/catalog/water-filters/","/catalog/water-treatment/","/catalog/flexible-connectors/","/catalog/mounting-tools/","/catalog/pipe-clamps/"]);
 categories.push(...["/brands/pro-aqua/","/brands/rtp/","/brands/valtec/","/brands/kalde/","/brands/ld/","/brands/rommer/","/brands/mvi/","/brands/slt-aqua/"]);
 const sitemap=[...categories.filter(url=>fs.existsSync(path.join(url.slice(1),'index.html'))),...used];
 fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+sitemap.map(u=>'<url><loc>https://www.technodom.pro'+escape(u)+'</loc></url>').join('\n')+'\n</urlset>\n');
 console.log('Validated products:',products.length,'Updated HTML:',pending.length,'Sitemap URLs:',sitemap.length);
})().catch(err=>{console.error(err);process.exitCode=1});
