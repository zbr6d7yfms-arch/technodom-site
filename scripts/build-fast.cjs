// Run from the release root after regenerating the SEO catalog.
const fs=require('node:fs');
global.window={};
global.document={querySelector:()=>null};
global.location={search:''};
global.fetch=async url=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(url.slice(1).split('?')[0]))});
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
    // Keep family-specific values separate from the shared connection fields.
    const decimal=v=>Number(v.replace(',','.'));
    if(code==='04'&&/радиатор(?![а-я])/.test(name)){
      const panel=name.match(/(?:^|\s)(11|21|22|33)\/(\d{3})\/(\d{3,4})(?!\d)/);
      if(panel){f[8]=panel[1];f[9]=panel[2];f[10]=panel[3]}
      const sections=name.match(/(\d+)\s*секц/);
      if(s.sections||sections)f[11]=s.sections||Number(sections[1]);
      if(/нижнее/.test(name))f[12]='Нижнее';
      if(/боковое/.test(name))f[12]='Боковое';
      if(/стальной/.test(name))f[0]='Сталь';
      else if(/биметалл/.test(name))f[0]='Биметалл';
      else if(/алюминиев/.test(name))f[0]='Алюминий';
    }
    if(code==='19'&&/насос/.test(name)){
      const head=name.match(/напор\s*=?\s*(\d+(?:[.,]\d+)?)\s*м(?![м3])/);
      const flow=name.match(/расход\s*=?\s*(\d+(?:[.,]\d+)?)\s*(л|м3|м³)\s*\/\s*(мин|ч)/);
      if(head)f[13]=decimal(head[1]);
      if(flow)f[14]=+(decimal(flow[1])*(flow[2]==='л'?1:1000)/(flow[3]==='ч'?60:1)).toFixed(2);
      if(/погружн/.test(name))f[15]='Погружной';
      if(/поверхностн/.test(name))f[15]='Поверхностный';
    }
    if(code==='05'&&/кран шаров/.test(name)){
      const ends=name.match(/(вн|нар)\.?\s*[-/]\s*(вн|нар)\.?/);
      if(ends)f[16]=ends.slice(1).map(x=>x==='вн'?'ВР':'НР').join('/');
      else if(s.thread_connection)f[16]=s.thread_connection;
      if(/бабочк/.test(name))f[17]='Бабочка';
      else if(/рычаг/.test(name))f[17]='Рычаг';
      if(/углов/.test(name))f[18]='Угловой';
      if(/прямой/.test(name))f[18]='Прямой';
    }
    if(code==='07'&&/коллектор(?![а-я])|коллекторн(?:ый блок|ая группа)/.test(name)){
      const exits=name.match(/(\d{1,2})\s*(?:вых|отвод|контур)/);
      if(s.outlets||exits)f[19]=s.outlets||Number(exits[1]);
      if(/с расходомер|и расходомер/.test(name))f[20]='С расходомерами';
      else if(/с шаровыми кранами/.test(name))f[20]='С шаровыми кранами';
      else if(/с регул/.test(name))f[20]='С регулировкой';
      if(s.main_connection)f[21]=s.main_connection;
    }
    if(['01','02','03','21','22','27','29'].includes(code)&&/муфт|тройник|угол|отвод|крестовин|фитинг|водорозет|соединител|переходник|заглуш/.test(name)&&!/^труба|кран|клапан/.test(name)){
      if(materials[code])f[22]=materials[code];
      if(/пресс/.test(name))f[23]='Пресс';
      else if(/компресс/.test(name))f[23]='Компрессионное';
      if(/вн\.\s*р|внутренн\S* резьб|вр(?![а-я])/.test(name))f[24]='Внутренняя';
      else if(/нар\.\s*р|наружн\S* резьб|нр(?![а-я])/.test(name))f[24]='Наружная';
      const size=name.replace(/^[a-z]+\.\d+\S*\s+/,'').match(/(?:^|[\s?øдd])((?:1[0568]|2[0568]|32|40|50|63|75|90|110|125|160))(?=\s*(?:[-х×x*,]|мм|\s|$|\())/);
      if(size&&!/град|°/.test(name))f[25]=size[1];
    }
    if((code==='05'||f[22])&&!f[3]&&s.thread_sizes_from_name){
      const sizes=s.thread_sizes_from_name.filter(x=>/^(?:[1-4]|1\/2|1\/4|3\/4|3\/8|1\/8)"$/.test(x));
      if(sizes.length)f[3]=sizes;
    }
  }
  const keys='sku name official_name category catalog_category brand price unit image image_caption image_scope description filters'.split(' ');
  const buckets=Array.from({length:128},()=>[]);
  for(const p of products)buckets[window.tdBucket(String(p.sku||''))].push({...p,filters:undefined});
  buckets.forEach((rows,i)=>write(i,rows));
  write('list',{keys,rows:products.map(p=>keys.map(k=>p[k]))});
  console.log(products.length,products.filter(p=>p.image).length);
});
