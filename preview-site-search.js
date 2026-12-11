(function(){
  const catalogPromise=fetch("TECHNODOM_catalog_2.json")
    .then(response=>{if(!response.ok)throw new Error("Не удалось загрузить каталог");return response.json();})
    .then(data=>(data.products||[]).filter(p=>p.published===true))
    .catch(()=>[]);
  const normalize=value=>String(value||"").toLocaleLowerCase("ru").replace(/ё/g,"е").replace(/\s+/g," ").trim();
  const searchForms=[...document.querySelectorAll("form.search")];

  searchForms.forEach(form=>{
    const input=form.querySelector('input[type="search"]');
    if(!input)return;
    form.removeAttribute("onsubmit");
    input.setAttribute("autocomplete","off");
    const panel=document.createElement("div");
    panel.className="site-search-results";
    panel.hidden=true;
    form.append(panel);

    form.addEventListener("submit",event=>{
      event.preventDefault();
      const query=input.value.trim();
      if(query) location.href="preview-search.html?q="+encodeURIComponent(query);
    });

    input.addEventListener("input",async()=>{
      const query=input.value.trim();
      if(query.length<2){panel.hidden=true;panel.replaceChildren();return;}
      const q=normalize(query);
      const products=await catalogPromise;
      const matches=products.filter(p=>
        normalize(p.sku).includes(q)||normalize(p.name).includes(q)||normalize(p.brand).includes(q)
      ).sort((a,b)=>{
        const exactA=normalize(a.sku)===q?0:normalize(a.sku).startsWith(q)?1:2;
        const exactB=normalize(b.sku)===q?0:normalize(b.sku).startsWith(q)?1:2;
        return exactA-exactB;
      }).slice(0,7);
      panel.replaceChildren();
      if(!matches.length){
        const empty=document.createElement("div");
        empty.className="site-search-empty";
        empty.textContent="Ничего не найдено. Нажмите Enter для полного поиска.";
        panel.append(empty);
      }else{
        matches.forEach(p=>{
          const link=document.createElement("a");
          link.className="site-search-item";
          link.href="preview-search.html?q="+encodeURIComponent(p.sku||query);
          const sku=document.createElement("small");
          sku.textContent=p.sku||"";
          const title=document.createElement("span");
          title.textContent=p.name||"";
          link.append(sku,title);
          panel.append(link);
        });
      }
      panel.hidden=false;
    });
    input.addEventListener("keydown",event=>{if(event.key==="Escape")panel.hidden=true;});
    document.addEventListener("click",event=>{if(!form.contains(event.target))panel.hidden=true;});
  });

  const results=document.getElementById("searchResults");
  if(!results)return;
  const params=new URLSearchParams(location.search);
  const query=params.get("q")||"";
  const label=document.getElementById("searchQueryLabel");
  const summary=document.getElementById("searchSummary");
  const input=document.querySelector("form.search input[type=search]");
  if(input)input.value=query;
  if(label)label.textContent=query?("Результаты поиска: "+query):"Введите артикул, название или бренд в строку поиска.";
  if(!query){if(summary)summary.textContent="";return;}

  catalogPromise.then(products=>{
    const q=normalize(query);
    const found=products.filter(p=>
      normalize(p.sku).includes(q)||normalize(p.name).includes(q)||normalize(p.brand).includes(q)
    ).sort((a,b)=>{
      const score=p=>{
        const sku=normalize(p.sku),name=normalize(p.name);
        return sku===q?0:sku.startsWith(q)?1:name.startsWith(q)?2:3;
      };
      return score(a)-score(b);
    });
    if(summary)summary.textContent=found.length?"Найдено товаров: "+found.length:"По вашему запросу ничего не найдено.";
    results.replaceChildren();
    found.slice(0,100).forEach(p=>{
      const card=document.createElement("article");
      card.className="product-card";
      const media=document.createElement("div");
      media.className="product-media";
      const url=String(p.image||"").trim();
      if(url&&(/^https?:\/\//i.test(url)||/^(?!javascript:)[./a-z0-9_-]/i.test(url))){
        const img=document.createElement("img");img.src=url;img.alt=p.name||"Фотография товара";img.loading="lazy";
        img.onerror=()=>{media.replaceChildren();const ph=document.createElement("span");ph.className="product-placeholder";ph.textContent="Фотография уточняется";media.append(ph);};
        media.append(img);
      }else{const ph=document.createElement("span");ph.className="product-placeholder";ph.textContent="Фотография уточняется";media.append(ph);}
      const sku=document.createElement("span");sku.className="product-sku";sku.textContent="АРТИКУЛ: "+(p.sku||"—");
      const title=document.createElement("h3");title.textContent=p.name||"Наименование уточняется";
      const desc=document.createElement("p");desc.className="product-description";desc.textContent=String(p.description||"").trim()||"Описание будет добавлено после сверки с производителем.";
      card.append(media,sku,title,desc);results.append(card);
    });
  });
})();