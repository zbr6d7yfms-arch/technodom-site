// Regression checks with both the complete catalogue and the header hint index.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { search } from '../assets/find.mjs';
const json=path=>JSON.parse(readFileSync(new URL('../'+path,import.meta.url),'utf8'));
const {keys,rows}=json('assets/fast/list.json');
const catalog=rows.map(row=>Object.fromEntries(keys.map((k,i)=>[k,row[i]])));
const hints=json('assets/fast/hints.json').map(([sku,name,official_name,brand,category,price,unit,filters,url,image])=>({sku,name,official_name,brand,category,price,unit,filters,url,image}));
for(const [label,products] of [['catalog',catalog],['hints',hints]]){
 const q=text=>search(products,text);
 const valves=q('кран американский 1/2');
 assert(valves.length>=10,label+': union valve');
 assert(valves.every(p=>/кран/i.test(p.name)&&!p.name.includes('11/2')&&!/незамерз/i.test(p.name)),label+': size and valve type');
 assert.equal(q('кран с американкой 1/2').length,valves.length,label+': synonym');
 const boilers=q('газовый котёл бакси');
 assert(boilers.length>=10&&boilers.every(p=>p.brand==='BAXI'),label+': Russian brand');
 const ld=q('кран лд 1/2');
 assert(ld.length&&ld.every(p=>p.brand==='LD'),label+': exact brand, not KALDE');
 assert.deepEqual(q('PA16108G').map(p=>p.sku),['PA16108G'],label+': exact SKU');
 assert.equal(q('радиатор 22/500/1000').length,2,label+': radiator sizes');
 assert(q('труба 20х3,4 PN20').some(p=>p.sku==='PA10008'),label+': pipe dimensions');
 for(const term of ['насос для дачи','фильтр под мойку','кран для стиральной машины','сифон для раковины','радиатор для квартиры']){
  assert(q(term).length,label+': '+term);
 }
 assert.deepEqual(q('кран шаровй').map(p=>p.sku),q('кран шаровой').map(p=>p.sku));
 assert.equal(q('VT.161.N.80').length,0);
 assert.equal(q('VTm.281.PN.001615').length,2);
 console.log(label+': all checks passed');
}
