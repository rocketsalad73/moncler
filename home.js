const all = () => true;
const named = pattern => p => pattern.test(p.name);
const inDept = dept => p => p.dept === dept;
const vest = named(/다운 베스트|down (?:vest|gilet)/i);
const down = p=>!vest(p) && !/프린트.*티셔츠/.test(p.name)
 && /다운.*(?:재킷|코트|파카)|down.*(?:jacket|coat|parka)/i.test(p.name);
const sections = {};
for (const dept of ['여성','남성']) {
 const groups = [
  ['전체 보기',all],['전체 다운 재킷',down],['쇼트 다운',named(/쇼트 다운|short down/i)],
  ['롱 다운',named(/롱 다운|long down/i)],['라이트웨이트 다운',named(/라이트웨이트 다운|lightweight down/i)],
  ['다운 베스트',vest],['기타 아우터',p=>p.type==='아우터'&&!down(p)&&!vest(p)],
  ...['의류','슈즈','액세서리'].map(t=>[t==='액세서리'?'가방 & 액세서리':t,p=>p.type===t])
 ];
 sections[dept]=groups.map(([name,test])=>[name,p=>p.dept===dept&&test(p)]);
}
sections['아동']=[['전체 보기',p=>['베이비','키즈'].includes(p.dept)],['여아',p=>p.dept==='키즈'&&/여아|girl/i.test(p.name+' '+p.url)],['남아',p=>p.dept==='키즈'&&/남아|boy/i.test(p.name+' '+p.url)],['베이비',inDept('베이비')]];
const grenoble=p=>/\/grenoble\/|그레노블|grenoble/i.test(p.url+' '+p.name);
sections.Grenoble=[['전체 보기',grenoble],...['여성','남성','키즈'].map(d=>[d==='키즈'?'아동':d,p=>grenoble(p)&&(p.dept===d||(d==='키즈'&&p.dept==='베이비'))])];
sections['기프트']=[['비니 & 모자',named(/비니|모자|beanie|baseball cap/i)],['머플러 & 장갑',named(/머플러|스카프|장갑|scarf|gloves/i)],['가방 & 스몰 액세서리',named(/가방|크로스바디|백팩|지갑|토트|파우치|backpack|wallet|pouch/i)]];
const downJackets = product => ['여성','남성'].includes(product.dept)
 && down(product);
sections['컬렉션']=[['전체 컬렉션',all],['전체 다운 재킷',downJackets],['Maya 셀렉션',named(/maya|마야/i)],['Trailgrip 셀렉션',named(/trailgrip/i)]];
sections['아동'].push(['겨울 아우터',p=>['키즈','베이비'].includes(p.dept)&&p.type==='아우터']);
for(const dept of ['여성','남성'])sections[dept].push(['스키웨어',p=>p.dept===dept&&p.type==='스키웨어']);
sections['기프트'].unshift(['겨울 기프트',named(/비니|머플러|스카프|장갑|beanie|scarf|gloves/i)]);
const mobile=matchMedia('(max-width:680px)');
const nav=el('departments'),sub=el('submenu'),toggle=el('menuToggle');
function closeSub(){sub.hidden=true;nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-expanded','false'))}
function closeMenu(){closeSub();nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}
const collectionParams=new URLSearchParams(location.search);
const standaloneCollection=collectionParams.get('view')==='collection';
document.body.classList.toggle('campaign-home',!standaloneCollection);
function collectionAddress(section='',group=''){
 const params=new URLSearchParams({view:'collection'});
 if(section)params.set('section',section);
 if(group)params.set('group',group);
 return 'index.html?'+params;
}
if(standaloneCollection){
 el('homeCampaign').hidden=true;
 el('discover').hidden=true;
 const section=collectionParams.get('section');
 const group=collectionParams.get('group');
 const match=Object.hasOwn(sections,section)&&sections[section].find(([label])=>label===group);
 if(match){
  categoryMatch=match[1];
  el('categoryTitle').textContent=group==='전체 보기'?section:section+' · '+group;
  el('resetCat').hidden=false;
  refreshTypes();
  render();
 }
 const department=collectionParams.get('dept');
 if(department&&products.some(product=>product.dept===department)){
  el('dept').value=department;
  const type=collectionParams.get('type');
  el('resetCat').hidden=false;
  refreshTypes();
  if([...el('type').options].some(option=>option.value===type))el('type').value=type;
  el('categoryTitle').textContent=[department,el('type').value].filter(Boolean).join(' · ')+' 컬렉션';
  render();
 }
 document.title=el('categoryTitle').textContent+' | moncler';
}
for(const [label,src] of [['여성','product0.webp'],['남성','product1.webp'],['아동',products.find(p=>p.dept==='키즈'&&p.type==='아우터')?.img]]){
 const link=elem('a');
 link.href=collectionAddress(label,'전체 보기');
 const image=elem('img');
 image.src=src;
 image.alt='';
 image.loading='lazy';
 link.append(image,elem('span',label+' 컬렉션'));
 el('collectionTiles').append(link);
}
for(const [name,groups] of Object.entries(sections)){
 const b=action(name,()=>{
  const wasOpen=b.getAttribute('aria-expanded')==='true';closeSub();if(wasOpen)return;
  sub.replaceChildren();groups.filter(([,test])=>products.some(test)).forEach(([label,test])=>{
   const link=elem('a',label);link.href=collectionAddress(name,label);sub.append(link);
  });sub.hidden=false;b.setAttribute('aria-expanded','true');
 });b.setAttribute('aria-controls','submenu');b.setAttribute('aria-expanded','false');nav.append(b)
}
toggle.onclick=()=>{if(nav.classList.contains('open'))closeMenu();else{nav.classList.add('open');toggle.setAttribute('aria-expanded','true');if(!mobile.matches)nav.firstElementChild.click()}};
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
document.addEventListener('click',e=>{if(!e.target.closest('header'))closeMenu()});
el('resetCat').onclick=()=>{location.href=collectionAddress()};
const features=[
 ['Short Down','Short Down','short-down','여성','쇼트 다운'],
 ['Down Jackets','Down Jackets','','컬렉션','전체 다운 재킷'],
 ['Women’s Ski','Women’s Ski','women-ski','여성','스키웨어'],
 ['Men’s Ski','Men’s Ski','men-ski','남성','스키웨어'],
 ['Long Down','Long Down','long-down','남성','롱 다운'],
 ['Down Vests','Down Vests','vests','남성','다운 베스트'],
 ['Kids’ Winter','Kids’ Winter','kids','아동','겨울 아우터'],
 ['Winter Gifts','Winter Gifts','gifts','기프트','겨울 기프트']
];
let index=0,timer,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
const banner=el('banner'),play=el('play'),rail=el('slides');
function display(i){
 index=(i+features.length)%features.length;
 const [title,label,image,section,group]=features[index];
 const link=el('featureLink');
 banner.classList.toggle('collection-banner',Boolean(image));
 banner.dataset.art=image||'';
 banner.style.setProperty('--campaign-image',image?'url("campaigns/'+image+'.webp")':'none');
 el('featureName').textContent=title;
 link.href=collectionAddress(section,group);
 link.setAttribute('aria-label',label+' 컬렉션 보기');
 [...rail.children].forEach((button,j)=>button.setAttribute('aria-pressed',String(j===index)));
}
function schedule(){clearInterval(timer);if(!paused&&!document.hidden&&!el('panel').open)timer=setInterval(()=>{if(!el('panel').open)display(index+1)},6500);
 play.textContent=paused?'▶':'Ⅱ';play.setAttribute('aria-label',paused?'배너 자동 전환 시작':'배너 자동 전환 일시정지')}
function choose(i){paused=true;display(i);schedule()}
features.forEach(([title,label],i)=>{let b=action(label,()=>choose(i));b.setAttribute('aria-label',title+' 배너 보기');rail.append(b)});
play.onclick=()=>{paused=!paused;schedule()};
let startX,startY;
banner.addEventListener('touchstart',e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY},{passive:true});
banner.addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-startY))choose(index+(dx<0?1:-1))},{passive:true});
if(!standaloneCollection){document.addEventListener('visibilitychange',schedule);el('panel').addEventListener('close',schedule)}
if(!standaloneCollection){display(0);schedule()}

function setupCollectionFilm(){
 const film=el('collectionFilm');
 const video=film.querySelector('video');
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 let inView=false;
 video.muted=true;
 function syncPlayback(){
  if(!inView || document.hidden || reducedMotion.matches){
   video.pause();
   return;
  }
  video.play().catch(error=>{
   if(error.name==='AbortError')return;
   showPoster();
  });
 }
 function showPoster(){
  observer.disconnect();
  document.removeEventListener('visibilitychange',syncPlayback);
  reducedMotion.removeEventListener('change',syncPlayback);
  const poster=elem('img');
  poster.src=video.poster;
  poster.alt='몽클레르 제니 캠페인';
  poster.style.width='100%';
  film.replaceChildren(poster);
 }
 const observer=new IntersectionObserver(entries=>{
  inView=entries[entries.length-1].intersectionRatio>=0.5;
  syncPlayback();
 },{threshold:0.5});
 video.addEventListener('error',showPoster,{once:true});
 film.hidden=false;
 observer.observe(film);
 document.addEventListener('visibilitychange',syncPlayback);
 reducedMotion.addEventListener('change',syncPlayback);
}
if(el('resetCat').hidden && location.hash!=='#query')setupCollectionFilm();
