const fs=require('node:fs');
const {keys,rows}=require('../assets/fast/list.json');
const logos=require('../assets/makers/sources.json');
const counts=new Map();
for(const row of rows){
 const name=row[keys.indexOf('brand')];
 if(name&&name!=='Бренд не указан')counts.set(name,1+(counts.get(name)||0));
}
function escape(s){return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')}
function card([name,count]){
 const logo=logos[name];
 const image=logo?.src?'<img loading="lazy" decoding="async" alt="" src="'+escape(logo.src)+'">':'';
 const remote=logo?.remote?' data-maker-src="'+escape(logo.remote)+'"':'';
 const note=logo?.manufacturer?'<em>Производитель '+escape(logo.manufacturer)+'</em>':'';
 const unit=count%10===1&&count%100!==11?'товар':count%10>=2&&count%10<=4&&!(count%100>=12&&count%100<=14)?'товара':'товаров';
 return '<a class="maker" href="/catalog/?brand='+encodeURIComponent(name)+'"><span'+remote+'>'+image+'</span><b>'+escape(name)+'</b>'+note+'<small>'+count+' '+unit+' →</small></a>';
}
for(const path of ['brands/index.html','index.html']){
 const full=path.startsWith('brands/');
 const items=[...counts].sort(([a],[b])=>a.localeCompare(b,'ru'));
 const grid='<nav class="makers" aria-label="Товары по бренду">'+items.map(card).join('')+'</nav>';
 const block=full?grid:'<div class="makers-home">'+grid+'</div>';
 const html=fs.readFileSync(path,'utf8');
 const pattern=/<div class="brand-grid">(?:<div class="brand-chip">[^<]*<\/div>)+<\/div>|<div class="makers-home"><nav class="makers".*?<\/nav><\/div>|<nav class="makers".*?<\/nav>/;
 if(!pattern.test(html))throw Error(path);
 fs.writeFileSync(path,html.replace(pattern,()=>block));
}
