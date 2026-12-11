(function(){
  // Общая карточка товара: только артикул, наименование, фото и описание.
  const toolsBar=document.querySelector(".catalog-tools");
  const count=document.getElementById("productCount");
  const search=document.getElementById("productFilter");
  const grid=document.getElementById("productGrid");
  const more=document.getElementById("loadMore");

  function loadSearch(){
    if(document.querySelector('script[data-site-search]')) return;
    const script=document.createElement("script");
    script.src="preview-site-search.js";
    script.dataset.siteSearch="true";
    document.body.appendChild(script);
  }
  loadSearch();

  if(!toolsBar||!count||!search||!grid||typeof applyFilter!=="function") return;

  const oldApplyFilter=window.applyFilter;
  const brandSelect=document.createElement("select");
  brandSelect.id="brandFilter";
  brandSelect.className="brand-filter";
  brandSelect.setAttribute("aria-label","Фильтр по бренду");
  brandSelect.add(new Option("Все бренды",""));
  toolsBar.insertBefore(brandSelect,count);

  function makeCard(p){
    const card=document.createElement("article");
    card.className="product-card";
    const media=document.createElement("div");
    media.className="product-media";
    const imageUrl=String(p.image||"").trim();
    if(imageUrl && (/^https?:\/\//i.test(imageUrl)||/^(?!javascript:)[./a-z0-9_-]/i.test(imageUrl))){
      const img=document.createElement("img");
      img.src=imageUrl;
      img.alt=p.name||"Фотография товара";
      img.loading="lazy";
      img.onerror=function(){media.replaceChildren();const placeholder=document.createElement("span");placeholder.className="product-placeholder";placeholder.textContent="Фотография уточняется";media.append(placeholder);};
      media.append(img);
    }else{
      const placeholder=document.createElement("span");
      placeholder.className="product-placeholder";
      placeholder.textContent="Фотография уточняется";
      media.append(placeholder);
    }
    const sku=document.createElement("span");
    sku.className="product-sku";
    sku.textContent="АРТИКУЛ: "+(p.sku||"—");
    const title=document.createElement("h3");
    title.textContent=p.name||"Наименование уточняется";
    const description=document.createElement("p");
    description.className="product-description";
    description.textContent=String(p.description||"").trim()||"Описание будет добавлено после сверки с производителем.";
    card.append(media,sku,title,description);
    return card;
  }

  window.renderProducts=function(){
    grid.replaceChildren();
    for(const p of filteredProducts.slice(0,visibleCount)) grid.append(makeCard(p));
    count.textContent="Найдено товаров: "+filteredProducts.length;
    if(more) more.hidden=visibleCount>=filteredProducts.length;
  };

  function populateBrands(){
    const brands=[...new Set(allProducts.map(p=>String(p.brand||"").trim()).filter(b=>b&&b!=="Бренд не указан"))]
      .sort((a,b)=>a.localeCompare(b,"ru"));
    const selected=brandSelect.value;
    brandSelect.replaceChildren(new Option("Все бренды",""));
    brands.forEach(brand=>brandSelect.add(new Option(brand,brand)));
    if(brands.includes(selected)) brandSelect.value=selected;
  }

  function applyCombinedFilter(){
    const q=search.value.trim().toLocaleLowerCase("ru");
    const selectedBrand=brandSelect.value;
    filteredProducts=allProducts.filter(p=>{
      const brand=String(p.brand||"").trim();
      const matchesBrand=!selectedBrand||brand===selectedBrand;
      const matchesQuery=!q||
        String(p.name||"").toLocaleLowerCase("ru").includes(q)||
        String(p.sku||"").toLocaleLowerCase("ru").includes(q)||
        brand.toLocaleLowerCase("ru").includes(q);
      return matchesBrand&&matchesQuery;
    });
    visibleCount=PAGE_SIZE;
    window.renderProducts();
  }

  if(oldApplyFilter) search.removeEventListener("input",oldApplyFilter);
  window.applyFilter=applyCombinedFilter;
  search.addEventListener("input",applyCombinedFilter);
  brandSelect.addEventListener("change",applyCombinedFilter);

  // Первый вызов applyFilter произойдёт после загрузки товаров из JSON.
  const originalFetch=window.fetch;
  if(typeof originalFetch==="function"){
    const observer=new MutationObserver(()=>{
      if(Array.isArray(allProducts)&&allProducts.length){
        populateBrands();
        applyCombinedFilter();
        observer.disconnect();
      }
    });
    observer.observe(count,{childList:true,subtree:true,characterData:true});
  }
})();