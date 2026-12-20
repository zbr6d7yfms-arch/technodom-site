(()=>{
 let pending;
 async function read(){
  const response=await fetch('/assets/fast/list.json?v=20261220-names-2',{cache:'no-cache'});
  if(!response.ok)throw Error('catalog');
  const {keys,rows}=await response.json();
  const byKey=new Map(),legacy=new Map();
  for(const row of rows){
   const get=k=>row[keys.indexOf(k)]||'';
   const sku=get('sku'),sourceName=get('name'),category=get('category'),official=get('official_name'),name=official||sourceName;
   const key=JSON.stringify([sku,sourceName,get('catalog_category')||category]);
   const price=get('price'),cost=Number.isFinite(price)&&price>0?Math.round(price*100):null;
   const item={key,sku,name,category,unit:get('unit')||'шт.',brand:get('brand'),official,sourceName,cost};
   if(byKey.has(key)&&byKey.get(key).cost!==cost)item.cost=null;
   byKey.set(key,item);
   for(const alias of new Set([sourceName.trim(),name.trim()])){
    const id=JSON.stringify([sku.trim(),alias]);
    legacy.set(id,legacy.has(id)&&legacy.get(id)!==item.cost?null:item.cost);
   }
  }
  const extra=await fetch('/assets/selection.json?v=2');
  if(!extra.ok)throw Error('selection');
  for(const [sku,name,cost,unit,brand,category,alias] of await extra.json()){
   const key=JSON.stringify([sku,name,category]);
   const previous=byKey.get(key);
   byKey.set(key,{key,sku,name:previous?.official||name,cost,unit,brand,category,alias,official:previous?.official||''});
   legacy.set(JSON.stringify([sku,name]),cost);
  }
  return {byKey,legacy};
 }
 window.sitePrices=()=>pending??=read().catch(e=>{pending=null;throw e});
})();
