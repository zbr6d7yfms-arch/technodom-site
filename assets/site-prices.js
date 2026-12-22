(()=>{
 // Cart, estimate and list imports all use the same public products as catalogue cards.
 let pending,loadCatalogue;
 function products(){
  if(window.TD_PRODUCTS_PROMISE)return window.TD_PRODUCTS_PROMISE;
  return loadCatalogue??=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src='/assets/catalog-data.js?v=20261223-stock-freshness';
   script.onload=()=>window.TD_PRODUCTS_PROMISE?window.TD_PRODUCTS_PROMISE.then(resolve,reject):reject(Error('catalog'));
   script.onerror=()=>reject(Error('catalog'));
   document.head.append(script);
  }).catch(e=>{loadCatalogue=null;throw e});
 }
 const retired=/(?:^|[^\p{L}])(?:meer[\s-]*plast|мир[\s-]*пласт|кросс|kross|cross)(?=$|[^\p{L}])/iu;
 const retiredSku=new Set(["52410-07R.-2","52410-01R","52410-02R","52410-03R","52410-04R","52410-05R","52410-06R","52410-07R","52410-07R.-1","120562.-1","120563","120564","120565"]);
 const keyOf=p=>JSON.stringify([p.sku,p.name,p.catalog_category||p.category]);
 async function read(){
  const rows=await products();
  const byKey=new Map(),legacy=new Map();
  for(const p of rows){
   const key=keyOf(p),sku=String(p.sku),sourceName=String(p.name),official=p.official_name||p.guide?.title||'',name=official||sourceName;
   const cost=Number.isFinite(p.price)&&p.price>0?Math.round(p.price*100):null;
   const url='/product/?sku='+encodeURIComponent(sku)+'&name='+encodeURIComponent(sourceName)+'&category='+encodeURIComponent(p.catalog_category||p.category);
   const item={key,sku,name,offerStock:p.offerStock,offerDate:p.offerDate,offerAvailability:p.offerAvailability,priceWarning:p.priceWarning,category:p.category,unit:p.unit||'шт.',brand:p.brand,official,sourceName,cost,url,image:p.image||'',imageFallback:p.image_fallback||''};
   if(byKey.has(key)&&byKey.get(key).cost!==cost)item.cost=null;
   byKey.set(key,item);
   for(const alias of new Set([sourceName.trim(),name.trim()])){
    const id=JSON.stringify([sku.trim(),alias]);
    legacy.set(id,legacy.has(id)&&legacy.get(id)!==item.cost?null:item.cost);
   }
  }
  // Keep old saved requests readable, but never quote a historical price for a product absent from the current public catalogue.
  try{
   const extra=await fetch('/assets/selection.json?v=2');
   if(extra.ok)for(const [sku,name,_oldCost,unit,brand,category,alias] of await extra.json()){
    if(retiredSku.has(String(sku))||[brand,name].some(x=>retired.test(String(x||''))))continue;
    const key=JSON.stringify([sku,name,category]);
    if(!byKey.has(key))byKey.set(key,{key,sku,name,cost:null,unit,brand,category,alias,official:''});
    const id=JSON.stringify([String(sku).trim(),String(name).trim()]);
    if(!legacy.has(id))legacy.set(id,null);
   }
  }catch{}
  return {byKey,legacy,products:rows};
 }
 window.sitePrices=()=>pending??=read().catch(e=>{pending=null;throw e});
})();
