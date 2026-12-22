// Regression checks with both the complete catalogue and the header hint index.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { search, fittingProfile, alternativeProfile } from '../assets/find.mjs';
const json=path=>JSON.parse(readFileSync(new URL('../'+path,import.meta.url),'utf8'));
const {keys,rows}=json('assets/fast/list.json');
const catalog=rows.map(row=>Object.fromEntries(keys.map((k,i)=>[k,row[i]])));
const hints=json('assets/fast/hints.json').map(([sku,name,official_name,brand,category,price,unit,filters,url,image])=>({sku,name,official_name,brand,category,price,unit,filters,url,image}));
for(const [label,products] of [['catalog',catalog],['hints',hints]]){
 const q=text=>search(products,text);
 for(const pair of [['циркуляционные насосы','насос циркуляционный'],['дренажные насосы','дренажный насос'],['скважинные насосы','насос для скважины'],['насосные станции','насосная станция']]){
  const result=q(pair[0]);
  assert(result.length&&result.every(p=>!/^поплавок|^оголовок|^скважинный адаптер/i.test(p.name)));
  assert.deepEqual(result.map(p=>p.sku),q(pair[1]).map(p=>p.sku));
 }
 const collectors=q('коллектор для теплого пола');
 assert(collectors.length&&collectors.every(p=>p.category.startsWith('07.')&&/коллектор/i.test(p.name)));
 const straight=q('муфты ппр 20');
 assert.equal(fittingProfile(straight[0]),'муфта · ППР · 20 мм');
 const fit=name=>fittingProfile({category:'01. PPR',unit:'шт',name});
 for(const name of ['Муфта комб. ВР 20 x 1/2','Муфта 20 х 25','Муфта разъемная 20','УголPPR вн/нар20х90'])assert.equal(fit(name),'');
 assert.notEqual(fit('Уголок 90 град. 20 PRO-AQUA, шт'),fit('Уголок 45 град. 20 PRO-AQUA, шт'));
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

const similar=(category,name,filters=[],unit='шт')=>alternativeProfile({category,name,filters,unit});
const valveFilters={3:['1/2"'],16:'ВР/ВР',17:'Рычаг'};
assert.ok(similar('05','Кран шаровой 1/2"',valveFilters));
for(const variant of ['газовый','угловой','с фильтром','для датчика','со сгоном','2']){
 assert.equal(similar('05','Кран шаровой '+variant+' 1/2"',valveFilters),'');
}
assert.equal(similar('06','VT.130 Тройник вн.р. 1,1/2" никель'),'тройник · 1 1/2" · ВР/ВР/ВР');
assert.equal(similar('06','VT.130 Тройник вн.р. 1/2"х1/2"х3/4"'),'');
const radiator='Радиатор алюминиевый 500/80 10 секций';
assert.ok(similar('04',radiator,{11:10}));
assert.equal(similar('04',radiator+' VDR',{11:10}),'');
assert.equal(similar('04',radiator,{11:8}),'');
const pipeProfile=wall=>similar('01','Труба PN-20 20х'+wall+'мм',{0:'Полипропилен',1:20,2:'PN 20'},'м');
assert.ok(pipeProfile('2,8'));
assert.notEqual(pipeProfile('2,8'),pipeProfile('3,4'));
