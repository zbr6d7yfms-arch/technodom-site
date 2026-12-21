const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=s=>String(s??'').replace(/https?:\/\/\S+/gi,'').replace(/\s+/g,' ').trim();
const short=(s,n)=>s.length<=n?s:s.slice(0,n+1).replace(/\s+\S*$/,'').trim()+'…';
const identity=p=>JSON.stringify([p.sku,p.name,p.catalog_category||p.category]);
function refresh(html,p,route,exists){
 const url='https://www.technodom.pro'+route;
 const label=clean(p.official_name||p.guide?.title||p.name);
 const category=clean(p.category||p.catalog_category).replace(/^\d+\.\s*/,'');
 const brand=p.brand&&p.brand!=='Бренд не указан'?clean(p.brand):'';
 const summary=clean(p.guide?.summary||p.description);
 const desc=short([label+'. Артикул '+p.sku+'.',summary||'Характеристики и заказ в TECHNODOM, Санкт-Петербург.'].join(' '),200);
 const data={'@context':'https://schema.org','@graph':[
 {'@type':'Product',name:label,sku:String(p.sku),description:desc,category,url,...(brand?{brand:{'@type':'Brand',name:brand}}:{})},
 {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Главная',item:'https://www.technodom.pro/'},{'@type':'ListItem',position:2,name:'Каталог',item:'https://www.technodom.pro/catalog/'},{'@type':'ListItem',position:3,name:label,item:url}]}
 ]};
 // Only use a local photo if the path exists. Series images are not asserted as exact-model photos.
 if(p.image_scope!=='series'&&typeof p.image==='string'&&p.image.startsWith('/assets/')&&exists(p.image.slice(1)))data['@graph'][0].image='https://www.technodom.pro'+p.image;
 // Price and availability are rendered from the current catalog in the interactive card.
 // No stale offer amounts, fabricated availability, reviews or ratings in static structured data.
 const meta='<meta property="og:type" content="product"><meta property="og:site_name" content="TECHNODOM"><meta property="og:title" content="'+escape(label)+'"><meta property="og:description" content="'+escape(desc)+'"><meta property="og:url" content="'+escape(url)+'">'+(data['@graph'][0].image?'<meta property="og:image" content="'+escape(data['@graph'][0].image)+'">':'')+'<script type="application/ld+json" id="td-seo-data">'+JSON.stringify(data).replace(/</g,'\\u003c')+'</script>';
 const preview='<article class="td-seo-preview"><h1>'+escape(label)+'</h1><p>Арт. '+escape(p.sku)+(brand?' · '+escape(brand):'')+' · '+escape(category)+'</p>'+(summary?'<p>'+escape(short(summary,450))+'</p>':'')+'<p>Актуальная цена и возможность поставки уточняются в карточке товара.</p><noscript><p><a href="/contacts/">Уточнить цену и наличие у менеджера</a></p></noscript></article>';
 let out=html.replace(/<title>[^<]*<\/title>/i,'<title>'+escape(label)+' — TECHNODOM</title>').replace(/<meta name="description" content="[^"]*">/i,'<meta name="description" content="'+escape(desc)+'">');
 out=out.replace(/<!--td-seo-start-->[\s\S]*?<!--td-seo-end-->/g,'').replace('</head>','<!--td-seo-start-->'+meta+'<!--td-seo-end--></head>');
 const before='<!--td-preview-start-->'+preview+'<!--td-preview-end-->';
 if(out.includes('<!--td-preview-start-->'))out=out.replace(/<!--td-preview-start-->[\s\S]*?<!--td-preview-end-->/,before);
 else if(out.includes('<div class="empty">Загружаем карточку товара…</div>'))out=out.replace('<div class="empty">Загружаем карточку товара…</div>',before);
 else throw Error('Unexpected product template: '+route);
 out=out.replace(/(\/assets\/(?:catalog-data|product|site)\.js)(?:\?v=[^"]*)?"/g,'$1?v=20261220-ux3"');
 return out;
}
module.exports={refresh,identity,escape};
