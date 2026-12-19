/* Pages are readable, linked and searchable with the browser's Find without this file. */
(() => {
 'use strict';
 const root = document.documentElement;
 const one = selector => document.querySelector(selector);
 const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
 const theme = one('button.theme');
 const dark = () => root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches;
 function themeButton() {
   theme.classList.toggle('is-dark',dark());
   const label = dark() ? 'Switch to light mode' : 'Switch to dark mode';
   theme.setAttribute('aria-label',label);
   theme.title = label;
 }
 themeButton();
 systemDark.addEventListener?.('change',themeButton);
 theme.addEventListener('click', () => {
   const value = dark() ? 'light' : 'dark';
   root.dataset.theme = value;
   try { localStorage.setItem('mhm-theme',value); } catch { /* Tab only */ }
   themeButton();
 });
 const menu = one('button.menu');
 const nav = one('#primary');
 function toggleMenu(show) {
   nav.classList.toggle('open',show);
   menu.setAttribute('aria-expanded',String(show));
   menu.setAttribute('aria-label',show ? 'Close menu' : 'Open menu');
 }
 menu.addEventListener('click', () => {
   const show = !nav.classList.contains('open');
   toggleMenu(show);
   if (show) nav.querySelector('a').focus({preventScroll:true});
 });
 nav.addEventListener('click',() => toggleMenu(false));
 document.addEventListener('keydown',e => {
   if(e.key === 'Escape' && nav.classList.contains('open')){
     toggleMenu(false);
     menu.focus({preventScroll:true});
   }
 });
 function dismiss(e) {
   if(!nav.contains(e.target) && !menu.contains(e.target)) toggleMenu(false);
 }
 document.addEventListener('click',dismiss);
 document.addEventListener('focusin',dismiss);
 window.matchMedia('(max-width: 62rem)').addEventListener?.('change',() => toggleMenu(false));
 const portrait=one('.portrait img');
 if(portrait) {
   const failed=()=>{
     if(portrait.dataset.fallback && portrait.src !== portrait.dataset.fallback) {
       const credit=one('.portrait-credit');
       if(credit) { credit.href='https://github.com/mhmmubassir'; credit.textContent='Portrait source · GitHub'; }
       portrait.src = portrait.dataset.fallback;
       return;
     }
     portrait.closest('figure').hidden=true;
     one('.portrait-story').classList.add('no-portrait');
     if(one('.portrait-credit')) one('.portrait-credit').hidden=true;
   };
   portrait.addEventListener('error',failed);
   if(portrait.complete && !portrait.naturalWidth) failed();
 }
 // Old bookmarks still point to their corresponding section or story.
 const home=document.body.classList.contains('page-index');
 const old=home?{
   papers:'publications.html',research:'#projects',vision:'#projects',methods:'research.html#methods',
   earlier:'#antigens',foundations:'#antigens',practice:'#about',learning:'research.html#learning',
   ecosystem:'research.html',home:'#top',hero:'#top','publication-list':'publications.html'
 }:document.body.classList.contains('page-research')?{
   h5:'index.html#h5',flub:'index.html#flub',europe:'index.html#europe',
   structure:'index.html#structure',background:'index.html#antigens',foundations:'index.html#antigens'
 }:{};
 const controls=Array.from(document.querySelectorAll('[data-set]'));
 function select(button,remember=false){
   const id=button.getAttribute('aria-controls');
   const key=button.dataset.set;
   controls.filter(b=>b.dataset.set===key).forEach(b=>{
     b.setAttribute('aria-pressed',String(b===button));
     document.getElementById(b.getAttribute('aria-controls')).hidden=b!==button;
   });
   if(remember&&location.hash!=='#'+id){
     try{history.replaceState(null,'','#'+id)}catch{}
   }
 }
 controls.forEach(b=>b.addEventListener('click',()=>select(b,true)));
 const navigate=()=>{
   const id=location.hash.slice(1);
   if(Object.hasOwn(old,id)) {location.replace(old[id]); return}
   const chosen=controls.find(b=>b.getAttribute('aria-controls')===id);
   if(chosen){
     select(chosen);
     const area=chosen.closest('section');
     if(area)area.scrollIntoView({block:'start'});
   }
 };
 controls.filter(b=>b.getAttribute('aria-pressed')==='true').forEach(b=>select(b));
 window.addEventListener('hashchange',navigate);
 const info=one('button.help');
 if(info){
    const detail=one('#tree-description');
    const explain=state=>{detail.hidden=!state;info.setAttribute('aria-expanded',String(state))};
    explain(false);
    info.addEventListener('click',()=>explain(detail.hidden));
    document.addEventListener('keydown',e=>{if(e.key==='Escape')explain(false)});
    document.addEventListener('click',e=>{if(!info.contains(e.target)&&!detail.contains(e.target))explain(false)});
 }
 const stories=Array.from(document.querySelectorAll('.bulletins p'));
 if(stories.length){
   let current=0;
   const show=()=>stories.forEach((p,i)=>p.hidden=i!==current);
   document.querySelectorAll('[data-news]').forEach(b=>b.addEventListener('click',()=>{
      current=(current+Number(b.dataset.news)+stories.length)%stories.length;
      show();
   }));
   show();
 }
 const box=one('#lightbox');
 if(box&&typeof box.showModal==='function'){
   const photo=box.querySelector('img'), note=box.querySelector('p');
   document.querySelectorAll('[data-enlarge]').forEach(link=>link.addEventListener('click',e=>{
     if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
     e.preventDefault();
     photo.src=link.href;
     photo.alt=link.querySelector('img').alt;
     note.textContent=link.closest('figure').querySelector('figcaption').textContent;
     box.showModal();
     document.body.classList.add('viewing');
   }));
   box.querySelector('button').addEventListener('click',()=>box.close());
   box.addEventListener('click',e=>{if(e.target===box)box.close()});
   box.addEventListener('close',()=>document.body.classList.remove('viewing'));
 }

 const input = one('#query');
 if(input){
   const buttons=[...document.querySelectorAll('[data-filter]')];
   const counter=one('#counter'), reset=one('#reset'), empty=one('#empty');
   const normalize = text => text.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[‐‑–—]/g,'-');
   const rows=[...document.querySelectorAll('.record')].map(el=>({
     el, index:normalize(el.textContent), kind:el.dataset.kind, first:el.dataset.first==='true'
   }));
   let mode='all';
   function update(){
     const terms=normalize(input.value.trim()).split(/\s+/);
     let number=0;
     for(const row of rows) {
       const typeOK=mode==='all' || row.kind===mode || (mode==='first' && row.first);
       row.el.hidden=!(typeOK && terms.every(word=>row.index.includes(word)));
       if(!row.el.hidden) number++;
     }
     buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===mode)));
     const full=(mode==='all'&&!input.value);
     counter.textContent=full?'Showing all '+rows.length+' publications':
       number+' of '+rows.length+' publications';
     reset.hidden=full;
     empty.hidden=number!==0;
   }
   buttons.forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.filter;update()}));
   input.addEventListener('input',update);
   function clear(){mode='all';input.value='';update()}
   reset.addEventListener('click',()=>{clear();input.focus()});
   window.addEventListener('pageshow',update);
   const reveal=()=>{
     const line=document.getElementById(location.hash.slice(1));
     if(line && line.matches('.record') && line.hidden) { clear(); line.scrollIntoView(); }
   };
   window.addEventListener('hashchange',reveal);
   update();
   reveal();
 }
 root.classList.add('js');
 navigate();
})();
