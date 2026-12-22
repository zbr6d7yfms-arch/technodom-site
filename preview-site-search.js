(function(){
  let catalogPromise=null;
  function getProducts(){
    if(!catalogPromise)catalogPromise=fetch("TECHNODOM_catalog_2.json").then(r=>{if(!r.ok)throw Error("catalog");return r.json();}).then(async d=>{
      const products=(d.products||[]).filter(p=>p.published===true);
      try{const response=await fetch("MVI_verified_cards.json");if(response.ok){const overlay=await response.json();const updates=new Map((overlay.products||[]).map(p=>[p.sku,p]));products.forEach(p=>{const u=updates.get(p.sku);if(u)Object.assign(p,u);});}}catch(e){}
      return products;
    }).catch(()=>[]);
    return catalogPromise;
  }
  const norm=v=>String(v||"").toLocaleLowerCase("ru").replace(/ё/g,"е").replace(/\s+/g," ").trim();
  document.querySelectorAll("form.search").forEach(form=>{
    const input=form.querySelector('input[type="search"]');if(!input)return;
    form.removeAttribute("onsubmit");input.setAttribute("autocomplete","off");
    const panel=document.createElement("div");panel.className="site-search-results";panel.hidden=true;form.append(panel);
    form.addEventListener("submit",e=>{e.preventDefault();const q=input.value.trim();if(q)location.href="preview-search.html?q="+encodeURIComponent(q);});
    input.addEventListener("input",async()=>{
      const query=input.value.trim();if(query.length<2){panel.hidden=true;panel.replaceChildren();return;}
      const q=norm(query),products=await getProducts();
      const found=products.filter(p=>norm(p.sku).includes(q)||norm(p.name).includes(q)||norm(p.brand).includes(q))
        .sort((a,b)=>{const score=p=>norm(p.sku)===q?0:norm(p.sku).startsWith(q)?1:2;return score(a)-score(b);}).slice(0,7);
      panel.replaceChildren();
      if(!found.length){const empty=document.createElement("div");empty.className="site-search-empty";empty.textContent="Ничего не найдено. Нажмите Enter для полного поиска.";panel.append(empty);}
      else found.forEach(p=>{const a=document.createElement("a");a.className="site-search-item";a.href="preview-search.html?q="+encodeURIComponent(p.sku||query);const sku=document.createElement("small");sku.textContent=p.sku||"";const title=document.createElement("span");title.textContent=p.name||"";a.append(sku,title);panel.append(a);});
      panel.hidden=false;
    });
    input.addEventListener("keydown",e=>{if(e.key==="Escape")panel.hidden=true;});
    document.addEventListener("click",e=>{if(!form.contains(e.target))panel.hidden=true;});
  });
  const results=document.getElementById("searchResults");if(!results)return;
  const query=new URLSearchParams(location.search).get("q")||"";
  const label=document.getElementById("searchQueryLabel"),summary=document.getElementById("searchSummary");
  const input=document.querySelector("form.search input[type=search]");if(input)input.value=query;
  if(label)label.textContent=query?"Результаты поиска: "+query:"Введите артикул, название или бренд в строку поиска.";
  if(!query)return;
  getProducts().then(products=>{
    const q=norm(query),found=products.filter(p=>norm(p.sku).includes(q)||norm(p.name).includes(q)||norm(p.brand).includes(q))
      .sort((a,b)=>{const score=p=>norm(p.sku)===q?0:norm(p.sku).startsWith(q)?1:norm(p.name).startsWith(q)?2:3;return score(a)-score(b);});
    if(summary)summary.textContent=found.length?"Найдено товаров: "+found.length:"По вашему запросу ничего не найдено.";
    results.replaceChildren();
    found.slice(0,100).forEach(p=>{
      const card=document.createElement("article");card.className="product-card";
      const media=document.createElement("div");media.className="product-media";const url=String(p.image||"").trim();
      if(/^https?:\/\//i.test(url)||/^(\.\/|\/)/.test(url)){
        const img=document.createElement("img");img.src=url;img.alt=p.name||"Фотография товара";img.loading="lazy";
        img.onerror=()=>{media.replaceChildren();const ph=document.createElement("span");ph.className="product-placeholder";ph.textContent="Фотография уточняется";media.append(ph);};media.append(img);
      }else{const ph=document.createElement("span");ph.className="product-placeholder";ph.textContent="Фотография уточняется";media.append(ph);}
      const sku=document.createElement("span");sku.className="product-sku";sku.textContent="АРТИКУЛ: "+(p.sku||"—");
      const title=document.createElement("h3");title.textContent=p.name||"Наименование уточняется";
      const desc=document.createElement("p");desc.className="product-description";desc.textContent=String(p.description||"").trim()||"Описание будет добавлено после сверки с производителем.";
      card.append(media,sku,title,desc);results.append(card);
    });
  });
})();