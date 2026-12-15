(()=>{
const detailPage=!!document.querySelector('[data-product]');
const params=new URLSearchParams(location.search);
const requestedSku=document.querySelector('[data-product]')?.dataset.sku||params.get('sku')||'';
const root=document.querySelector('[data-catalog]');
const group=root?.dataset.group||'all';
const exactCategory=root?.dataset.category||'';
const officialPromise=fetch('/mvi-stainless-official.json',{cache:'force-cache'}).then(r=>r.ok?r.json():({})).catch(()=>({}));
const photoPromise=Promise.all(['/manufacturer-photos.json','/manufacturer-photos-batch-2.json','/manufacturer-photos-batch-3.json','/manufacturer-photos-batch-4.json','/manufacturer-photos-batch-5.json','/manufacturer-photos-batch-6.json','/manufacturer-photos-batch-7.json','/manufacturer-photos-batch-8.json','/manufacturer-photos-batch-9.json','/manufacturer-photos-batch-10.json', '/manufacturer-photos-batch-11.json', '/manufacturer-photos-batch-12.json', '/manufacturer-photos-batch-13.json', '/manufacturer-photos-batch-14.json', '/manufacturer-photos-batch-15.json', '/manufacturer-photos-batch-16.json', '/manufacturer-photos-batch-17.json','/manufacturer-photos-batch-18.json','/manufacturer-photos-batch-19.json','/manufacturer-photos-batch-20.json','/manufacturer-photos-batch-21.json','/manufacturer-photos-batch-22.json','/manufacturer-photos-batch-23.json','/manufacturer-photos-batch-24.json','/manufacturer-photos-batch-25.json','/manufacturer-photos-batch-26.json','/manufacturer-photos-batch-27.json','/manufacturer-photos-batch-28.json','/manufacturer-photos-batch-29.json','/manufacturer-photos-batch-30.json','/manufacturer-photos-batch-31.json','/manufacturer-photos-batch-32.json','/manufacturer-photos-batch-33.json','/manufacturer-photos-batch-34.json','/manufacturer-photos-batch-35.json','/manufacturer-photos-batch-36.json','/manufacturer-photos-batch-37.json','/manufacturer-photos-batch-38.json','/manufacturer-photos-batch-39.json','/manufacturer-photos-batch-40.json','/manufacturer-photos-batch-41.json','/manufacturer-photos-batch-42.json','/manufacturer-photos-batch-43.json','/manufacturer-photos-batch-44.json','/manufacturer-photos-batch-45.json','/manufacturer-photos-batch-46.json','/manufacturer-photos-batch-47.json','/manufacturer-photos-batch-48.json','/manufacturer-photos-batch-49.json','/manufacturer-photos-batch-50.json','/manufacturer-photos-batch-51.json','/manufacturer-photos-batch-52.json','/manufacturer-photos-batch-53.json','/manufacturer-photos-batch-54.json'].map(url=>fetch(url,{cache:'force-cache'}).then(r=>r.ok?r.json():({})).catch(()=>({}))));
const basePromise=fetch('/TECHNODOM_catalog_2.json',{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('catalog');return r.json()});
const fetchPatches=names=>Promise.all([...names].sort().map(name=>fetch('/'+name,{cache:'force-cache'}).then(r=>r.ok?r.json():({products:[]})).catch(()=>({products:[]}))));
const groupFor=value=>{
const c=String(value||'').trim();
if(c.startsWith('03.')||c.startsWith('03 '))return'waste';
if(['01','02','21','22','24','27','29'].some(x=>c.startsWith(x+'.')))return'pipes';
if(c.startsWith('07.'))return'collectors';
if(c.startsWith('12.'))return'water';
if(c.startsWith('19.'))return'pumps';
if(['11','17'].some(x=>c.startsWith(x+'.')))return'tools';
if(c.startsWith('18.')||c.startsWith('20.')||['05','06','08','09','10','25'].some(x=>c.startsWith(x+'.')))return'valves';
if(['04','13','16','23','26'].some(x=>c.startsWith(x+'.')))return'heating';
if(c.startsWith('30.'))return'sanitary';
if(c.startsWith('36.'))return'other';
if(c.startsWith('14.')||c.startsWith('15.'))return'tools';
return'other';
};
const isCatalogCover=src=>{
if(!src||typeof src!=='string')return false;
try{
const u=new URL(src,'https://technodom.pro/');
if(!['www.proaqua.pro','proaqua.pro'].includes(u.hostname))return false;
const name=decodeURIComponent(u.pathname.split('/').pop()).toLowerCase();
return u.pathname.includes('/350_320_2/')||['pp_r.jpg','prokan.jpg','stilte-plus.jpg','системы-канализации_!.jpg','латунная-группа.jpg','втп.jpg'].includes(name);
}catch{return false;}
};
const mergeProducts=(base,patches,official,photos)=>{
const byKey=new Map(),bySku=new Map(),patchSkuCounts=new Map(),imageBySku=new Map(),skuCounts=new Map();
(base.products||[]).forEach(p=>{const k=String(p.sku||'');skuCounts.set(k,(skuCounts.get(k)||0)+1)});
patches.flatMap(x=>x.products||[]).forEach(p=>{const sku=String(p.sku||'');byKey.set((p.sku||'')+'::'+(p.name||''),p);bySku.set(sku,p);patchSkuCounts.set(sku,(patchSkuCounts.get(sku)||0)+1);if(p.image)imageBySku.set(sku,p.image)});
return (base.products||[]).filter(p=>p.published!==false).map(p=>{
const sku=String(p.sku||'');const exactPatch=byKey.get((p.sku||'')+'::'+(p.name||''));const uniqueSkuPatch=skuCounts.get(sku)===1&&patchSkuCounts.get(sku)===1?bySku.get(sku):null;const patch=exactPatch||uniqueSkuPatch||{};
const product={...p,catalog_category:p.category};
if(patch.name&&patch.name!==p.name) product.legacy_name=patch.name;
for(const key of ['brand','description','image','manufacturer_url','technical_documentation_url','technical_source','technical_specs']){
if(patch[key]!==undefined&&patch[key]!==null&&patch[key]!=='')product[key]=patch[key];
}
if(sku&&skuCounts.get(sku)===1&&p.brand==='MVI'&&Object.hasOwn(official,sku.toUpperCase())){
const item=official[sku.toUpperCase()];
product.official_name=item.official_name;
product.image=item.image;
product.manufacturer_url=item.manufacturer_url;
}
if(sku==='61072'&&skuCounts.get(sku)===1){
product.brand='AQUAFLAX CLASSIC';
product.official_name='Уплотнительная паста для льна AQUAFLAX CLASSIC 80 г';
product.description='Графитовая паста для герметизации резьбовых соединений при монтаже трубопроводов холодной и горячей воды. Применяется вместе с сантехническим льном.';
product.technical_specs={package_mass_g:80,type:'графитовая уплотнительная паста'};
product.manufacturer_url='https://re-st.ru/catalog/water-and-gas/aquaflax-classic-tuba-80g/';
product.technical_documentation_url='';
product.technical_source='Официальная карточка СантехМастер Групп: AQUAFLAX CLASSIC, туба 80 г.';
}
if(isCatalogCover(product.image))product.image='';
if(!product.image&&skuCounts.get(sku)===1&&!isCatalogCover(imageBySku.get(sku)))product.image=imageBySku.get(sku)||'';
if(sku&&!product.image){
const originalBrand=p.brand;
const code=sku.trim().toUpperCase();
for(const brand of ['FIT','LUBRIUM','AQUAFLAX CLASSIC','СантехМастер','AQUAFLAX NANO','ХЕМКОР','AQUALINE','AQUALINK','PRO AQUA','VALTEC','MVI','ROMMER','РТП','SLT AQUA','LD','KALDE','GEBO','JEMIX','BAXI','INDIGO','ALCADRAIN','Shinhoo','АНИ','THERMEX','DENDOR','АКВАБРАЙТ','ENOLGAS','REON','ДЖИЛЕКС','WESTER','ДЕКАСТ','TENRAD','ROYAL THERMO','ПЕНОФОЛ','ГИДРОТЕК','ТИЛИТ','RIDVAL','МЕТЕР','ROCKWOOL','ЭКОРОЛЛ','CIMM','WAVIN','ZONT','ARDERIA','HAIER','EDISSON','AquaHit','САНСФЕРА','WATERGATE','ARROWHEAD']){
if(originalBrand&&originalBrand!=='Бренд не указан'&&originalBrand!==brand)continue;
const identityKey=code+'\u001f'+product.name;
const photoKey=brand==='DENDOR'?identityKey:code;
const options=photos.map(table=>table?.[brand]).filter(pack=>pack?.skus);
const exact=options.find(pack=>Object.hasOwn(pack.skus,identityKey));
const item=exact?.photos?.[exact.skus[identityKey]]??options.filter(pack=>Object.hasOwn(pack.skus,photoKey)).map(pack=>pack.photos?.[pack.skus[photoKey]]).find(entry=>Array.isArray(entry)&&!isCatalogCover(entry[0]));
if(!item)continue;
const [image,source,scope]=item;
const isKaldeAsset=brand==='KALDE'&&typeof image==='string'&&/^\/assets\/catalog-kalde\/kalde-\d+\.(jpg|png)$/.test(image)&&typeof source==='string'&&/^https:\/\/dn\.ru\/storage\/certificates\/kalde\/kalde-katalog-truby\.pdf#page=\d+$/.test(source);
const isRommerAsset=brand==='ROMMER'&&typeof image==='string'&&/^\/assets\/catalog-rommer\/(compact|ventil)\.png$/.test(image)&&typeof source==='string'&&/^https:\/\/www\.rommer\.ru\/upload\/iblock\/42b\/x18hstw27p5czrnah9nfv02danpiaxu1\/Rommer-stalnye-panelnye\.pdf#page=(5|10)$/.test(source);
const isSvkGray=brand==='PRO AQUA'&&!!exact&&/^PA[A-Z0-9]+G$/.test(code)&&/сер[ыа]/i.test(product.name)&&/^https:\/\/svk-plast\.ru\/catalog\/position-[%0-9A-Za-z]+$/.test(source);
const isRoyalCatalog=brand==='ROYAL THERMO'&&product.brand===brand&&!!exact&&/^https:\/\/www\.c-o-k\.ru\/library\/catalogs\/royal-thermo\/(?:30895\/111776|35462\/129011)\.pdf\?download=#page=(?:10|12|13|20|26)$/.test(source);
const isLdCatalog=brand==='LD'&&product.brand===brand&&!!exact&&/^https:\/\/www\.c-o-k\.ru\/library\/catalogs\/ld\/(?:34431\/123800\.pdf\?download=#page=(?:9|11|13)|34436\/123805\.pdf\?download=#page=(?:10|11)|34434\/123803\.pdf\?download=#page=4|37791\/138734\.pdf\?download=#page=13|38740\/143550\.pdf\?download=#page=18)$/.test(source);
const isRommerType30=brand==='ROMMER'&&product.brand===brand&&!!exact&&((scope==='series'&&/^RRS-2010-305\d{3}$/.test(code)&&/30\/500\/\d+.*боковое подключение Compact/i.test(product.name)&&source==="https://www.rommer.ru/catalog/stalnye_panelnye_radiatory_otopleniya/rommer_stalnye_panelnye_radiatory_s_bokovym_podklyucheniem_compact/stalnye_panelnye_radiatory_compact_30_tip/rommer_stalnye_panelnye_radiatory_compact_30_tip_vysota_500/rommer-30500900-radiator-stalnoy-panelnyy-bokovoe-podklyuchenie-compact/")||(scope==='exact'&&code==='RRS-2020-305100'&&source==="https://www.rommer.ru/catalog/stalnye_panelnye_radiatory_otopleniya/rommer_stalnye_panelnye_radiatory_s_nizhnim_podklyucheniem_ventil/rommer_stalnye_panelnye_radiatory_ventil_30_tip/rommer_stalnye_panelnye_radiatory_ventil_tip_30_vysota_500/rommer-305001000-radiator-stalnoy-panelnyy-nizhnee-pravoe-podklyuchenie-ventil/"));
const isPenLit=brand==='ПЕНОФОЛ'&&product.brand===brand&&!!exact&&/^https:\/\/(?:titan706\.ru\/doc\/katalog-penofol\.pdf#page=7|zavodlit\.ru\/upload\/iblock\/27b\/abof0onsa3bute5encvxrvp21nk21b5f\.pdf#page=(?:12|15))$/.test(source);
const isHydroDealer=brand==='ГИДРОТЕК'&&product.brand===brand&&!!exact&&/^https:\/\/electrical\.ru\/product\/[a-z0-9-]+$/.test(source);
const isTilitCatalog=brand==='ТИЛИТ'&&(!product.brand||product.brand==='Бренд не указан')&&!!exact&&/^240\d{6}$/.test(code)&&/тилит/i.test(product.name)&&/^14\./.test(product.category)&&/^https:\/\/modernheating\.ru\/upload\/iblock\/d36\/LIT_catalog2021\.pdf#page=(?:22|23|24|31|33|34)$/.test(source);
const isRidvalCatalog=brand==='RIDVAL'&&(!product.brand||product.brand==='Бренд не указан')&&!!exact&&/^\d{10}$/.test(code)&&/ridval/i.test(product.name)&&/^https:\/\/(?:spb\.teplokomplect\.ru\/catalogue\/show\/(?:zatvor-diskovyy|klapan-obratnyy|filtr-setchatyy)-[a-z0-9-]*ridval-[a-z0-9-]+\/|pfrk-drk\.ru\/(?:shop\/detali-truboprovodov\/(?:zadvizhka-klinovaya-ridval-rvg-10-s-obrezinennym-k|klapan-obratnyy-ridval-rvc-25-flantsevyy)\/|zadvizhki\/zadvizhka-klinovaya-ridval-rvg-12-pod-elektroprivo\/))$/.test(source);
const isMeterCatalog=brand==='МЕТЕР'&&(!product.brand||product.brand==='Бренд не указан')&&!!exact&&/^МЕТЕР\s+/i.test(product.name)&&/^(12|20)\./.test(product.category)&&/^https:\/\/meter\.ru\/product\/(?:svu-15-110-mm-(?:s|bez)-kmch|meter-sv-20-s-kmch|meter-vk-(?:25h|32[gh]|40[gh]|50[gh])|meter-tb-1|meter-dm-02)$/.test(source);
const isInsulationCatalog=(!product.brand||product.brand==='Бренд не указан')&&!!exact&&/^14\./.test(product.category)&&((brand==='ROCKWOOL'&&/^Цилиндр ROCKWOOL 80 Кф D\d+ T30, м$/i.test(product.name)&&source==='https://rvul.ru/upload/iblock/c7c/v3hcvzlm3hqohfbjwiyfqsz4bjluwiv5/rockwool_tech_insulation_07.2023.pdf#page=8')||(brand==='ЭКОРОЛЛ'&&/^Цилиндр Экоролл 100 фольга размеры\s+\d+\*30/i.test(product.name)&&source==='https://ecoroll.ru/catalog_of_cylinders_f'));
const isCimmCatalog=brand==='CIMM'&&(!product.brand||product.brand==='Бренд не указан')&&!!exact&&/^CM\.(?:ERE|AFE|AFESB)\s/.test(product.name)&&/^13\./.test(product.category)&&((scope==='series'&&/^https:\/\/valtec\.ru\/catalog\/recommended\/baki_membrannye\/bak_membrannyj_dlya_(?:otopleniya|vodosnabjeniya|vodosnabjeniya_gorizontalnyj)\.html$/.test(source))||(scope==='exact'&&code==='821000'&&source==='https://www.teplograd.ru/catalog/serie/rasshiritelnye_baki/cimm_ere_ce_1000'));
const isSewer45=!!exact&&/^03\./.test(product.category)&&((brand==='PRO AQUA'&&/^https:\/\/(?:image\.stoking\.ru\/uploads\/image\/stoking-library\/pro-aqua\/205587\/006087\.pdf#page=[3-6]|dn\.ru\/storage\/certificates\/pro-aqua\/fitingi\/catalog-pro-aqua\.pdf#page=(?:120|124|128|134)|www\.proaqua\.pro\/catalog\/fitingi\/fitingi-dlya-vnutrenney-kanalizatsii\/(?:troynik-87-5|troynik-perekhodnoy-87-5|krestovina-odnoploskostnaya-perekhodnaya-87-5|otvod-87-5)-pro-aqua-comfort\/)$/.test(source))||(brand==='РТП'&&product.brand===brand&&/^https:\/\/rtp\.ru\/upload\/iblock\/7cf\/259ui6kqr2i43iafduvxuxv0u1blwhbv\.pdf#page=(?:7|8|9|10)$/.test(source))||(brand==='ХЕМКОР'&&/Хемкор/i.test(product.name)&&/^https:\/\/dn\.ru\/storage\/certificates\/hemkor\/trubi\/katalog-truby-hemkor-kanalizacija\.pdf#page=(?:14|16)$/.test(source))||(brand==='WAVIN'&&/W X-Stream|W S-Xtream/.test(product.name)&&(source==='https://www.c-o-k.ru/library/catalogs/egoplast/32978/117951.pdf#page=66'||source==='https://www.pex-a.ru/g-v/wavin/fitting-x-stream/?p=1')));
const isPpr46=!!exact&&/^01\./.test(product.category)&&((brand==='KALDE'&&/^https:\/\/(?:dn\.ru\/storage\/certificates\/kalde\/kalde-katalog-truby\.pdf#page=(?:35|36|43|44|45|48|54|55|56)|www\.caldera\.ge\/uploads\/catalog\/kalde_ppr\.pdf#page=44)$/.test(source))||(brand==='РТП'&&product.brand===brand&&/^https:\/\/dn\.ru\/storage\/certificates\/rosturplast\/nasosy\/catalog_rtp_all_2023\.pdf#page=(?:13|14|15|23)$/.test(source))||(brand==='VALTEC'&&product.brand===brand&&/^https:\/\/valtec\.ru\/catalog\/sistemy_polipropilenovyh_truboprovodov\/instrument_dlya_montazha_trub_iz_polipropilena\/(?:svarochnyj_remontnyj_komplekt_dlya_polipropilenovyh_trub|komplekt_svarochnogo_oborudovaniya_mini)\.html$/.test(source)));
const isHeat47=!!exact&&/^23\./.test(product.category)&&((brand==='ZONT'&&/^ML\d{4,8}$/.test(code)&&/^https:\/\/(?:zont\.online\/(?:product\/[a-z\d%-]+\/|dlya-chastnogo-klienta\/dopolnitelnoe-oborudovanie\/)|zontonline\.ru\/termostaty-i-kontrollery-zont\/[a-z\d-]+)$/.test(source))||(brand==='THERMEX'&&/^15122[1-4]$/.test(code)&&/^https:\/\/thermex\.ru\/catalog\/seriya-nixen\/thermex-nixen-(?:150|200|250|300)-f-combi\/$/.test(source)));
const isHeat48=!!exact&&/^23\./.test(product.category)&&((brand==='ARDERIA'&&/^220(?:13(?:54|56|57|58|59|60|75|76|77|78)|22(?:08|09|11|12|13|14))$/.test(code)&&/^https:\/\/www\.c-o-k\.ru\/library\/catalogs\/arderia\/37533\/137033\.pdf#page=(?:9|13|17)$/.test(source))||(brand==='HAIER'&&/^GA0U0[WXYZ]U00RU$/.test(code)&&source==='https://haierproff.ru/heaters/catalog/electric_boilers/voltron/'+code+'/')||(brand==='THERMEX'&&code==='151124'&&source==='https://thermex.ru/catalog/seriya-if-pro-wi-fi-/thermex-if-50-v-pro-wi-fi/')||(brand==='EDISSON'&&/^(?:121003|121004)$/.test(code)&&/^https:\/\/shop\.thermex\.ru\/catalog\/kruglye-nakopitelnye-vodonagrevateli\/edisson-er-(?:80|100)-v$/.test(source)));
const isFitting49=!!exact&&((brand==='AquaHit'&&product.brand===brand&&((/^08\./.test(product.category)&&/^FW\.110\.0[4-9]$/.test(code)&&source==='https://proconsim.ru/file.php?item=922100720&typ=7-%D0%BA1929#page=3')||(/^09\./.test(product.category)&&/^CV\.720\.0[4-9]$/.test(code)&&source==='https://proconsim.ru/storage/product/7-%D0%BA1774/922100680.pdf#page=3')||(/^0[67]\.|^10\./.test(product.category)&&/^(?:BF\.301\.0[45]|MU\.301\.06|TR\.350\.01)$/.test(code)&&/^https:\/\/fermo\.ru\/product\/(?:81397122|868100797|868065082|868109796)-[a-z0-9-]+$/.test(source))||(/^05\./.test(product.category)&&code==='BV.320.06'&&source==='https://sankt-peterburg.proconsim.ru/product/922100362/')))||(brand==='САНСФЕРА'&&/^22\./.test(product.category)&&/Стандарт\+/i.test(product.name)&&/^161(?:0[1-9]|1[1-4])$/.test(code)&&/^https:\/\/manaro\.ru\/product\/mufta-zazhimnaya-standart-(?:nr|vr)-[a-z0-9-]+\/$/.test(source)));
const isGebo50=!!exact&&brand==='GEBO'&&product.brand===brand&&/^22\./.test(product.category)&&/Тройник GEBO/i.test(product.name)&&/^(?:31534|Я0{10}63(?:22|23|24|25|26))$/.test(code)&&source==='https://www.baheko.dk/images/docs/index/GEBO_QUICK.pdf#page=2';
const isLit51=!!exact&&((/^14\./.test(product.category)&&['ТИЛИТ','ПЕНОФОЛ'].includes(brand)&&/^(?:240\d{6}|11000012)$/.test(code)&&/^https:\/\/zavodlit\.ru\/upload\/iblock\/27b\/abof0onsa3bute5encvxrvp21nk21b5f\.pdf#page=(?:18|20|22|23|26|32|33|42|44|48)$/.test(source))||(brand==='ENOLGAS'&&/^09\./.test(product.category)&&/^H\.161\.(?:0[4-9]|1[01])$/.test(code)&&/EUROSTOP/.test(product.name)&&source==='https://valtec.ru/document/technical/H.161-0717.pdf#page=1')||(brand==='WATERGATE'&&product.brand===brand&&/^05\./.test(product.category)&&/^H\.012\.0[4-9]$/.test(code)&&source==='https://valtec.ru/document/technical/H.012-1020.pdf#page=1'));
const isIns52=!!exact&&product.brand===brand&&((brand==='ПЕНОФОЛ'&&/^14\./.test(product.category)&&/^00-000002(?:65|67|69|70|71|72|82|83|84|85)$/.test(code)&&/Black/i.test(product.name)&&/^https:\/\/(?:www\.izoteh\.pro\/(?:rulon-penofol-black-tip-[ac]-[a-z0-9-]+|vspenennyy-polietilen\/zavod-lit\/rulon-penofol-black-tip-c)|izomir-zavod\.ru\/product\/list-penofol-black-tip-a-evroblok-(?:20|30|40)-mm-0-6x1-m\/)$/.test(source))||(brand==='VALTEC'&&/^14\./.test(product.category)&&((/^VT\.SP\.02[BR]\.1809$/.test(code)&&/^https:\/\/valtec\.ru\/catalog\/sistemy_(?:polipropilenovyh_truboprovodov|metallopolimernyh_i_polimernyh_truboprovodov)\/teploizolyaciya_dlya_trub\/teploizolyaciya_valtec_super_protekt_(?:krasnaya|sinyaya)_v_otrezkah\.html$/.test(source))||(/^VT\.LAR\.4850\.[BR]$/.test(code)&&source==='https://valtec.ru/catalog/tehnicheskaya_teploizolyaciya/teploizolyaciya/lenta_armirovannaya_samokleyashayasya.html')))||(brand==='GEBO'&&/^22\./.test(product.category)&&/^01\.260\.28\.0[789]$/.test(code)&&source==='https://www.gebo.group/en/p/Cast-iron-sealing-clamp-short-version-for-steel-pipe-Type-DSK-with-EPDM-Sealing/01.260.28.01'));
const isWater53=!!exact&&((brand==='ARROWHEAD'&&/^05\./.test(product.category)&&/Arrowhead/i.test(product.name)&&/^F[AF]75M(?:08|10|14|16|18|20|22)-RUS$/.test(code)&&/^https:\/\/arrow-head\.ru\/catalogs\/krany\/seriya-(?:fa|ff)\/[a-z0-9-]+\/$/.test(source))||(brand==='ДЖИЛЕКС'&&/^19\./.test(product.category)&&/Оголовок скважинный/.test(product.name)&&/^(?:600[2-5]|601[569]|6100)$/.test(code)&&/^https:\/\/boiler-gas\.ru\/content\/Docs\/catalog-jeelex-2021-3\.pdf#page=[56]$/.test(source))||(brand==='VALTEC'&&/^12\./.test(product.category)&&/^VHM-T-15\/(?:0,6|1,5)-(?:С-)?[ОП]$/.test(code)&&/^https:\/\/valtec\.ru\/catalog\/pribory_ucheta\/teploschetchiki\/teploschetchik_kvartirnyj_s_tahometricheskim_rashodomerom_(?:dlya_ustanovki_na_obratnyj_truboprovod_vhm_t|i_vyhodom_rs_485)\.html$/.test(source))||(brand==='RIDVAL'&&/^18\./.test(product.category)&&/^ЭМ(?:0050|0065|0100|0150|0200|0300)0403$/.test(code)&&/RVD M(?:05|07|10|15|20|30)\.24 380В/.test(product.name)&&source==='https://ridval.ru/katalog/elektroprivodyi/elektroprivod-rvd-m.html'));
const isPumps54=!!exact&&/^19\./.test(product.category)&&((brand==='ДЖИЛЕКС'&&/^(?:850[023]|300[01]|370[01]|4017|4022|4721|475[12]|4001|7014|7151|981[34]|900[28]|911[0145])$/.test(code)&&/^https:\/\/www\.c-o-k\.ru\/library\/catalogs\/dzhileks\/33034\/118050\.pdf#page=(?:23|39|40|45|46|47|51|116|117|129|135|151|152)$/.test(source))||(brand==='JEMIX'&&((/^(?:ВН-[34]-[0-9-]+|CP-158|TBC3-5 WAYS)$/.test(code)&&/^https:\/\/jemix\.ru\/images\/A5Jemix\.pdf#page=(?:5|7|10|11)$/.test(source))||(/^(?:FESTOCK-750|CUT-1100|CUT-1500|SUPERCUT-1800|SUPERCUT-2200)$/.test(code)&&/^https:\/\/jemix\.ru\/ru\/produktsiya\/fekalnye-nasosy\/fekal-nyj-nasos-jemix-serii-(?:festock-dlya-tyazhelykh-uslovij|cut-s-rezhushchim-nozhom|supercut-s-rezhushchim-nozhom-tipa-grinder)$/.test(source))))||(brand==='Shinhoo'&&product.brand===brand&&/^(?:7121200[13456]|71223001)$/.test(code)&&/^https:\/\/shinhoopump\.ru\/upload\/iblock\/2ba\/aviao1aszusy6ajpwrg1f08oc7kw08ed\/[A-Za-z0-9%]+\.pdf#page=19$/.test(source)));
const isVerifiedWeb=!!exact&&/^\/assets\/catalog-verified\/[a-f0-9]{24}\.jpg$/.test(image)&&(isPumps54||isWater53||isIns52||isLit51||isGebo50||isFitting49||isHeat48||isHeat47||isPpr46||isSewer45||isCimmCatalog||isInsulationCatalog||isMeterCatalog||isRidvalCatalog||isTilitCatalog||isPenLit||isHydroDealer||isRommerType30||isLdCatalog||isRoyalCatalog||isSvkGray||/^https:\/\/(?:santehstandart\.com|rtp\.ru|hemkor\.ru|indigorus\.ru|baxi\.ru|decast\.com|aniplast\.ru|jeelex\.ru|www\.santehgud\.ru|sanriks\.ru|fwater\.ru|www\.fit-instrument\.ru|slt-aqua\.ru|tenrad\.ru|www\.proaqua\.pro)\//.test(source));
const isRtpWeb=brand==='РТП'&&!!exact&&/^\d+$/.test(code)&&image==='/assets/catalog-rtpweb/rtp-'+code+'.jpg'&&/^https:\/\/rtp\.ru\/product\/[a-z0-9_-]+\/$/.test(source);
const isRtpAsset=brand==='РТП'&&typeof image==='string'&&/^\/assets\/catalog-rtp\/rtp-\d+\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/dn\.ru\/storage\/certificates\/rtp\/fitingi\/cat-rtp-2025\.pdf#page=\d+$/.test(source);
const isMviWeb=brand==='MVI'&&product.brand===brand&&!!exact&&/^[A-Z0-9.-]+$/.test(code)&&image==='/assets/catalog-mviweb/mvi-'+code.toLowerCase().replaceAll('.','-')+'.jpg'&&/^https:\/\/mvi-rus\.ru\/catalog\/[a-zA-Z0-9_/-]+\.html$/.test(source);
const isMviAsset=isMviWeb||brand==='MVI'&&typeof image==='string'&&/^\/assets\/catalog-mvi\/mvi-\d+\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/www\.mvi-rus\.ru\/upload\/MVI_technical_catalog_2025\.pdf#page=\d+$/.test(source);
const isValtecPrice=brand==='VALTEC'&&product.brand===brand&&!!exact&&/^\/assets\/catalog-vprice\/vp-\d+-\d+\.jpg$/.test(image)&&source==='https://valtec.ru/document/valtec-full-price-2026-12-03.xlsx';
const isValtecAsset=isValtecPrice||brand==='VALTEC'&&typeof image==='string'&&/^\/assets\/catalog-valtec\/valtec-(?:tech-)?\d+\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/valtec\.ru\/document\/(?:Catalog_VALTEC|TechCat_compressed)\.pdf#page=\d+$/.test(source);
const isProaquaAsset=brand==='PRO AQUA'&&typeof image==='string'&&/^\/assets\/catalog-proaqua\/proaqua-(?:(?:37360|35609|35610)-)?\d+\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/www\.c-o-k\.ru\/library\/catalogs\/egoplast\/(?:37360\/136365\.pdf\?download|35609\/130264\.pdf|35610\/130265\.pdf)#page=\d+$/.test(source);
const isDendorAsset=brand==='DENDOR'&&typeof image==='string'&&/^\/assets\/catalog-dendor\/dendor-(47gv|017w|010c|012f|kms|021y)\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/dn\.ru\/storage\/certificates\/dendor\/klapany\/catalog\.pdf#page=(24|68|142|146|168|200)$/.test(source);
const isAquabrightAsset=brand==='АКВАБРАЙТ'&&typeof image==='string'&&/^\/assets\/catalog-aq\/aq-\d+(?:-\d+){1,4}\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/aquabright\.ru\/catalogs\/Aqua%202024%20web%20A5\.pdf#page=\d+$/.test(source);
const isJemixAsset=brand==='JEMIX'&&typeof image==='string'&&/^\/assets\/catalog-jem\/jem-\d+(?:-\d+){1,4}\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/dn\.ru\/storage\/certificates\/jemix\/nasosy\/katalog-nasosy-jemix\.pdf#page=\d+$/.test(source);
const isAlcadrainAsset=brand==='ALCADRAIN'&&typeof image==='string'&&/^\/assets\/catalog-al\/al-\d+(?:-\d+){1,4}\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/www\.domotex\.ru\/upload\/docs\/Alca-catalog-2023\.pdf#page=\d+$/.test(source);
const isEnolgasAsset=brand==='ENOLGAS'&&typeof image==='string'&&/^\/assets\/catalog-en\/en-\d+(?:-\d+){1,4}\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/valtec\.ru\/document\/TechCat_compressed\.pdf#page=\d+$/.test(source);
const isUnioAsset=brand==='PRO AQUA'&&!!exact&&/^UNIO\s/i.test(product.name)&&typeof image==='string'&&/^\/assets\/catalog-unio\/unio-\d+-\d+\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/www\.c-o-k\.ru\/library\/catalogs\/egoplast\/36688\/133967\.pdf#page=(12|13|14|15)$/.test(source);
const isReonAsset=brand==='REON'&&!!exact&&/\bREON\b/i.test(product.name)&&typeof image==='string'&&/^\/assets\/catalog-reonp?\/reonp?-\d+(?:-\d+){1,4}\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/reon-armatura\.ru\/upload\/iblock\/(?:cbe\/tavnw4kysmq5l1t1lpboiuck91hs3icz\/REON_KATALOG_2026-23\.06\.2026\.pdf|df1\/nkr0hx1xgx7a3ab20g2aotretzybzjls\/Prays_REON_01\.12\.26\.pdf)#page=\d+$/.test(source);
const isStilteAsset=brand==='PRO AQUA'&&!!exact&&/\bStilte\b/i.test(product.name)&&typeof image==='string'&&/^\/assets\/catalog-stil\/stil-[67]-\d+\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/www\.c-o-k\.ru\/library\/catalogs\/egoplast\/36683\/133961\.pdf#page=[67]$/.test(source);
const isJeelexAsset=brand==='ДЖИЛЕКС'&&!!exact&&/джилекс/i.test(product.name)&&typeof image==='string'&&/^\/assets\/catalog-je(?:price)?\/je(?:price)?-\d+-\d+\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/(?:jeelex\.ru\/upload\/iblock\/bba\/44hgt55g149hqxnwlobjk3a4we2gvgv9\/KATALOG-1\.12_2026-20kh21-s-oblozhkoy\.pdf|www\.c-o-k\.ru\/library\/catalogs\/dzhileks\/36744\/134051\.pdf)#page=\d+$/.test(source);
const isWesterAsset=brand==='WESTER'&&!!exact&&/\bWESTER\b/i.test(product.name)&&typeof image==='string'&&/^\/assets\/catalog-westp?\/westp?-\d+-\d+\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/dn\.ru\/storage\/certificates\/wester\/(?:baki\/baki-wester-2015-katalog\.pdf|gidroakkumulyatory\/pasport-premium_wav_wao\.pdf)#page=\d+$/.test(source);
const isDecastAsset=brand==='ДЕКАСТ'&&!!exact&&/декаст/i.test(product.name)&&typeof image==='string'&&/^\/assets\/catalog-decast\/decast-\d+-\d+\.jpg$/.test(image)&&typeof source==='string'&&/^https:\/\/dn\.ru\/storage\/pasport\/dekast\/katalog_decast\.pdf#page=\d+$/.test(source);
if((isUnioAsset||isReonAsset||isStilteAsset||isJeelexAsset||isWesterAsset||isVerifiedWeb||isRtpWeb||isDecastAsset)&&product.brand&&product.brand!=='Бренд не указан'&&product.brand!==brand)continue;
if(typeof image!=='string'||(!image.startsWith('https://')&&!isKaldeAsset&&!isRommerAsset&&!isRtpAsset&&!isMviAsset&&!isValtecAsset&&!isProaquaAsset&&!isDendorAsset&&!isAquabrightAsset&&!isJemixAsset&&!isAlcadrainAsset&&!isEnolgasAsset&&!isUnioAsset&&!isReonAsset&&!isStilteAsset&&!isJeelexAsset&&!isWesterAsset&&!isVerifiedWeb&&!isRtpWeb&&!isDecastAsset)||typeof source!=='string'||!source.startsWith('https://'))continue;
if((isRommerAsset||isRtpAsset||isMviAsset||isValtecAsset||isProaquaAsset||isDendorAsset||isAquabrightAsset||isJemixAsset||isAlcadrainAsset||isEnolgasAsset)&&product.brand!==brand)continue;
product.image=image;
if(isKaldeAsset||isRommerAsset||isRtpAsset||isMviAsset||isValtecAsset||isProaquaAsset||isDendorAsset||isAquabrightAsset||isJemixAsset||isAlcadrainAsset||isEnolgasAsset||isUnioAsset||isReonAsset||isStilteAsset||isJeelexAsset||isWesterAsset||isVerifiedWeb||isRtpWeb||isDecastAsset){
product.image_source_url=source;
product.image_caption=brand==='TENRAD'&&scope==='series'?'Фото серии TENRAD. Размер и комплектация указаны в карточке.':isPumps54?(scope==='exact'?'Фото модели '+brand:'Фото серии '+brand+'. Точное исполнение указано в карточке.'):isWater53?(scope==='exact'?'Фото модели '+brand:'Фото серии '+brand+'. Точное исполнение указано в карточке.'):isIns52?(/^VT\.LAR\./.test(code)?'Фото серии VALTEC: показаны оба цвета. Цвет товара указан в названии.':'Фото серии '+brand+'. Точное исполнение указано в карточке.'):isLit51?'Фото серии '+brand+'. Точное исполнение указано в карточке.':isGebo50?'Фото серии GEBO Quick TK (QT). Точные размеры указаны в карточке.':isFitting49?(scope==='series'?'Фото серии '+brand+'. Точное исполнение указано в карточке.':'Фото модели '+brand):isHeat48?(scope==='series'?'Фото серии '+brand+'. Точное исполнение указано в карточке.':'Фото модели '+brand):isHeat47?(scope==='series'?'Фото серии '+brand+'. Точное исполнение указано в карточке.':'Фото модели '+brand):isPpr46?(scope==='exact'?'Фото комплектации '+brand:'Фото серии '+brand+'. Точный размер и исполнение указаны в карточке.'):isSewer45?'Фото серии '+brand+'. Точный размер и исполнение указаны в карточке.':isCimmCatalog?(scope==='exact'?'Фото модели CIMM':'Фото серии CIMM. Объём и исполнение указаны в карточке.'):isInsulationCatalog?'Фото серии '+brand+'. Точный размер указан в карточке.':isMeterCatalog?(scope==='exact'?'Фото комплектации с сайта МЕТЕР':/\/product\/meter-(?:vk|sv)-/.test(source)?'Фото прибора МЕТЕР. Комплектность указана в карточке.':'Фото серии МЕТЕР. Шкала, размер и исполнение указаны в карточке.'):isRidvalCatalog?'Фото серии RIDVAL. Точный размер и исполнение указаны в карточке.':isTilitCatalog?'Фото серии ТИЛИТ из каталога завода ЛИТ. Точный размер указан в карточке.':isPenLit?'Фото серии «Пенофол». Точный размер указан в карточке.':isHydroDealer?'Фото серии «Гидротек». Точные параметры указаны в карточке.':isRommerType30&&scope==='series'?'Фото серии ROMMER Compact, тип 30. Точный размер указан в карточке.':isLdCatalog&&scope==='series'?'Фото серии LD. Исполнение и размер указаны в карточке.':isRoyalCatalog?'Фото серии Royal Thermo. Размер и число секций указаны в карточке.':isSvkGray?'Фото серии PRO AQUA Grise':isValtecPrice?'Фото серии из прайса VALTEC':isAlcadrainAsset&&scope==='exact'?'Фото модели из каталога ALCADRAIN':isAlcadrainAsset&&/^APZ(?:10|18)-/.test(code)?'Фото желоба ALCADRAIN. Решётка входит в комплект.':'Фото серии из каталога '+(isKaldeAsset?'Kalde':brand);
}else if(['tmb-spb.ru','www.fwater.ru','fwater.ru','inrusstrade.ru','kranikoff.ru','lunda.ru','sanriks.ru','www.santehgud.ru','santehgud.ru','santex-house.ru','www.santex-house.ru'].includes(new URL(source).hostname)){
product.image_source_url=source;
product.image_caption='Фото серии';
}else{
product.manufacturer_url=source;
}
product.image_scope=scope;
if(!isTilitCatalog&&!isRidvalCatalog&&!isMeterCatalog&&!isInsulationCatalog&&!isCimmCatalog&&!isSewer45&&!isPpr46&&!isHeat47&&!isHeat48&&!isFitting49&&!isLit51&&!isWater53&&!isPumps54)product.brand=brand;
break;
}
}

if(product.brand==='MVI'&&String(product.sku||'').toUpperCase().startsWith('SS.'))product.category='21. Системы из нержавеющей стали';
return product;
});
};
if(detailPage){
window.TD_PRODUCTS_PROMISE=basePromise.then(base=>
fetch('/enrichment-index.json',{cache:'force-cache'}).then(r=>r.ok?r.json():({})).catch(()=>({})).then(index=>{
const names=[...new Set(index[requestedSku]||[])];
return Promise.all([fetchPatches(names),officialPromise,photoPromise]).then(([patches,official,photos])=>mergeProducts(base,patches,official,photos));
})
);
}else{
window.TD_PRODUCTS_PROMISE=Promise.all([
basePromise,
fetch('/enrichment-index.json',{cache:'force-cache'}).then(r=>r.ok?r.json():({})).catch(()=>({}))
]).then(([base,index])=>{
const relevant=(base.products||[]).filter(p=>p.published!==false&&(exactCategory?p.category===exactCategory:(group==='all'||groupFor(p.category)===group)));
const names=[...new Set(relevant.flatMap(p=>index[String(p.sku||'')]||[]))];
return Promise.all([fetchPatches(names),officialPromise,photoPromise]).then(([patches,official,photos])=>mergeProducts(base,patches,official,photos));
});
}
})();