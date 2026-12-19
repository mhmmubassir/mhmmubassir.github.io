// Node 18+ offline checks for the generated pages, links, publication data and assets.
import {existsSync,readFileSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
const root=fileURLToPath(new URL('../',import.meta.url));
const out=existsSync(join(root,'dist/index.html'))?join(root,'dist'):root;
const load=(name)=>readFileSync(join(out,name),'utf8');
const data=name=>JSON.parse(readFileSync(join(root,'content',name+'.json'),'utf8'));
const profile=data('profile'), pubs=data('publications'), picks=data('selected');
const pages=['index.html','research.html','publications.html','404.html'];
const html=Object.fromEntries(pages.map(p=>[p,load(p)]));
const links=new Set(), outs=new Set(),ids={};
const matches=(s,re)=>Array.from(s.matchAll(re),a=>a[1]);
for(const [file,s] of Object.entries(html)){
  ids[file]=matches(s,/\sid="([^"]+)"/g);
  assert.equal(new Set(ids[file]).size,ids[file].length,'Duplicate id in '+file);
  assert.equal(matches(s,/<h1\b/g).length,1);
  assert.ok(s.includes('href="'+profile.cv+'"')&&s.includes('mailto:'+profile.email));
  assert.ok(!/undefined|null<\/|href=""|href="#"|@gmail\.|#FIXME|localhost:|file:\/\/|in preparation|under review/i.test(s),file);
  for(const name of matches(s,/(?:aria-controls|aria-labelledby)="([^"]+)"/g))
    for(const id of name.split(' ')) assert.ok(ids[file].includes(id),'ARIA reference '+id);
}
for(const [file,s] of Object.entries(html)){
  for(let l of matches(s,/\s(?:href|src|data-fallback)="([^"]+)"/g)){
    l=l.replaceAll('&amp;','&');
    assert.ok(!/\s/.test(l),l);
    if(l.startsWith('https:')) {outs.add(new URL(l).href); continue}
    if(l.startsWith('mailto:')) {assert.equal(l,'mailto:'+profile.email);continue}
    const [path,hash]=l.split('#'), dest=path||file;
    if(path==='/') continue;
    assert.ok(!dest.includes('..')&&existsSync(join(out,dest))&&statSync(join(out,dest)).size>0,'Missing '+dest);
    if(hash) assert.ok(ids[dest]?.includes(hash),file+' links to missing '+l);
    links.add(dest+(hash?'#'+hash:''));
  }
}
const archive=html['publications.html'];
assert.equal(pubs.length,new Set(pubs.map(p=>p.id)).size,'Duplicate record');
assert.equal(pubs.length,matches(archive,/<article id="([^"]+)" class="record"/g).length);
for(const p of pubs){
  assert.ok(p.authors.includes('Mubassir, M. H. M.')&&p.title&&p.venue&&p.year);
  assert.ok(p.kind==='article'||p.kind==='preprint');
  assert.ok(archive.includes('id="'+p.id+'" class="record" data-kind="'+p.kind+'"'));
  if(p.doi) assert.ok(/^10\.\d{4,9}\/\S+$/.test(p.doi)&&archive.includes('https://doi.org/'+p.doi));
  if(p.link) assert.ok(outs.has(new URL(p.link).href));
}
for(const p of picks){
  const r=pubs.find(v=>v.id===p.id);
  assert.ok(r&&(r.doi||r.link)&&html['index.html'].includes('id="study-'+p.id+'"'));
  assert.ok(html['index.html'].includes(r.doi?'https://doi.org/'+r.doi:r.link));
}
assert.equal(data('courses').length, matches(html['index.html'],/<th scope="row">/g).length);
JSON.parse(html['index.html'].match(/application\/ld\+json">(.+?)<\/script>/)[1]);
const css=load('assets/academic.css');
assert.equal(css.split('{').length,css.split('}').length);
for (const url of matches(css,/url\(([^)]+)\)/g)) assert.ok(existsSync(join(out,'assets',url)),url);
assert.ok(load(profile.cv).startsWith('%PDF-'));
assert.ok(existsSync(join(out,'assets/social.png')));
console.log(pages.length,'HTML files,',links.size,'unique internal targets,',outs.size,'external URL formats,',pubs.length,'publications.');

// Run the site's event handlers on lightweight test elements without loading a browser.
function element(dataset={}) {
  const handlers={},cls=new Set();
  return {dataset,handlers,attrs:{},value:'',textContent:'',hidden:false,
    setAttribute(k,v){this.attrs[k]=v},
    addEventListener(k,v){(handlers[k]??=[]).push(v)},
    fire(k,e={}){for(const fn of handlers[k]||[])fn(e)},
    contains(el){return this===el},
    classList:{toggle(k,flag){flag?cls.add(k):cls.delete(k)},contains:k=>cls.has(k),add:k=>cls.add(k)},
    focus(){this.focused=true},
  };
}
const elements=Object.fromEntries(['button.theme','button.menu','#primary','#query','#counter','#reset','#empty'].map(k=>[k,element()]));
const buttons=matches(archive,/data-filter="([^"]+)"/g).map(filter=>element({filter}));
const rows=Array.from(archive.matchAll(/<article id="([^"]+)" class="record" data-kind="(\w+)" data-first="(\w+)"[^>]*>([\s\S]*?)<\/article>/g),([,id,kind,first,text])=>Object.assign(element({kind,first}),{id,textContent:text.replace(/<[^>]*>/g,' ')}));
const document=Object.assign(element(),{documentElement:element(),body:element(),
 querySelector:k=>elements[k]??null,querySelectorAll:k=>k==='.record'?rows:buttons,getElementById:id=>rows.find(r=>r.id===id)});
const window=Object.assign(element(),{matchMedia:()=>element()});
const location={hash:''},localStorage={setItem(k,v){this[k]=v}};
const anchor=element();
elements['#primary'].querySelector=()=>anchor;
runInNewContext(load('assets/academic.js'),{window,document,location,localStorage});
const show=()=>rows.filter(r=>!r.hidden).map(r=>r.id).sort();
const search=v=>{elements['#query'].value=v;elements['#query'].fire('input')};
assert.equal(rows.length,pubs.length);
for(const btn of buttons){
  btn.fire('click');
  const mode=btn.dataset.filter;
  const selected=pubs.filter(p=>mode==='all'||mode===p.kind||(mode==='first'&&(p.equal||p.authors.startsWith('Mubassir, M. H. M.'))));
  assert.deepEqual(show(),selected.map(r=>r.id).sort());
  assert.equal(buttons.filter(b=>b.attrs['aria-pressed']==='true').length,1);
  assert.ok(archive.includes('data-filter="'+mode+'"')&&archive.match(new RegExp('data-filter="'+mode+'"[^>]*>[^<]+<span>([0-9]+)'))[1]===String(selected.length));
}
elements['#reset'].fire('click');
const example=pubs.find(p=>p.doi);
search(example.doi.toUpperCase());assert.deepEqual(show(),[example.id]);
search('absent-publication-99999');assert.equal(show().length,0);assert.ok(!elements['#empty'].hidden);
elements['#reset'].fire('click');assert.equal(show().length,pubs.length);
buttons.find(b=>b.dataset.filter==='preprint').fire('click');
const pre=pubs.find(p=>p.kind==='preprint');search(pre.title.split(' ').slice(0,3).join(' '));assert.ok(show().includes(pre.id));
assert.ok(show().every(id=>pubs.find(p=>p.id===id).kind==='preprint'));
const menu=elements['button.menu'];
menu.fire('click');assert.equal(menu.attrs['aria-expanded'],'true');assert.ok(anchor.focused);
document.fire('keydown',{key:'Escape'});assert.ok(menu.focused);assert.equal(menu.attrs['aria-expanded'],'false');
elements['button.theme'].fire('click');assert.equal(localStorage['mhm-theme'],'dark');
elements['button.theme'].fire('click');assert.equal(localStorage['mhm-theme'],'light');
console.log('Filters, result counts, search, reset, menu, Escape and theme handler tests passed.');
