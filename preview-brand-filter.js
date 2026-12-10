(function(){
  const toolsBar=document.querySelector(".catalog-tools");
  const count=document.getElementById("productCount");
  const search=document.getElementById("productFilter");
  if(!toolsBar||!count||!search||typeof applyFilter!=="function") return;

  const brandSelect=document.createElement("select");
  brandSelect.id="brandFilter";
  brandSelect.className="brand-filter";
  brandSelect.setAttribute("aria-label","Фильтр по бренду");
  brandSelect.add(new Option("Все бренды",""));
  toolsBar.insertBefore(brandSelect,count);

  search.removeEventListener("input",applyFilter);

  // Исключённые бренды не должны попадать ни в выдачу, ни в список фильтра.
  const EXCLUDED_BRANDS=["МИРПЛАСТ","КРОСС","AQUALINK","ERAL","ЭРАЛ"];
  function isExcludedProduct(p){
    const brand=String(p.brand||"").toLocaleUpperCase("ru");
    const name=String(p.name||"").toLocaleUpperCase("ru");
    return EXCLUDED_BRANDS.some(term=>brand.includes(term)||name.includes(term));
  }

  function applyCombinedFilter(){
    const q=search.value.trim().toLocaleLowerCase("ru");
    const selectedBrand=brandSelect.value;
    const allowedProducts=allProducts.filter(p=>!isExcludedProduct(p));
    filteredProducts=allowedProducts.filter(p=>{
      const brand=String(p.brand||"").trim();
      const matchesBrand=!selectedBrand||brand===selectedBrand;
      const matchesQuery=!q||
        String(p.name||"").toLocaleLowerCase("ru").includes(q)||
        String(p.sku||"").toLocaleLowerCase("ru").includes(q)||
        brand.toLocaleLowerCase("ru").includes(q);
      return matchesBrand&&matchesQuery;
    });
    visibleCount=PAGE_SIZE;
    renderProducts();
  }

  search.addEventListener("input",applyCombinedFilter);
  brandSelect.addEventListener("change",applyCombinedFilter);

  const observer=new MutationObserver(()=>{
    if(count.textContent.startsWith("Найдено товаров:")){
      const brands=[...new Set(allProducts
        .filter(p=>!isExcludedProduct(p))
        .map(p=>String(p.brand||"").trim())
        .filter(b=>b&&b!=="Бренд не указан"))]
        .sort((a,b)=>a.localeCompare(b,"ru"));
      brandSelect.replaceChildren(new Option("Все бренды",""));
      for(const brand of brands) brandSelect.add(new Option(brand,brand));
      applyCombinedFilter();
      observer.disconnect();
    }
  });
  observer.observe(count,{childList:true,subtree:true,characterData:true});
})();
