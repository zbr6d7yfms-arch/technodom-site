// Run from the release root after regenerating the SEO catalog.
const fs=require('node:fs');
global.window={};
global.document={querySelector:()=>null};
global.location={search:''};
global.fetch=async url=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(url.slice(1)))});
require('../assets/catalog-data.js');
window.TD_PRODUCTS_PROMISE.then(products=>{
  const dir='assets/fast';
  fs.mkdirSync(dir,{recursive:true});
  const write=(file,data)=>fs.writeFileSync(dir+'/'+file+'.json',JSON.stringify(data));
  for(const p of products){const s=p.technical_specs||{};p.filters=[s.material,s.diameter_mm,s.pressure_class||s.nominal_pressure,s.connection_sizes]};
  const keys='sku name official_name category catalog_category brand price unit image image_caption image_scope description filters'.split(' ');
  const buckets=Array.from({length:128},()=>[]);
  for(const p of products)buckets[window.tdBucket(String(p.sku||''))].push({...p,filters:undefined});
  buckets.forEach((rows,i)=>write(i,rows));
  write('list',{keys,rows:products.map(p=>keys.map(k=>p[k]))});
  console.log(products.length,products.filter(p=>p.image).length);
});
