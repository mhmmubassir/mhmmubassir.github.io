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
 window.matchMedia('(max-width: 53rem)').addEventListener?.('change',() => toggleMenu(false));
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
     one('.bio').classList.add('no-portrait');
     if(one('.portrait-credit')) one('.portrait-credit').hidden=true;
   };
   portrait.addEventListener('error',failed);
   if(portrait.complete && !portrait.naturalWidth) failed();
 }
 // Preserve links shared before the redesign.
 if (document.body.classList.contains('page-index')) {
   const old = {'publications':'publications.html','papers':'publications.html','research':'research.html','structure':'research.html#structure','evolution':'research.html#h5','vision':'research.html','methods':'research.html#background','earlier':'research.html#background','foundations':'research.html#background','practice':'research.html#background','talks':'#news','learning':'#teaching','ecosystem':'research.html','home':'#top','hero':'#top','cv':'MHM_Mubassir_CV.pdf'};
   const follow = () => {
     const key = location.hash.slice(1).toLowerCase();
     if(Object.hasOwn(old,key)) location.replace(old[key]);
   };
   window.addEventListener('hashchange',follow);
   follow();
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
})();
