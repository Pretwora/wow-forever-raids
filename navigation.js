(()=>{
'use strict';
const base=new URL('./',document.currentScript.src);
const routes={"barrow":["barrow-deeps","Глубины Обители"],"hyjal":["hyjal-summit","Вершина Хиджала"],"onyxia":["onyxias-lair","Логово Ониксии"],"replays":["replays","Записи киллов"],"quick":["preparation","Перед пуллом"],"metrics":["compositions","Составы и урон"],"logging":["combat-logs","Разбор логов"],"updates":["updates","Обновления"]};
const current=document.body.dataset.guidePage||'home';
const full=current==='home'&&new URLSearchParams(location.search).has('full');
let source=document;
for(const [key,name] of [['--raid-art-image','hyjal.webp'],['--wow-icons','wow-icons.webp'],['--raid-barrow-image','raid-barrow.webp'],['--raid-barrow-gate-image','raid-barrow-gate.webp'],['--raid-hyjal-card-image','raid-hyjal-card.webp'],['--raid-onyxia-image','raid-onyxia.webp']]){document.documentElement.style.setProperty(key,'url("'+new URL('assets/'+name,base).href+'")');}
const root=(fragment='')=>new URL(fragment?'./#'+fragment:'./',base).href;
const page=(key,hash='')=>new URL(routes[key][0]+'/'+(hash?'#'+hash:''),base).href;
const homeIds=['top','boss-index','boss-query','main-content','raid-choices'];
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
function linkify(parent) {parent.querySelectorAll('a[href^="#"]').forEach(a=>{const id=a.getAttribute('href').slice(1);if(id==='main-content'||id==='boss-index'&&current==='home'||id==='raid-choices'&&current==='home')return;a.href=linkFor(id);});}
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
  document.querySelectorAll('a[href="#boss-index"]').forEach(a=>a.addEventListener('click',event=>{
    if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const target=document.getElementById('boss-index'), input=document.getElementById('boss-query');
    if(!target||!input)return;
    event.preventDefault();
    if(location.hash!=='#boss-index')history.pushState(null,'','#boss-index');
    const top=Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,target.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0)));
    const focusSearch=()=>{if(matchMedia('(pointer:coarse)').matches){target.tabIndex=-1;target.focus({preventScroll:true});}else input.focus({preventScroll:true});};
    if(matchMedia('(prefers-reduced-motion: reduce)').matches||Math.abs(top-scrollY)<2){window.scrollTo({top,behavior:'instant'});focusSearch();return;}
    const cancel=new AbortController();let frame;const ms=performance.now();
    const stop=()=>{cancel.abort();cancelAnimationFrame(frame);};
    for(const ev of ['pointerdown','wheel','touchstart','keydown','hashchange','popstate'])window.addEventListener(ev,stop,{signal:cancel.signal,passive:true,capture:true});
    const tick=()=>{if(Math.abs(top-scrollY)<2){stop();focusSearch();}else if(performance.now()-ms<1600)frame=requestAnimationFrame(tick);else stop();};
    window.scrollTo({top,behavior:'smooth'});frame=requestAnimationFrame(tick);
  }));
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
 if(['barrow','hyjal','onyxia'].includes(current))sub.classList.add('design-raids','skin-'+current);
 const description=section.querySelector(':scope > .kicker')?.textContent;
 if(description)sub.append(text('p',description,'muted'));
 if(current==='onyxia')sub.append(text('p','Колл на посадке: стоп ДПС. Ждём танка.','design-call'));
 if(current==='barrow')sub.append(text('p','Начните с Хладового. Одна брошь открывает дверь в тюрьму всей группе.','design-call'));
 if(current==='hyjal')sub.append(text('p','Первый бой — Бандалар. Дальше на выбор: Скрытень, Древо Гниения или Анара.','design-call'));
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
   const notes=body.querySelector(':scope > .grid');
   if(notes){
    notes.id='all-bosses';notes.classList.add('design-fights');
    if(menu){const intro=text('p','Выбери босса: подсказка видна сразу, полная тактика раскрывается по нажатию.','muted');menu.before(intro);}
    const english={chillhowl:'Chillhowl',bandalar:'Bandalar',umbrinoth:'Umbrinoth'};
    const search=text('div','','design-filter');
    const label=text('label','Имя босса');label.htmlFor='raid-boss-filter';
    const input=document.createElement('input');input.type='search';input.id=label.htmlFor;input.placeholder='Имя на русском или английском';
    const counter=text('p','','muted');counter.setAttribute('role','status');
    search.append(label,input,counter);notes.before(search);
    const normalize=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
    const cards=articles.map(article=>{
      const id=article.id;
      const title=article.querySelector('h3')?.textContent.trim()||id;
      const details=document.createElement('details');details.className='design-fight';details.setAttribute('name','raid-fights');details.dataset.boss=id;
      const summary=document.createElement('summary');const icon=text('span','','design-sprite');icon.setAttribute('aria-hidden','true');
      const titleBox=text('span','');titleBox.append(text('strong',title));
      const cue=article.querySelector('.call > p');
      if(cue){const copy=cue.cloneNode(true);copy.querySelector('strong')?.remove();const s=copy.textContent.trim();if(s)titleBox.append(text('small',s));}
      const ch=text('span','','design-caret');ch.setAttribute('aria-hidden','true');
      summary.append(icon,titleBox,ch);article.before(details);details.append(summary,article);
      if(id==='boss-sonya-darkhallow')titleBox.append(text('small','Скрытый бой: Умбринот.'));
      return {id,article,details,summary,keys:normalize(title+' '+id.slice(5)+' '+(english[id.slice(5)]||'')+(id==='boss-sonya-darkhallow'?' Умбринот Umbrinoth':''))};
    });
    function filter(){const words=normalize(input.value).split(' ').filter(Boolean);let count=0;for(const c of cards){c.details.hidden=!words.every(word=>c.keys.includes(word));if(!c.details.hidden)count++;}counter.textContent=count?'Боссов: '+count:'Ничего не найдено.';}
    input.addEventListener('input',filter);filter();
    function selectBoss(){
      const hash=decodeHash(), match=cards.find(c=>c.id===hash||hash==='umbrinoth'&&c.article.querySelector('#umbrinoth'));
      if(match){
        if(match.details.hidden){input.value='';filter();}
        notes.classList.add('design-jump');match.details.open=true;
        const target=hash==='umbrinoth'?match.article.querySelector('#umbrinoth'):match.details;
        if(hash==='umbrinoth')target.open=true;
        void match.details.offsetHeight;notes.classList.remove('design-jump');positionTarget(target);
      }else if(hash==='all-bosses')positionTarget(notes);
    }
    window.addEventListener('hashchange',selectBoss);selectBoss();
    let printState;
    window.addEventListener('beforeprint',()=>{
      if(printState)return;
      printState=cards.map(c=>[c.details,c.details.open,c.details.getAttribute('name')]);
      for(const [d] of printState){d.removeAttribute('name');d.open=true;}
    });
    window.addEventListener('afterprint',()=>{
      if(!printState)return;
      for(const [d,open,name] of printState){d.open=open;if(name)d.setAttribute('name',name);}
      printState=null;
    });
   }
 } else if(current==='replays'){
  const grids=[...body.querySelectorAll(':scope > .grid')];
  const cards=[...body.querySelectorAll('.replay-card[id]')];
  const picker=document.createElement('form');picker.className='replay-picker';picker.addEventListener('submit',e=>e.preventDefault());
  const label=text('label','Выбрать босса');label.htmlFor='record-boss';
  const select=document.createElement('select');select.id='record-boss';
  const option=text('option','Все записи');option.value='';select.append(option);
  for(const grid of grids){const group=document.createElement('optgroup');group.label=grid.previousElementSibling?.textContent||'Рейд';for(const card of grid.querySelectorAll('.replay-card')){const opt=text('option',card.querySelector('h4')?.textContent||card.id);opt.value=card.id;group.append(opt);}if(group.children.length)select.append(group);}
  picker.append(label,select);
  const filters=text('div','','filters');filters.setAttribute('aria-label','Фильтры записей');
  let kind='',raid=-1;
  function makeFilter(name,active,action){const b=text('button',name);b.type='button';b.setAttribute('aria-pressed',String(active));b.addEventListener('click',action);filters.append(b);return b;}
  const options=[];
  for(const [index,name] of ['Все рейды','Глубины','Хиджал','Ониксия'].entries())options.push([makeFilter(name,index===0,()=>{raid=index-1;clearBoss();}),()=>raid===index-1]);
  for(const [key,name] of [['','Все записи'],['video','Есть видео'],['logs','Есть логи']])options.push([makeFilter(name,!key,()=>{kind=key;clearBoss();}),()=>kind===key]);
  const count=text('p','','muted');count.setAttribute('role','status');picker.append(filters,count);
  function clearBoss(){if(location.hash)history.pushState(null,'',page('replays'));showReplay();}

  const notepanel=body.querySelector(':scope > .callout');notepanel?.after(picker);
  select.addEventListener('change',()=>{if(select.value)location.hash=select.value;else {history.pushState(null,'',page('replays'));showReplay();}});
  function showReplay() {
   const hash=decodeHash(), match=cards.find(el=>el.id===hash);
   select.value=match?.id||'';
   if(match){raid=-1;kind='';}
   for(const [b,isActive] of options)b.setAttribute('aria-pressed',String(isActive()));
   let shown=0;cards.forEach(e=>{
     e.hidden=match?e!==match:(raid>=0&&!grids[raid]?.contains(e))||(kind==='video'&&!e.querySelector('.replay-video'))||(kind==='logs'&&!e.querySelector('a[href*="warcraftlogs.com/reports/"]'));
     if(!e.hidden)shown++;
   });
   count.textContent=shown?'Боссов в подборке: '+shown:'Нет записей с такими фильтрами.';

   for(const grid of grids){const hide=![...grid.querySelectorAll('.replay-card')].some(card=>!card.hidden);grid.hidden=hide;if(grid.previousElementSibling?.tagName==='H3')grid.previousElementSibling.hidden=hide;if(grid.nextElementSibling?.matches('p.muted'))grid.nextElementSibling.hidden=!!match;}
   positionTarget(match);
  }
  window.addEventListener('hashchange',showReplay);window.addEventListener('popstate',showReplay);showReplay();
 } else if(current==='quick'){
   const box=text('div','','callout design-check');box.append(text('h3','Чек-лист перед пулом'));
   const labels=['Проверить допуск и предметы для входа.','Назначить танков, хилов и ответственных за коллы.','Проверить расходники и включить журнал боя.'];
   const status=text('p','','muted');status.setAttribute('role','status');
   const checks=labels.map(copy=>{const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';label.append(input,text('span',copy));box.append(label);input.addEventListener('change',update);return input;});
   function update(){status.textContent='Готово: '+checks.filter(e=>e.checked).length+' из '+checks.length;}
   box.append(status);body.querySelector(':scope > h2')?.after(box);update();
 } else if(current==='metrics'){
   const rows=[...body.querySelectorAll('tbody tr')];
   const bar=text('div','','filters');bar.setAttribute('aria-label','Рейд в таблице');
   for(const [key,caption] of [['all','Все примеры'],['hyjal','Хиджал'],['onyxia','Ониксия']]){
     const b=text('button',caption);b.type='button';b.setAttribute('aria-pressed',String(key==='all'));bar.append(b);
     b.addEventListener('click',()=>{rows.forEach(row=>{const o=row.cells[0].textContent==='Ониксия';row.hidden=key!=='all'&&(o?key!=='onyxia':key!=='hyjal');});bar.querySelectorAll('button').forEach(e=>e.setAttribute('aria-pressed',String(e===b)));});
   }
   body.querySelector('.table-wrap')?.before(bar);
 }
}
load().catch(()=>{
 const msg=skeleton.querySelector('[role="status"]');
 if(msg)msg.textContent='Не удалось загрузить раздел. Можно открыть его в полной версии гайда.';
});
})();