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

  // В карточках подкатегорий показываем фактическую цену и единицу измерения из каталога.
  // Все страницы подкатегорий подключают этот общий скрипт.
  window.renderProducts=function(){
    grid.innerHTML="";
    for(const p of filteredProducts.slice(0,visibleCount)){
      const card=document.createElement("article");
      card.className="product-card";
      const sku=document.createElement("span");
      sku.className="product-sku";
      sku.textContent="АРТИКУЛ: "+(p.sku||"—");
      const title=document.createElement("h3");
      title.textContent=p.name||"Товар";
      const brand=document.createElement("p");
      brand.className="product-brand";
      brand.textContent=p.brand&&p.brand!=="Бренд не указан"?"Бренд: "+p.brand:"";
      const price=document.createElement("div");
      price.className="product-price";
      const numericPrice=Number(p.price);
      if(Number.isFinite(numericPrice)&&numericPrice>0){
        price.textContent=new Intl.NumberFormat("ru-RU",{minimumFractionDigits:2,maximumFractionDigits:2}).format(numericPrice)+" ₽";
        const unit=document.createElement("small");
        unit.textContent=" за "+(p.unit||"ед.");
        price.append(unit);
      }else{
        price.textContent="Цена по запросу";
      }
      const link=document.createElement("a");
      link.className="product-request";
      link.textContent="Запросить цену";
      link.href="mailto:technodom.pro@bk.ru?subject="+encodeURIComponent("Запрос цены: "+(p.sku||"")+" "+(p.name||""));
      card.append(sku,title,brand,price,link);
      grid.append(card);
    }
    count.textContent="Найдено товаров: "+filteredProducts.length;
    more.hidden=visibleCount>=filteredProducts.length;
  };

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
