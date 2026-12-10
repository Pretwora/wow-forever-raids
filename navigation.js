(()=>{
'use strict';
const base=new URL('./',document.currentScript.src);
const routes={"barrow":["barrow-deeps","Глубины Обители"],"hyjal":["hyjal-summit","Вершина Хиджала"],"onyxia":["onyxias-lair","Логово Ониксии"],"replays":["replays","Записи киллов"],"quick":["preparation","Перед пуллом"],"metrics":["compositions","Составы и урон"],"logging":["combat-logs","Разбор логов"],"updates":["updates","Обновления"]};
const current=document.body.dataset.guidePage||'home';
const full=current==='home'&&new URLSearchParams(location.search).has('full');
let source=document;
for(const [key,name] of [['--raid-art-image','hyjal.webp'],['--wow-icons','wow-icons.webp']]){document.documentElement.style.setProperty(key,'url("'+new URL('assets/'+name,base).href+'")');}
const root=(fragment='')=>new URL(fragment?'./#'+fragment:'./',base).href;
const page=(key,hash='')=>new URL(routes[key][0]+'/'+(hash?'#'+hash:''),base).href;
const homeIds=['top','boss-index','boss-query','main-content'];
function findDestination(id) {
  if(Object.hasOwn(routes,id)) return {route:id,fragment:''};
  const item=source.getElementById(id);
  const section=item?.closest('section')?.id;
  return section&&Object.hasOwn(routes,section)?{route:section,fragment:id}:null;
}
function linkFor(id) {
  if(homeIds.includes(id)) return root(id==='top'?'':id);
  const dest=findDestination(id);
  if(!dest) return '#'+id;
  if(current===dest.route&&dest.fragment) return '#'+dest.fragment;
  return page(dest.route,dest.fragment);
}
const text=(tag,s,cls='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=s;return e;};
const makeLink=(label,href,cls='')=>{const a=text('a',label,cls);a.href=href;return a;};
function linkify(parent) {parent.querySelectorAll('a[href^="#"]').forEach(a=>{const id=a.getAttribute('href').slice(1);if(id==='main-content')return;a.href=linkFor(id);});}
if(current==='home'){
 if(full||location.protocol==='file:') return;
 window.raidHref=linkFor;
 document.addEventListener('DOMContentLoaded',()=>{
  function reopenOldAnchor() {
    const hash=decodeHash();
    const dest=findDestination(hash);
    if(dest) location.replace(page(dest.route,dest.fragment));
  }
  reopenOldAnchor();window.addEventListener('hashchange',reopenOldAnchor);
  const main=document.querySelector('main');
  if(!main||!main.querySelector('.guide-nav'))return;
  linkify(main);
  Object.keys(routes).forEach(id=>{const s=document.getElementById(id);if(s)s.hidden=true;});
  main.querySelector('.guide-nav').before(text('h2','Разделы гайда','home-sections'));
 },{once:true});
 return;
}
if(!Object.hasOwn(routes,current))return;
const skeleton=document.getElementById('page-shell');
function decodeHash(){try{return decodeURIComponent(location.hash.slice(1));}catch{return '';}}
function positionTarget(el) {if(!el)return;requestAnimationFrame(()=>{el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:'start',behavior:'instant'});});}
async function load(){
 const response=await fetch(new URL('index.html',base));
 if(!response.ok)throw Error('guide source unavailable');
 source=new DOMParser().parseFromString(await response.text(),'text/html');
 const section=source.getElementById(current);
 const sourceStyle=source.head.querySelector('style');
 if(!section||!sourceStyle)throw Error('section unavailable');
 document.head.append(document.importNode(sourceStyle,true));
 const style=text('style',".page-header{margin-top:1.2rem;padding:clamp(1rem,3vw,2rem);background:linear-gradient(110deg,#25382d,#1b2a22);border:1px solid var(--line);border-radius:1rem}\n.page-header h1{font-size:clamp(2rem,6vw,4rem);margin:.42rem 0}.page-header .kicker{margin:.65rem 0 0}.page-header .muted{margin:0}.crumb{display:flex;flex-wrap:wrap;gap:.45rem;color:var(--muted);font-size:.92rem}.guide-nav a[aria-current],.route-content nav a[aria-current]{background:#433927;border-color:#927b52;color:#ffdfa7}\n.route-content{margin:1.2rem 0 2.8rem}.route-content>.grid{margin-top:.8rem}.route-content .ui-button{margin:.1rem .5rem .3rem 0}.single-boss .route-content>.grid{grid-template-columns:1fr;max-width:54rem}.single-boss .route-content article{border-color:#bd9862}\n.replay-picker{display:grid;gap:.4rem;margin:1rem 0 1.25rem;max-width:29rem}.replay-picker label{font-weight:700}.replay-picker select{font:inherit;width:100%;min-height:44px;background:var(--panel);color:var(--fg);border:1px solid #6c836c;border-radius:.65rem;padding:.45rem .65rem}\n@media print{.route-content [hidden]{display:revert!important}.replay-picker{display:none}.page-header{background:#fff!important}}");
 document.head.append(style);
 const main=document.createElement('main');main.id='top';
 for(const sel of ['.skip-link','.masthead']) {const node=source.querySelector(sel);if(node)main.append(document.importNode(node,true));}
 const target=text('div','');target.id='main-content';target.tabIndex=-1;main.append(target);
 const sub=document.createElement('header');sub.className='page-header';
 const breadcrumb=document.createElement('nav');breadcrumb.className='crumb';breadcrumb.setAttribute('aria-label','Путь по гайду');
 breadcrumb.append(makeLink('Главная',root()),text('span',' / '),text('span',routes[current][1]));
 sub.append(breadcrumb,text('p','WoW: Forever · Гайд рейд-лида','kicker'),text('h1',routes[current][1]));
 const description=section.querySelector(':scope > .kicker')?.textContent;
 if(description)sub.append(text('p',description,'muted'));
 main.append(sub);
 const nav=source.querySelector('.guide-nav');if(nav)main.append(document.importNode(nav,true));
 const body=document.importNode(section,true);body.classList.add('route-content');main.append(body);
 if(body.querySelector(':scope > h2'))body.querySelector(':scope > h2').classList.add('sr-only');
 if(body.querySelector(':scope > .kicker'))body.querySelector(':scope > .kicker').hidden=true;
 const footer=source.querySelector('.site-footer');if(footer)main.append(document.importNode(footer,true));
 linkify(main);
 const emblem=main.querySelector('.site-emblem');if(emblem)emblem.src=new URL('assets/raid-emblem.svg',base).href;
 main.querySelectorAll('.guide-nav a,.mast-nav a').forEach(a=>{if(a.href===page(current))a.setAttribute('aria-current','page');});
 document.title=routes[current][1]+' | WoW: Forever';
 skeleton.replaceWith(main);
 main.querySelector('#print-guide')?.addEventListener('click',()=>window.print());
 const articles=[...body.querySelectorAll('article[id^="boss-"]')];
 if(current==='onyxia'&&articles.length===1){
   const [boss]=articles;
   body.querySelector(':scope > nav')?.remove();
   main.classList.add('single-boss');
   // Both legacy anchors still work, but the normal entry needs no selection.
   function openOnyxiaAnchor(){
    const hash=decodeHash();
    if(hash===boss.id||hash==='all-bosses')positionTarget(boss);
   }
   window.addEventListener('hashchange',openOnyxiaAnchor);openOnyxiaAnchor();
 } else if(articles.length){
   const menu=body.querySelector(':scope > nav');
   if(menu){const intro=text('p','Выбери босса, чтобы открыть его карточку.','muted');menu.before(intro);}
   const showAll=makeLink('Показать все тактики рейда',page(current,'all-bosses'),'ui-button secondary');
   const notes=body.querySelector(':scope > .grid');if(notes){notes.id='all-bosses';notes.before(showAll);}
   const back=makeLink('К списку боссов этого рейда',page(current),'ui-button secondary');showAll.after(back);
   function selectBoss(){
    const hash=decodeHash(), match=articles.find(el=>el.id===hash);
    articles.forEach(article=>{article.hidden=hash!=='all-bosses'&&article!==match;});
    main.classList.toggle('single-boss',!!match);
    showAll.hidden=hash==='all-bosses';back.hidden=!match&&hash!=='all-bosses';
    menu?.querySelectorAll('a').forEach(a=>{if(a.hash==='#'+hash)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
    positionTarget(match||(hash==='all-bosses'?notes:null));
   }
   window.addEventListener('hashchange',selectBoss);selectBoss();
 } else if(current==='replays'){
  const grids=[...body.querySelectorAll(':scope > .grid')];
  const cards=[...body.querySelectorAll('.replay-card[id]')];
  const picker=document.createElement('form');picker.className='replay-picker';picker.addEventListener('submit',e=>e.preventDefault());
  const label=text('label','Выбрать босса');label.htmlFor='record-boss';
  const select=document.createElement('select');select.id='record-boss';
  const option=text('option','Все записи');option.value='';select.append(option);
  for(const grid of grids){const group=document.createElement('optgroup');group.label=grid.previousElementSibling?.textContent||'Рейд';for(const card of grid.querySelectorAll('.replay-card')){const opt=text('option',card.querySelector('h4')?.textContent||card.id);opt.value=card.id;group.append(opt);}if(group.children.length)select.append(group);}
  picker.append(label,select);
  const notepanel=body.querySelector(':scope > .callout');notepanel?.after(picker);
  select.addEventListener('change',()=>{if(select.value)location.hash=select.value;else {history.pushState(null,'',page('replays'));showReplay();}});
  function showReplay() {
   const hash=decodeHash(), match=cards.find(el=>el.id===hash);
   select.value=match?.id||'';
   cards.forEach(e=>{e.hidden=!!match&&e!==match;});
   for(const grid of grids){const hide=!!match&&!grid.contains(match);grid.hidden=hide;if(grid.previousElementSibling?.tagName==='H3')grid.previousElementSibling.hidden=hide;if(grid.nextElementSibling?.matches('p.muted'))grid.nextElementSibling.hidden=!!match;}
   positionTarget(match);
  }
  window.addEventListener('hashchange',showReplay);window.addEventListener('popstate',showReplay);showReplay();
 }
}
load().catch(()=>{
 const msg=skeleton.querySelector('[role="status"]');
 if(msg)msg.textContent='Не удалось загрузить раздел. Можно открыть его в полной версии гайда.';
});
})();