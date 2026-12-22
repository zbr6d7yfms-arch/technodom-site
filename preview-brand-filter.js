(function(){
  const toolsBar=document.querySelector(".catalog-tools"),count=document.getElementById("productCount");
  const search=document.getElementById("productFilter"),grid=document.getElementById("productGrid");
  const more=document.getElementById("loadMore");
  if(!document.querySelector('script[data-site-search]')){
    const script=document.createElement("script");script.src="preview-site-search.js";script.dataset.siteSearch="true";document.body.appendChild(script);
  }
  if(!toolsBar||!count||!search||!grid||typeof applyFilter!=="function")return;
  const oldApplyFilter=window.applyFilter;
  const brandSelect=document.createElement("select");
  brandSelect.id="brandFilter";brandSelect.className="brand-filter";
  brandSelect.setAttribute("aria-label","Фильтр по бренду");
  brandSelect.add(new Option("Все бренды",""));toolsBar.insertBefore(brandSelect,count);

  function makeCard(p){
    const card=document.createElement("article");card.className="product-card";
    const media=document.createElement("div");media.className="product-media";
    const url=String(p.image||"").trim();
    if(/^https?:\/\//i.test(url)||/^(\.\/|\/)/.test(url)){
      const img=document.createElement("img");img.src=url;img.alt=p.name||"Фотография товара";img.loading="lazy";
      img.onerror=()=>{media.replaceChildren();const ph=document.createElement("span");ph.className="product-placeholder";ph.textContent="Фотография уточняется";media.append(ph);};
      media.append(img);
    }else{const ph=document.createElement("span");ph.className="product-placeholder";ph.textContent="Фотография уточняется";media.append(ph);}
    const sku=document.createElement("span");sku.className="product-sku";sku.textContent="АРТИКУЛ: "+(p.sku||"—");
    const title=document.createElement("h3");title.textContent=p.name||"Наименование уточняется";
    const desc=document.createElement("p");desc.className="product-description";
    desc.textContent=String(p.description||"").trim()||"Описание будет добавлено после сверки с производителем.";
    card.append(media,sku,title,desc);return card;
  }
  window.renderProducts=function(){
    grid.replaceChildren();
    filteredProducts.slice(0,visibleCount).forEach(p=>grid.append(makeCard(p)));
    count.textContent="Найдено товаров: "+filteredProducts.length;
    if(more)more.hidden=visibleCount>=filteredProducts.length;
  };
  let brandsReady=false;
  function populateBrands(){
    const brands=[...new Set(allProducts.map(p=>String(p.brand||"").trim()).filter(b=>b&&b!=="Бренд не указан"))].sort((a,b)=>a.localeCompare(b,"ru"));
    const selected=brandSelect.value;brandSelect.replaceChildren(new Option("Все бренды",""));
    brands.forEach(b=>brandSelect.add(new Option(b,b)));if(brands.includes(selected))brandSelect.value=selected;
  }
  function applyCombinedFilter(){
    if(!brandsReady&&allProducts.length){populateBrands();brandsReady=true;}
    const q=search.value.trim().toLocaleLowerCase("ru"),brand=brandSelect.value;
    filteredProducts=allProducts.filter(p=>{
      const b=String(p.brand||"").trim();
      return (!brand||b===brand)&&(!q||String(p.name||"").toLocaleLowerCase("ru").includes(q)||String(p.sku||"").toLocaleLowerCase("ru").includes(q)||b.toLocaleLowerCase("ru").includes(q));
    });
    visibleCount=PAGE_SIZE;window.renderProducts();
  }
  if(oldApplyFilter)search.removeEventListener("input",oldApplyFilter);
  window.applyFilter=applyCombinedFilter;
  search.addEventListener("input",applyCombinedFilter);brandSelect.addEventListener("change",applyCombinedFilter);

  // Официальные точечные уточнения MVI не переписывают исходный каталог.
  fetch("MVI_verified_cards.json").then(r=>r.ok?r.json():null).then(data=>{
    if(!data||!Array.isArray(data.products))return;
    const applyOverlay=()=>{
      if(!Array.isArray(allProducts)||!allProducts.length)return false;
      const updates=new Map(data.products.map(p=>[p.sku,p]));
      allProducts.forEach(p=>{const u=updates.get(p.sku);if(u)Object.assign(p,u);});
      applyCombinedFilter();
      return true;
    };
    if(applyOverlay())return;
    const observer=new MutationObserver(()=>{if(applyOverlay())observer.disconnect();});
    observer.observe(count,{childList:true,subtree:true,characterData:true});
  }).catch(()=>{});
})();