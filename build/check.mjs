// Node 18+ offline checks for the generated pages, links, publication data and assets.
import {existsSync,readFileSync,statSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
const root=fileURLToPath(new URL('../',import.meta.url));
const out=existsSync(join(root,'dist/index.html'))?join(root,'dist'):root;
const load=(name)=>readFileSync(join(out,name),'utf8');
const data=name=>JSON.parse(readFileSync(join(root,'content',name+'.json'),'utf8'));
const profile=data('profile'), pubs=data('publications'), picks=data('stories');
const pages=['index.html','research.html','publications.html','404.html'];
const html=Object.fromEntries(pages.map(p=>[p,load(p)]));
const links=new Set(), outs=new Set(),ids={};
const matches=(s,re)=>Array.from(s.matchAll(re),a=>a[1]);
for(const [file,s] of Object.entries(html)){
  ids[file]=matches(s,/\sid="([^"]+)"/g);
  assert.equal(new Set(ids[file]).size,ids[file].length,'Duplicate id in '+file);
  assert.equal(matches(s,/<h1\b/g).length,1);
  assert.ok(s.includes('mailto:'+profile.email));
  assert.doesNotMatch(s,/\bcv\b|curriculum vitae|mubassir_cv/i);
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
  assert.ok(ids['index.html'].includes(p.id));
  if(!p.paper) continue;
  const r=pubs.find(v=>v.id===p.paper);
  assert.ok(r&&html['index.html'].includes(r.doi?'https://doi.org/'+r.doi:r.link));
}
for(const p of data('map')) assert.ok(ids['research.html'].includes(p.id));
JSON.parse(html['index.html'].match(/application\/ld\+json">(.+?)<\/script>/)[1]);
const css=load('assets/academic.css');
assert.equal(css.split('{').length,css.split('}').length);
for (const url of matches(css,/url\(([^)]+)\)/g)) assert.ok(existsSync(join(out,'assets',url)),url);
assert.ok(!readdirSync(out).some(p=>p.toLowerCase().endsWith('.pdf')));
assert.ok(existsSync(join(out,'assets/img/social-card.png')));
console.log(pages.length,'HTML files,',links.size,'unique internal targets,',outs.size,'external URL formats,',pubs.length,'publications.');

// Run the site's event handlers on lightweight test elements without loading a browser.
function element(dataset={}) {
  const handlers={},cls=new Set();
  return {dataset,handlers,attrs:{},value:'',textContent:'',hidden:false,
    getAttribute(k){return this.attrs[k]},closest(){return null},matches(){return false},
    setAttribute(k,v){this.attrs[k]=v},
    addEventListener(k,v){(handlers[k]??=[]).push(v)},
    fire(k,e={}){for(const fn of handlers[k]||[])fn(e)},
    contains(el){return this===el},
    classList:{toggle(k,flag){flag?cls.add(k):cls.delete(k)},contains:k=>cls.has(k),add:k=>cls.add(k),remove:k=>cls.delete(k)},
    focus(){this.focused=true},
  };
}
const elements=Object.fromEntries(['button.theme','button.menu','#primary','#query','#counter','#reset','#empty'].map(k=>[k,element()]));
const buttons=matches(archive,/data-filter="([^"]+)"/g).map(filter=>element({filter}));
const rows=Array.from(archive.matchAll(/<article id="([^"]+)" class="record" data-kind="(\w+)" data-first="(\w+)"[^>]*>([\s\S]*?)<\/article>/g),([,id,kind,first,text])=>Object.assign(element({kind,first}),{id,textContent:text.replace(/<[^>]*>/g,' ')}));
const panels={}, news=data('updates').map(()=>element());
const switches=Array.from((html['index.html']+html['research.html']).matchAll(/data-set="([^"]+)" aria-pressed="(true|false)" aria-controls="([^"]+)"/g),([,set,pressed,id])=>{
 const btn=element({set});
 btn.setAttribute('aria-pressed',pressed);
 btn.setAttribute('aria-controls',id);
 panels[id]=element();
 return btn;
});
const newsButtons=matches(html['index.html'],/data-news="(-?1)"/g).map(news=>element({news}));
const lists={'.record':rows,'[data-filter]':buttons,'[data-set]':switches,'[data-news]':newsButtons,'.bulletins p':news};
const document=Object.assign(element(),{documentElement:element(),body:element(),
 querySelector:k=>elements[k]??null,querySelectorAll:k=>lists[k]||[],getElementById:id=>panels[id]||rows.find(r=>r.id===id)});
const window=Object.assign(element(),{matchMedia:()=>Object.assign(element(),{matches:false})});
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
assert.equal(switches.length,picks.length+data('map').length);
for(const b of switches){
  b.fire('click');
  const visible=switches.filter(item=>item.dataset.set===b.dataset.set&&!panels[item.attrs['aria-controls']].hidden);
  assert.deepEqual(visible,[b]);
  assert.equal(b.attrs['aria-pressed'],'true');
}
location.hash='#flub';
window.fire('hashchange');
assert.equal(panels.flub.hidden,false);
assert.equal(panels.h5.hidden,true);
assert.ok(news.length>1);
assert.equal(newsButtons.length,2);
for(const b of newsButtons){
  b.fire('click');
  assert.equal(news.filter(item=>!item.hidden).length,1);
  assert.equal(news[b.dataset.news==='-1'?news.length-1:0].hidden,false);
}
console.log('Project, map, direct link and news navigation tests passed.');

import {createRequire} from 'node:module';
import {readTree} from './tree.mjs';
const draw=createRequire(import.meta.url)(join(out,'assets/tree.js'));
const src=load('assets/img/h5-nextstrain-tree.svg'), tree=readTree(src);
const encoded=html['index.html'].match(/<script type="application\/json" id="branch-positions">(.+?)<\/script>/)[1];
assert.deepEqual(JSON.parse(encoded),tree);
const tips=src.match(/<circle cx=/g).length;
for(const radial of [true,false]){
  const diagram=draw(tree,radial);
  assert.equal(diagram.points.length,tips);
  diagram.points.forEach(({pos},i)=>{
    assert.ok(pos.every(value=>value>=0&&value<=720));
    assert.match(diagram.trace(i),/^M/);
    assert.doesNotMatch(diagram.trace(i),/NaN|undefined/);
  });
}
const layers=Object.fromEntries(['.lines','.dots','.hairs','.marker','.trace'].map(k=>[k,element()]));
const chart=Object.assign(element(),{querySelector:key=>layers[key],closest:()=>element(),getBoundingClientRect:()=>({left:0,top:0,width:720,height:720})});
const layouts=matches(html['index.html'],/data-layout="([^"]+)"/g).map(layout=>element({layout}));
runInNewContext(load('assets/tree.js'),{document:{querySelector:()=>chart,querySelectorAll:()=>layouts,getElementById:()=>({textContent:encoded})}});
const press=key=>chart.fire('keydown',{key,preventDefault(){}});
assert.equal(chart.attrs['aria-valuemax'],String(tips));
press('End');press('ArrowRight');
assert.equal(chart.attrs['aria-valuenow'],String(tips));
press('Home');press('ArrowRight');
assert.equal(chart.attrs['aria-valuenow'],'2');
layouts[1].fire('click');
assert.equal(chart.attrs['aria-valuenow'],'2');
assert.equal(layers['.lines'].attrs.d,draw(tree,false).lines);
const [clientX,clientY]=draw(tree,false).points[12].pos;
chart.fire('pointerdown',{clientX,clientY});
assert.equal(chart.attrs['aria-valuenow'],'13');
layouts[0].fire('click');
assert.equal(layers['.lines'].attrs.d,draw(tree,true).lines);
assert.equal(layers['.trace'].attrs.d,draw(tree,true).trace(12));
console.log(tips,'tips checked in both layouts. Keyboard, pointer and layout tests passed.');

// Exercise the viewer interface with a stub for its external network provider.
for(const fail of [false,true]){
  const host=element(), launch=element(), status=element(), still=element(), label=element();
  const widgets={'#molstar-viewer':host,'#launch-model':launch,'#structure-status':status};
  host.parentElement=Object.assign(element(),{querySelector:()=>still});
  host.hidden=true;
  launch.querySelector=()=>label;
  let requested;
  const viewer={create:async()=>({loadPdb:async id=>{requested=id;if(fail)throw Error('Offline')}})};
  const sandbox={document:{querySelector:k=>widgets[k]},window:{molstar:{Viewer:viewer},dispatchEvent(){}},Event:class{},setTimeout,clearTimeout};
  runInNewContext(load('assets/structure.js'),sandbox);
  const start=launch.handlers.click[0];
  assert.equal(requested,undefined);
  await start();
  assert.equal(requested,'9dip');
  assert.equal(still.hidden,!fail);
  assert.equal(host.hidden,fail);
  if(fail)assert.match(status.textContent,/RCSB viewer/);
  else{await start();assert.equal(still.hidden,false);assert.equal(host.hidden,true)}
}
console.log('Viewer launch, still image and error handling tests passed with a stub provider.');
