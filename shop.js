const el=id=>document.getElementById(id);
const elem=(tag,text)=>{const node=document.createElement(tag);if(text)node.textContent=text;return node};
const action=(label,fn)=>{const b=elem('button',label);b.onclick=fn;return b};
const byId=new Map(products.map(p=>[p.sku,p]));
const old=['L10931A00098597YG999','L20911A5360068950999','K20931A0024054AQE999'];
let storedCart;
try { storedCart=JSON.parse(localStorage.getItem('alpineProductCart')||'[]'); } catch { storedCart=[]; }
let cart=(Array.isArray(storedCart)?storedCart:[]).filter(x=>x&&Number.isSafeInteger(x.qty)&&x.qty>0).map(x=>({...x,sku:x.sku?.startsWith('legacy')?old[Number(x.sku.slice(6))]:x.sku||old[x.i]})).filter(x=>byId.has(x.sku));
function count(){el('bag').textContent='장바구니 ('+cart.reduce((n,x)=>n+x.qty,0)+')'}
function save(){try { localStorage.setItem('alpineProductCart',JSON.stringify(cart)); } catch {} count()}
function openPanel(){
 const panel=el('panel');
 if(!panel.open)panel.showModal();
}
function productAddress(sku){
 return 'product.html?sku='+encodeURIComponent(sku);
}
const won = new Intl.NumberFormat('ko-KR');
function priceText(product) {
 if(!Number.isSafeInteger(product.officialPrice))return '가격 미정';
 return won.format(product.officialPrice)+'원';
}
function photo(p){const img=elem('img');img.loading='lazy';img.src=p.img;img.alt=p.name;img.onerror=()=>{img.replaceWith(elem('p','제품 사진 준비 중'))};return img}
function basket(){const box=el('body');box.replaceChildren(elem('h2','장바구니'));cart.forEach((x,i)=>{let row=elem('div',byId.get(x.sku).name+' · '+priceText(byId.get(x.sku))+(x.size?' · '+sizeLabel(x.size):'')+' / '+x.qty+'개');row.className='row';row.append(action('삭제',()=>{cart.splice(i,1);save();basket()}));box.append(row)});box.append(elem('p',cart.length?'담아 둔 상품입니다. 판매 시작 후 주문할 수 있습니다.':'아직 담은 상품이 없습니다.'));openPanel()}
function sizeLabel(size){return size==='UNI'?'원 사이즈':size}
const models = new Map();
for(const product of products){
 const model = product.sku.slice(0,-3);
 if(!models.has(model))models.set(model,[]);
 models.get(model).push(product);
}
function colorVariants(product){
 return models.get(product.sku.slice(0,-3));
}
const palette = {
 '블랙':'#080808','베이지':'#d9c7ac','브라운':'#80563e','네이비 블루':'#182843',
 '카멜 베이지':'#b69573','매트 블랙':'#222','화이트 아이보리':'#f3eee3','그레이':'#919191',
 '라이트 블루':'#b5d4ed','샤이니 트랜스페어런트 오프 화이트':'#f6f5ef','라이트 핑크':'#f6dce1',
 '멀티컬러':'linear-gradient(135deg,#a4494e,#e2c46f,#507964,#435f90)','옐로':'#f5cf3a',
 '메탈릭 블랙':'#303136','다크 그레이':'#48494d','라이트 베이지':'#ebe0d1','실버':'#bfc2c8',
 '다크 블루':'#243858','화이트':'#fff','매트 레드':'#ab3339','올리브 그린':'#686d44',
 'Beige':'#d9c7ac','Grey':'#919191','다크 브라운':'#483124','레드':'#c62932',
 '핑크':'#eac4cc','블루':'#3766a2','데님 블루':'#4a6c91','보르도':'#682334',
 '라일락':'#c8afde','다크 그린':'#1e493c','스카이 블루':'#87c6eb','베이지 그레이':'#b6aca0',
 '그린':'#397356','샌드 베이지':'#cdb899','다크 라일락':'#856998','오렌지':'#ec802d',
 '세이지 그린':'#9fae92','파스텔 블루':'#c5dcec','나이트 블루':'#121b30','파우더 블루':'#afc9e0',
 '라이트 브라운':'#b48969','샤이니 블랙':'#181819','카키':'#777653','매트 실버':'#b5b7b9',
 '라이트 그레이':'#d4d5d7','에메랄드 그린':'#118264','오프 화이트':'#f7f4ed','오프화이트':'#f7f4ed',
 '엘로':'#f5cf3a','모브':'#ad839f','브라이트 핑크':'#ec5495','더스티 블루':'#7994ad',
 '아이스 그레이':'#e3e8eb','퍼플':'#75508e',
 '버건디':'#702335','토프':'#978575','스파클리 실버':'#d4d6da','올리브 브라운':'#736041',
 '루비 레드':'#a7193b','옵티컬 화이트':'#fff','블루에트':'#285db5','오커 옐로':'#c69632',
 '잉크 블루':'#162944','워터 그린':'#9bcfc0','라임 그린':'#b8d855','로즈 핑크':'#da8e9e','라이트 그린':'#bdd9ad'
};
function swatchFill(label){
 const shades=label.split('&').map(name=>palette[name.trim()]);
 if(shades.some(shade=>!shade))return null;
 if(shades.length===1)return shades[0];
 const stops=shades.map((shade,i)=>shade+' '+100*i/shades.length+'% '+100*(i+1)/shades.length+'%');
 return 'linear-gradient(90deg,'+stops.join(',')+')';
}
const framingCache=new Map();
const sample=document.createElement('canvas');
sample.width=120;
sample.height=180;
const sampleContext=sample.getContext('2d',{willReadFrequently:true});

function measureProduct(pixels,width,height){
 const [red,green,blue]=pixels;
 const rows=new Uint16Array(height);
 const columns=new Uint16Array(width);
 for(let y=0;y<height;y++){
  for(let x=0;x<width;x++){
   const offset=(y*width+x)*4;
   if(pixels[offset+3]<128)continue;
   const difference=Math.max(Math.abs(pixels[offset]-red),
    Math.abs(pixels[offset+1]-green),Math.abs(pixels[offset+2]-blue));
   if(difference>14 || pixels[3]<128){
    rows[y]++;
    columns[x]++;
   }
  }
 }
 function shift(counts){
  const first=counts.findIndex(count=>count>=3);
  if(first<0)return 0;
  let last=counts.length-1;
  while(counts[last]<3)last--;
  // Leave edge-to-edge photography in its original framing.
  if(first<2 || last>=counts.length-2)return 0;
  return (counts.length-1-last-first)*50/counts.length;
 }
 return {x:shift(columns),y:shift(rows),background:pixels[3]<128?'#f7f8f3':'rgb('+[red,green,blue].join(',')+')'};
}
function cardPhoto(product){
 const box=elem('div');
 box.className='card-photo';
 const image=elem('img');
 image.alt=product.name;
 image.loading='lazy';
 image.crossOrigin='anonymous';
 image.onload=()=>{
  if(!sampleContext || !image.crossOrigin)return;
  let framing=framingCache.get(product.img);
  if(!framing){
   sampleContext.clearRect(0,0,sample.width,sample.height);
   sampleContext.drawImage(image,0,0,sample.width,sample.height);
   const pixels=sampleContext.getImageData(0,0,sample.width,sample.height);
   framing=measureProduct(pixels.data,sample.width,sample.height);
   framingCache.set(product.img,framing);
  }
  box.style.backgroundColor=framing.background;
  image.style.left=framing.x+'%';
  image.style.top=framing.y+'%';
 };
 image.onerror=()=>image.replaceWith(photo(product));
 box.append(image);
 image.src=product.img;
 return box;
}
function productCard(product){
 const card=elem('article');
 card.className='card';
 const link=elem('a');
 const row=elem('div');
 row.className='swatches';
 row.setAttribute('role','group');
 row.setAttribute('aria-label','색상 선택');
 function select(variant){
  link.href=productAddress(variant.sku);
  link.setAttribute('aria-label',variant.name+' '+priceText(variant));
  const copy=elem('div');
  copy.className='copy';
  copy.append(elem('small',variant.dept+' · '+variant.type),elem('h3',variant.name),elem('p',priceText(variant)));
  link.replaceChildren(cardPhoto(variant),copy);
  for(const button of row.children){
   button.setAttribute('aria-pressed',String(button.dataset.sku===variant.sku));
  }
 }
 for(const variant of colorVariants(product)){
  const button=action('',()=>select(variant));
  button.dataset.sku=variant.sku;
  button.title=variant.color;
  button.setAttribute('aria-label',variant.color);
  const fill=swatchFill(variant.color);
  if(fill){
   const chip=elem('span');
   chip.style.background=fill;
   button.append(chip);
  }else button.textContent=variant.color;
  row.append(button);
 }
 card.append(link,row);
 select(product);
 return card;
}
function detail(product, variants) {
 const box=el('productPage');
 document.title=product.name+' | moncler';
 // Moncler color variants have the same model and fabric code before the 3-character color code.
 const colors=variants || colorVariants(product);
 const colorSelect=elem('select');
 colorSelect.setAttribute('aria-label','색상');
 for(const variant of colors){
  const label=variant.color || '색상 확인 중';
  colorSelect.add(new Option(label,variant.sku));
 }
 colorSelect.value=product.sku;
 colorSelect.onchange=()=>{
  const variant=byId.get(colorSelect.value);
  history.replaceState(null,'',productAddress(variant.sku));
  detail(variant,colors);
 };
 const sizeSelect=elem('select');
 sizeSelect.setAttribute('aria-label','공식몰 사이즈');
 const sizes=[...new Set(product.sizes||[])];
 sizeSelect.add(new Option(sizes.length?'사이즈 선택':'사이즈 미등록',''));
 for(const size of sizes)sizeSelect.add(new Option(sizeLabel(size),size));
 sizeSelect.disabled=!sizes.length;
 const options=elem('dl');
 options.className='product-options';
 const colorField=elem('dd');
 colorField.append(colorSelect);
 const sizeField=elem('dd');
 sizeField.append(sizeSelect);
 options.append(elem('dt','색상'),colorField);
 if(sizes.length)options.append(elem('dt','공식몰 사이즈'),sizeField);
 if(product.partialSizes)sizeField.append(elem('small','공식몰에서 확인한 일부 사이즈입니다. 실제 재고는 입고 후 안내됩니다.'));

 const add=action('장바구니 담기',()=>{
  const size=sizeSelect.value;
  if(!size)return;
  const line=cart.find(x=>x.sku===product.sku&&x.size===size);
  if(line)line.qty++;
  else cart.push({sku:product.sku,size,qty:1});
  save();
  basket();
 });
 add.disabled=!sizeSelect.value;
 sizeSelect.onchange=()=>{add.disabled=!sizeSelect.value};
 const layout=elem('article');
 layout.className='product-detail';
 const visual=elem('div');
 visual.className='product-detail-photo';
 visual.append(photo(product));
 const info=elem('div');
 info.className='product-detail-info';
 add.className='product-detail-add';
 const specs=elem('details');
 let information=specs;
 specs.open=false;
 specs.append(elem('summary','상세정보 및 관리 방법'),elem('p',product.name),
  elem('p',[product.dept,product.type,product.color].filter(Boolean).join(' · ')));
 if(sizes.length)specs.append(elem('h3','사이즈'),elem('p',sizes.map(sizeLabel).join(' · ')));
 const facts=productFacts[product.sku];
 if(!facts?.care)specs.firstElementChild.textContent='상품 상세정보';
 if(facts?.description)specs.firstElementChild.after(elem('p',facts.description));
 if(facts?.features?.length)specs.append(elem('h3','제품 특징'),elem('p',facts.features.join(' · ')));
 if(facts?.fit)specs.append(elem('h3','핏과 착용 정보'),elem('p',facts.fit));
 if(facts?.material)specs.append(elem('h3','소재'),elem('p',facts.material));
 if(facts?.care)specs.append(elem('h3','관리 방법'),elem('p',facts.care));
 specs.append(elem('small','품번 '+product.sku));
 if(product.sku==='L10931A00098597YG999'){
  visual.classList.add('gly-gallery');
  const views=[[2,'제품 정면'],[0,'전신 착용'],[3,'착용 정면'],[4,'착용 뒷면'],[1,'후드 디테일'],[5,'가슴 로고 디테일']];
  const main=elem('img');
  const thumbs=elem('div');
  thumbs.className='gly-thumbs';
  function show(index){
   const [file,label]=views[index];
   main.src='glygosse/'+file+'.webp';
   main.alt='Glygosse 블랙 · '+label;
   Array.from(thumbs.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  }
  views.forEach(([file,label],i)=>{
   const button=action('',()=>show(i));
   button.setAttribute('aria-label',label+' 보기');
   const thumbnail=elem('img');
   thumbnail.src='glygosse/'+file+'.webp';
   thumbnail.alt='';
   button.append(thumbnail);
   thumbs.append(button);
  });
  show(0);
  visual.replaceChildren(main,thumbs);
  specs.open=false;
  specs.replaceChildren(elem('summary','상세정보 및 관리 방법'),
   elem('p','가벼운 롱그 세종 나일론으로 만든 슬림핏 다운 베스트입니다. 후드와 앞면 지퍼, 지퍼 포켓을 갖췄습니다.'),
   elem('h3','사이즈와 핏'),elem('p','칼라부터 밑단까지 59cm입니다. 착용 모델은 키 174cm이며 0 사이즈를 입었습니다.'),
   elem('h3','소재'),elem('p','겉감·안감·후드 안감은 나일론 100%입니다. 몸판 충전재는 거위솜털 90%와 깃털 10%, 디테일 충전재는 폴리에스테르 100%입니다.'),
   elem('h3','관리 방법'),elem('p','손세탁 후 그늘에 평평하게 눕혀 말리세요. 다림질은 스팀 없이 110°C 이하로 해주세요. 표백, 건조기 사용, 드라이클리닝 및 전문 물세탁은 금지됩니다.'),
   elem('small','이탈리아 제조 · 품번 '+product.sku));

 }
 else {
  visual.classList.add('gly-gallery');
  const main=visual.firstElementChild;
  main.onerror=()=>{if(main.dataset.preview && main.src!==main.dataset.preview)main.src=main.dataset.preview};
  const thumbs=elem('div');
  thumbs.className='gly-thumbs';
  thumbs.hidden=true;
  const key=encodeURIComponent(product.sku);
  const photos=[product.img,...[1,2,3,4,5].map(n=>{
   const asset=key+'_'+n;
   return 'https://moncler-cdn.thron.com/api/v1/content-delivery/shares/dpx6uv/contents/'+asset+'/image/'+asset;
  })];
  photos.forEach((src,index)=>{
   const label=index?'추가 사진 '+index:'대표 사진';
   const button=action('',()=>{
    main.dataset.preview=image.src;
    main.src=index?src+'?w=1000':src;
    main.alt=product.name+' · '+label;
    for(const other of thumbs.children)other.setAttribute('aria-pressed',String(other===button));
   });
   button.setAttribute('aria-label',label+' 보기');
   button.setAttribute('aria-pressed',String(index===0));
   const image=elem('img');
   image.alt='';
   button.hidden=true;
   image.onload=()=>{button.hidden=false;thumbs.hidden=thumbs.querySelectorAll('button:not([hidden])').length<2};
   image.src=index?src+'?w=180':src;
   button.append(image);
   thumbs.append(button);
  });
  visual.append(thumbs);
 }
 const raven=product.sku==='L20911A00141599Q0999';
 if(raven){
  specs.open=false;
  specs.replaceChildren(elem('summary','상세정보 및 관리 방법'),
   elem('p','어깨의 삼색 파이핑과 탈부착 후드가 특징인 쇼트 다운 재킷입니다. 주머니는 숨은 버튼으로 여미며 소맷단에는 신축성이 있습니다.'),
   elem('h3','소재'),elem('p','겉감과 몸판·후드 안감은 나일론 100%입니다. 충전재는 거위솜털 90%와 깃털 10%입니다.'),
   elem('h3','관리 방법'),elem('p','30°C 이하에서 약한 코스로 세탁한 뒤 그늘에 눕혀 말리세요. 다림질은 스팀 없이 110°C 이하로 해주세요. 표백제, 건조기, 드라이클리닝은 사용할 수 없습니다. 전문 물세탁은 약한 코스를 이용하세요.'),
   elem('small','품번 '+product.sku));
 }
 {
  const guide=elem('details');
  guide.append(elem('summary','내 사이즈 찾기'));
  const mens=product.dept==='남성';
  const numbered=(mens || product.dept==='여성') && ['아우터','의류','스키웨어'].includes(product.type) && sizes.length && sizes.every(size=>/^(00|[0-8])$/.test(size));
  const fit=raven?'레귤러 핏 · 키 186cm 모델이 3 사이즈를 착용했습니다. 칼라부터 밑단까지 65cm입니다.':product.sku==='L10931A00098597YG999'?'슬림핏 · 키 174cm 모델이 0 사이즈를 착용했습니다.':facts?.fit;
  if(fit)guide.append(elem('h3','이 상품의 핏과 착용 정보'),elem('p',fit));
  guide.append(elem('p',sizes.length?'이 상품의 공식몰 표기 사이즈 · '+sizes.map(sizeLabel).join(' / '):'등록된 사이즈 정보가 없습니다.'));
  if(numbered){
  guide.append(elem('p','팔 아래로 줄자를 수평으로 둘러 가슴둘레를 잰 뒤, 아래 신체 치수와 비교해 보세요.'));
  const table=elem('table');
  table.append(elem('caption',product.dept+' 사이즈 가이드 · 단위 cm'));
  const head=table.createTHead().insertRow();
  for(const title of ['사이즈','KR','가슴','허리','힙'])head.append(elem('th',title));
  const body=table.createTBody();
  for(const values of mens?[['00','XXS',84,72,88],['0','XS',88,76,92],['1','S',92,80,96],['2','M',96,84,100],['3','L',100,88,104],['4','XL',106,94,110],['5','XXL',112,100,116],['6','3XL',118,106,122],['7','4XL',124,112,128],['8','5XL',128,116,132]]:[['00','XXS',82,63,88],['0','XS',86,67,92],['1','S',90,71,96],['2','M',94,75,100],['3','L',98,79,104],['4','XL',102,83,108],['5','XXL',108,89,114]]){
   if(!sizes.includes(values[0]))continue;
   const row=body.insertRow();
   for(const value of values)row.insertCell().textContent=value;
  }
  {
   const picker=elem('select');
   const label=elem('label','평소 입는 국내 사이즈 ');
   picker.add(new Option('선택해 주세요',''));
   for(const row of body.rows)picker.add(new Option(row.cells[1].textContent,row.cells[0].textContent));
   const result=elem('p');
   result.setAttribute('aria-live','polite');
   picker.onchange=()=>{
    result.textContent='';
    for(const row of body.rows){
     const cells=Array.from(row.cells,cell=>cell.textContent);
     const selected=cells[0]===picker.value;
     row.classList.toggle('size-match',selected);
     if(selected)result.textContent='몽클레르 '+cells[0]+' · 가슴 '+cells[2]+'cm / 허리 '+cells[3]+'cm / 힙 '+cells[4]+'cm';
    }
   };
   label.append(picker);
   guide.append(label,result,elem('p','허리는 가장 가는 부분, 힙은 가장 넓은 부분을 수평으로 재세요. 표의 수치는 신체 둘레 기준입니다.'));
  }
  guide.append(table);
  }else if(product.url){
   const link=elem('a',product.international?'해외 공식몰에서 사이즈 확인':'공식 상품 페이지에서 사이즈 확인');
   link.href=product.url;
   link.target='_top';
   link.rel='noreferrer';
   guide.append(link);
  }
  const shipping=elem('details');
  shipping.append(elem('summary','배송 및 반품'),elem('p','입고 준비 중입니다. 배송 일정과 배송비, 반품 접수 방법은 판매 시작 전에 안내합니다.'));
  information=elem('section');
  information.className='gly-information size-guide';
  information.setAttribute('aria-label','상품 안내');
  information.append(specs,guide,shipping);
 }
 const category=elem('a',[product.dept,product.type].join(' / '));
 category.className='detail-category';
 category.href='index.html?view=collection&dept='+encodeURIComponent(product.dept)+'&type='+encodeURIComponent(product.type);
 info.append(category,elem('h1',product.name),elem('strong',priceText(product)));
 if(['historical','previous'].includes(product.priceStatus))info.append(elem('small','입고 시 가격이 달라질 수 있습니다.'));
 info.append(options);
 if(sizes.length)info.append(add);
 if(!sizes.length)info.append(elem('small','사이즈가 등록되면 장바구니에 담을 수 있습니다.'));
 else if(!product.partialSizes)info.append(elem('small','판매가와 구매 가능한 사이즈는 입고 후 안내됩니다.'));
 info.append(information);
 const officialLink=elem('a',product.international?'해외 공식몰에서 제품 보기 ↗':'공식 홈페이지에서 제품 보기 ↗');
 officialLink.className='official-product-link';
 if(product.url) officialLink.href=product.url;
 officialLink.target='_top';
 officialLink.rel='noreferrer';
 const code=elem('input');
 code.readOnly=true;
 code.value=product.sku;
 code.setAttribute('aria-label','공식 상품 품번');
 const status=elem('small');
 status.setAttribute('role','status');
 const copy=action('품번 복사',async()=>{
  try{
   await navigator.clipboard.writeText(product.sku);
   status.textContent='품번을 복사했습니다.';
  }catch{
   code.focus();
   code.select();
   status.textContent='선택된 품번을 복사해 주세요.';
  }
 });
 const lookup=elem('div');
 lookup.className='product-lookup';

 lookup.append(code,copy,status);
 if(product.url) info.append(officialLink);
 info.append(lookup);
 layout.append(visual,info);
 box.replaceChildren(layout);
 if(variants)colorSelect.focus();
}
let categoryMatch=()=>true;
let visible=24;
let selection;
function loadSelection(){
 const navigation=performance.getEntriesByType('navigation')[0];
 const saved=navigation?.type==='reload' ? null : history.state?.selection;
 if(saved?.order?.length===products.length && saved.order.every(sku=>byId.has(sku))){
  visible=saved.visible;
  el('sortProducts').value=saved.sort || '';
  return saved.order.map(sku=>byId.get(sku));
 }
 const shuffled=products.slice();
 for(let i=shuffled.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
 }
 return shuffled;
}
function rememberSelection(){
 const state={order:selection.map(product=>product.sku),visible,sort:el('sortProducts').value};
 history.replaceState({...history.state,selection:state},'');
}
function refreshTypes(){let t=el('type');t.replaceChildren(new Option('전체 품목',''));Array.from(new Set(products.filter(categoryMatch).filter(p=>!el('dept').value||p.dept===el('dept').value).map(p=>p.type))).sort().forEach(x=>t.add(new Option(x,x)))}
function render(){
 const sort=el('sortProducts').value;
 const department=el('dept').value;
 const type=el('type').value;
 const terms=el('query').value.trim().toLowerCase().split(/\s+/);
 // Equal sales counts retain catalog order, including when no sales data exists.
 const source=sort==='sales' ? products : selection;
 const list=source.filter(categoryMatch).filter(product=>{
  if(department && product.dept!==department)return false;
  if(type && product.type!==type)return false;
  const searchable=[product.name,product.color,product.sku,product.dept,product.type].join(' ').toLowerCase();
  return terms.every(term=>searchable.includes(term));
 });
 if(sort==='sales'){
  list.sort((a,b)=>(b.unitsSold ?? 0)-(a.unitsSold ?? 0));
 }else if(sort==='asc' || sort==='desc'){
  list.sort((a,b)=>{
   const left=a.officialPrice;
   const right=b.officialPrice;
   if(!left || !right)return Number(!left)-Number(!right);
   return sort==='asc' ? left-right : right-left;
  });
 }
 el('status').textContent=list.length?'제품 '+list.length.toLocaleString()+'개':'검색 결과가 없습니다.';
 const grid=el('grid');
 grid.replaceChildren();
 for(const product of list.slice(0,visible))grid.append(productCard(product));
 el('more').hidden=visible>=list.length;
}
el('bag').onclick=basket;
count();
if(el('productPage')){
 const sku=new URLSearchParams(location.search).get('sku');
 const product=byId.get(sku);
 if(product)detail(product);
 else el('productPage').append(elem('p','상품을 찾을 수 없습니다.'));
}else{
 selection=loadSelection();
 for(const dept of new Set(products.map(p=>p.dept)))el('dept').add(new Option(dept,dept));
 refreshTypes();
 function resetResults(){
  visible=24;
  render();
 }
 el('dept').onchange=()=>{refreshTypes();resetResults()};
 el('sortProducts').onchange=resetResults;
 el('type').onchange=resetResults;
 el('query').oninput=resetResults;
 el('more').onclick=()=>{visible+=24;render()};
 rememberSelection();
 el('grid').addEventListener('click',event=>{
  if(event.target.closest('a'))rememberSelection();
 });
 render();
}
