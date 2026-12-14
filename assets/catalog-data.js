(()=>{
const detailPage=!!document.querySelector('[data-product]');
const params=new URLSearchParams(location.search);
const requestedSku=params.get('sku')||'';
const basePromise=fetch('/TECHNODOM_catalog_2.json',{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('catalog');return r.json()});
const fetchPatches=names=>Promise.all(names.map(name=>fetch('/'+name,{cache:'force-cache'}).then(r=>r.ok?r.json():({products:[]})).catch(()=>({products:[]}))));
const mergeProducts=(base,patches)=>{
const byKey=new Map(),bySku=new Map(),patchSkuCounts=new Map(),imageBySku=new Map(),skuCounts=new Map();
(base.products||[]).forEach(p=>{const k=String(p.sku||'');skuCounts.set(k,(skuCounts.get(k)||0)+1)});
patches.flatMap(x=>x.products||[]).forEach(p=>{const sku=String(p.sku||'');byKey.set((p.sku||'')+'::'+(p.name||''),p);bySku.set(sku,p);patchSkuCounts.set(sku,(patchSkuCounts.get(sku)||0)+1);if(p.image)imageBySku.set(sku,p.image)});
return (base.products||[]).filter(p=>p.published!==false).map(p=>{
const sku=String(p.sku||'');const exactPatch=byKey.get((p.sku||'')+'::'+(p.name||''));const uniqueSkuPatch=skuCounts.get(sku)===1&&patchSkuCounts.get(sku)===1?bySku.get(sku):null;const product={...p,...(exactPatch||uniqueSkuPatch||{})};
if(!product.image&&skuCounts.get(String(p.sku||''))===1)product.image=imageBySku.get(String(p.sku||''))||'';
if(product.brand==='MVI'&&String(product.sku||'').toUpperCase().startsWith('SS.'))product.category='21. Системы из нержавеющей стали';
return product;
});
};
if(detailPage){
window.TD_PRODUCTS_PROMISE=basePromise.then(base=>
fetch('/enrichment-index.json',{cache:'force-cache'}).then(r=>r.ok?r.json():({})).catch(()=>({})).then(index=>{
const names=[...new Set(index[requestedSku]||[])];
return fetchPatches(names).then(patches=>mergeProducts(base,patches));
})
);
}else{
const catalogRoot=document.querySelector('[data-catalog]');
const group=catalogRoot?.dataset.group||'all';
const exactCategory=catalogRoot?.dataset.category||'';
const groupFor=value=>{const c=String(value||'').trim();if(c.startsWith('03.')||c.startsWith('03 '))return'waste';if(['01','02','21','22','24','27','29'].some(x=>c.startsWith(x+'.')))return'pipes';if(c.startsWith('07.'))return'collectors';if(c.startsWith('12.'))return'water';if(c.startsWith('19.'))return'pumps';if(['11','17'].some(x=>c.startsWith(x+'.')))return'tools';if(c.startsWith('18.')||c.startsWith('20.')||['05','06','08','09','10','25'].some(x=>c.startsWith(x+'.')))return'valves';if(['04','13','16','23','26'].some(x=>c.startsWith(x+'.')))return'heating';if(c.startsWith('30.'))return'sanitary';if(c.startsWith('36.'))return'other';if(c.startsWith('14.')||c.startsWith('15.'))return'tools';return'other'};
window.TD_PRODUCTS_PROMISE=Promise.all([
basePromise,
fetch('/enrichment-index.json',{cache:'force-cache'}).then(r=>r.ok?r.json():({})).catch(()=>({}))
]).then(([base,index])=>{
const relevant=(base.products||[]).filter(p=>p.published!==false&&(exactCategory?p.category===exactCategory:(group==='all'||groupFor(p.category)===group)));
const names=[...new Set(relevant.flatMap(p=>index[String(p.sku||'')]||[]))];
return fetchPatches(names).then(patches=>mergeProducts(base,patches));
});
}
})();