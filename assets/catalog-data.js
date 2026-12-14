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
window.TD_PRODUCTS_PROMISE=Promise.all([basePromise,fetchPatches(['proaqua_verified_enrichment.json','proaqua_main_catalog_enrichment.json'])]).then(([base,patches])=>mergeProducts(base,patches));
}
})();