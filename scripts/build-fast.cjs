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
  for(const p of products){
    const s=p.technical_specs||{}, name=p.name.toLowerCase().replaceAll('ё','е');
    const code=p.category.slice(0,2);
    const f=p.filters=[s.material,s.diameter_mm,s.pressure_class||s.nominal_pressure,s.connection_sizes];
    if(code==='23'&&/котел/.test(name)){
      const kw=name.match(/(\d+(?:[.,]\d+)?)\s*квт/);
      if(kw)f[4]=Number(kw[1].replace(',','.'));
      if(/одноконтур|1\s*-?\s*контур/.test(name))f[5]='Одноконтурный';
      if(/двухконтур|2\s*-?\s*контур/.test(name))f[5]='Двухконтурный';
      if(/настенн/.test(name))f[6]='Настенный';
      if(/напольн/.test(name))f[6]='Напольный';
    }
    const materials={'01':'Полипропилен','02':'Металлопластик','21':'Нержавеющая сталь','27':'ПНД','29':'Сталь'};
    if(materials[code]&&/^труба\s/.test(name)){
      f[0]=materials[code];
      const size=name.replace('(?")','').match(/(\d{2,3})\s*(?:[xх×*(]\s*\d|мм|mm|-\s*\d+\s*м\.)/);
      f[1]=s.outer_diameter_mm||s.diameter_mm||Number(size?.[1])||null;
      const pn=name.match(/p[nн]\s*[-–]?\s*(\d+(?:[.,]\d+)?)/);
      f[2]=f[2]||s.nominal_pressure_class||(pn?'PN '+pn[1]:null);
      const reinforcement=s.reinforcement||name;
      if(/стекловол|\bgf\b|ppr-fb/i.test(reinforcement))f[7]='Стекловолокно';
      else if(/алюм|ppr-al|\(al\)/i.test(reinforcement))f[7]='Алюминий';
      else if(/без армир|неармир/i.test(reinforcement))f[7]='Без армирования';
    }
  }
  const keys='sku name official_name category catalog_category brand price unit image image_caption image_scope description filters'.split(' ');
  const buckets=Array.from({length:128},()=>[]);
  for(const p of products)buckets[window.tdBucket(String(p.sku||''))].push({...p,filters:undefined});
  buckets.forEach((rows,i)=>write(i,rows));
  write('list',{keys,rows:products.map(p=>keys.map(k=>p[k]))});
  console.log(products.length,products.filter(p=>p.image).length);
});
