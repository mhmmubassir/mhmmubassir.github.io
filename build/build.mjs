// Run with Node 18+ from a local copy of this directory. No dependencies.
import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const out=existsSync(path.join(root,'dist'))?path.join(root,'dist'):root;
mkdirSync(out,{recursive:true});
const read=name=>JSON.parse(readFileSync(path.join(root,'content',name+'.json'),'utf8'));
const profile=read('profile'), records=read('publications'), stories=read('stories'), news=read('updates'), topics=read('map');
const {name,email,url,profiles,portrait,tree,lab,feature,year}=profile;
const P=Object.fromEntries(records.map(p=>[p.id,p]));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const a=(href,label,extra='')=>'<a href="'+esc(href)+'"'+(extra?' '+extra:'')+'>'+label+'</a>';
const formattedAuthor=s=>esc(s).replace('Mubassir, M. H. M.','<strong>Mubassir, M. H. M.</strong>').replaceAll('†','<sup>†</sup>');
const target=p=>p.doi?'https://doi.org/'+p.doi:p.link;
function paper(id,label){const p=P[id];return a(target(p),label||(p.kind==='preprint'?'Read preprint':'Read paper'),'aria-label="'+esc((label||'Read')+' — '+p.title)+'"')}
import {readTree} from './tree.mjs';
import {createRequire} from 'node:module';
const draw=createRequire(import.meta.url)(path.join(out,'assets/tree.js'));
const nodes=readTree(readFileSync(path.join(out,'assets/img/h5-nextstrain-tree.svg'),'utf8'));
const drawing=draw(nodes);
const href=key=>P[key]?target(P[key]):(profile[key]||key);
const links=pairs=>pairs.map(([k,label])=>a(href(k),esc(label))).join(' ');
const icon={
  play:'<path d="M7 4 20 12 7 20Z" fill="currentColor" stroke="none"/>',
  model:'<path d="M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10"/>',
  expand:'<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',
  radial:'<circle cx="12" cy="12" r="8.5"/><path d="M12 4v8l6 5M4 13l8-1 6-6m-6 6-2 8"/>',
  rect:'<path d="M4 12h5m0-6v12m0-12h6m0-3v6m0-6h6m-6 6h6m-12 9h6m0-3v6m0-6h6m-6 6h6"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.45 1.45M17.65 17.65l1.45 1.45m0-14.2-1.45 1.45M6.35 17.65 4.9 19.1"/>',
  moon:'<path d="M20.7 14.2A9 9 0 0 1 9.8 3.3a9 9 0 1 0 10.9 10.9Z"/>',
  doc:'<path d="M5 2.75h9L19 8v13.25H5zM14 3v5h5m-10 4h6m-6 4h6"/>',
  menu:'<path d="M3 6.5h18M3 12h18M3 17.5h18"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>',
  mail:'<rect x="2" y="4.5" width="20" height="15" rx="2"/><path d="m3 6 9 7 9-7"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.4"/><path d="m16 16 5 5"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>'
}
const svg=k=>'<svg class="icon '+k+'" width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7">'+icon[k]+'</svg>';
const profileLinks=Object.entries(profiles).map(([label,href])=>a(href,label)).join(' ');
const emailLink=a('mailto:'+email,svg('mail')+esc(email),'class="email"');
function header(id) {
 const home=id==='index'?'':'index.html';
 const mainLinks=[
   [home+'#projects','Research'],[home+'#about','About'],['publications.html','Publications'],
   [home+'#talks','Talks'],['research.html','Research map'],['#contact','Contact']
 ];
 return `<a class="skip" href="#main">Skip to content</a>
 <header class="mast"><div class="wrap navrow">
   <a class="brand" href="${home||'#top'}" aria-label="${name} home"><img src="assets/branch.svg" width="38" height="38" alt=""><span>${name}</span></a>
   <nav id="primary" aria-label="Main navigation">${mainLinks.map(([to,label])=>a(to,label,to===id+'.html'?'aria-current="page"':'')).join(' ')}</nav>
   <button type="button" class="theme js-only" aria-label="Switch to dark mode">${svg('moon')}${svg('sun')}</button>
   <button type="button" class="menu js-only" aria-expanded="false" aria-controls="primary" aria-label="Open menu">${svg('menu')}${svg('close')}</button>
 </div></header>`;
}
function footer(){
 return `<footer id="contact" class="ink" tabindex="-1"><div class="wrap">
    <div class="reach">
      <div><h2>Get in touch</h2><p>${emailLink}</p></div>
      <div><p>Institute of Bioinformatics<br>University of Georgia, Athens</p>
      <div class="links">${profileLinks} ${a(profile.researchGate,'ResearchGate')}</div></div>
    </div>
    <div class="end"><span>© ${year} ${name}</span><span>Updated ${esc(profile.updated)}</span><a href="#top">Back to top</a></div>
 </div></footer>`;
}

function page(page,title,desc,main){
  const file=page+'.html', canonical=url+(page==='index'?'':file),absTitle=page==='index'?name+' | '+title:title+' | '+name;
  const person={'@context':'https://schema.org','@type':'Person',name,url,jobTitle:'Ph.D. candidate in Bioinformatics',image:portrait,affiliation:{'@type':'CollegeOrUniversity',name:'University of Georgia'},sameAs:[...Object.values(profiles),profile.researchGate,profile.brac]};
  const robots=page==='404'?'<meta name="robots" content="noindex">':'<link rel="canonical" href="'+canonical+'">';
  const markup=`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(absTitle)}</title>
<meta name="author" content="${name}">
<meta name="description" content="${esc(desc)}">
${robots}
<meta property="og:title" content="${esc(absTitle)}">
<meta property="og:type" content="${page==='index'?'profile':'website'}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(url)}assets/img/social-card.png">
<meta property="og:image:alt" content="M H M Mubassir and a circular view of the U.S. H5N1 tree">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#102431">
<meta name="color-scheme" content="light dark">
<link rel="icon" href="assets/branch.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/manrope.woff" as="font" type="font/woff" crossorigin>
<link rel="preload" href="assets/fonts/newsreader.woff" as="font" type="font/woff" crossorigin>
${page==='index'?'<script type="application/ld+json">'+JSON.stringify(person).replaceAll('<','\\u003c')+'</script>':''}
<script>try {const m = localStorage.getItem('mhm-theme'); if (m==='light'||m==='dark') document.documentElement.dataset.theme=m} catch {}</script>
<link rel="stylesheet" href="assets/academic.css">
<script defer src="assets/academic.js"></script>
${page==='index'?'<script defer src="assets/tree.js"></script><script defer src="assets/structure.js"></script>':''}
</head>
<body id="top" class="page-${page}">
${header(page)}
<main id="main" class="${page==='index'?'':'wrap inside'}" tabindex="-1">${main}</main>
${footer()}
</body>
</html>\n`;
  writeFileSync(path.join(out,file),page==='404'?markup.replace('<head>','<head>\n<base href="/">').replaceAll('href="#contact"','href="index.html#contact"').replaceAll('href="#main"','href="404.html#main"').replaceAll('href="#top"','href="index.html"'):markup)
}

// Each panel is a normal section before progressive enhancement.
const switches=(items,key,label,extra='')=>`<div class="switches js-only ${extra}" role="group" aria-label="${label}">
${items.map((p,i)=>`<button type="button" data-set="${key}" aria-pressed="${!i}" aria-controls="${p.id}">${esc(p.tab||p.title)}</button>`).join(' ')}
</div>`;
const bigPicture=(f,alt,w,h,extra='')=>`<a class="picture ${extra}" data-enlarge href="assets/img/${f}" aria-label="Enlarge image. ${esc(alt)}">
  <img src="assets/img/${f}" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async">
  <span class="full-icon">${svg('expand')}</span></a>`;
function story(s){
 return `<article class="story" data-panel="project" id="${s.id}" aria-labelledby="title-${s.id}">
   <figure>${bigPicture(s.image,s.alt,s.width,s.height,s.id==='flub'?'uncropped':'')}
    <figcaption>${esc(s.caption)}${s.source?' · '+a(href(s.source),esc(s.credit)):''}</figcaption></figure>
   <div class="story-copy">
    <h3 id="title-${s.id}">${esc(s.title)}</h3>
    ${s.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('\n')}
    <div class="links">${s.paper?paper(s.paper,P[s.paper].kind==='preprint'?'Read the preprint':'Read the paper'):''} ${links(s.links)}</div>
   </div>
 </article>`;
}

const hero=`<section class="hero ink" aria-labelledby="question">
 <div class="wrap hero-layout">
   <div class="hero-copy">
    <p class="byline">Influenza evolution</p>
    <h1 id="question">How does flu<br> cross species?</h1>
    <p class="intro">I’m Mubassir, a Ph.D. candidate in Bioinformatics at the University of Georgia. In the ${a(lab,'Bahl Lab')}, I study how influenza viruses evolve as they move between birds and mammals.</p>
    <div class="actions">${a('#projects','Explore my research','class="button"')} ${a('#about','About me')}</div>
   </div>
   <figure id="evolution" class="canopy">
    <svg id="canopy" viewBox="0 0 720 720" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Trace branches of a simplified U.S. H5N1 family tree" aria-describedby="tree-description" fill="none" stroke-linecap="round">
      <path class="hairs" d="${drawing.hairs}"/><path class="lines" d="${drawing.lines}"/>
      <path class="dots" d="${drawing.dots}"/><path class="trace"/><circle class="marker" r="6"/>
    </svg>
    <script type="application/json" id="branch-positions">${JSON.stringify(nodes)}</script>
    <figcaption>
       <div class="caption-row">
        <span>U.S. H5N1 tree · ${a(tree,'Nextstrain')}</span>
        <div role="group" class="layout" aria-label="Tree layout">
         <button type="button" data-layout="radial" aria-pressed="true" title="Circular layout" aria-label="Circular layout">${svg('radial')}</button>
         <button type="button" data-layout="linear" aria-pressed="false" title="Rectangular layout" aria-label="Rectangular layout">${svg('rect')}</button>
         <button type="button" class="help" aria-expanded="false" aria-label="About this tree" aria-controls="tree-description" title="About this tree">i</button>
        </div>
       </div>
       <p id="tree-description">A simplified drawing of my U.S. tree. Point to a tip, tap it or use the arrow keys to trace a lineage. Branch lengths in the circular view don’t represent dates. The full tree on Nextstrain covers December 2021 to March 2025.</p>
    </figcaption>
   </figure>
 </div>
</section>`;

const latest=`<section id="news" aria-label="Recent news" class="latest">
  <div class="wrap ticker"><h2>News</h2>
    <div class="bulletins" aria-live="polite" aria-atomic="true">${news.map(([date,desc,to])=>`<p><span>${esc(date)}</span> ${a(href(to),esc(desc))}</p>`).join('')}</div>
    <div class="newsbuttons js-only">
      <button type="button" data-news="-1" aria-label="Previous news item">Prev</button><span aria-hidden="true">/</span>
      <button type="button" data-news="1" aria-label="Next news item">Next</button>
    </div>
  </div></section>`;
const research=`<section class="research wrap block" aria-labelledby="research-title" id="projects">
  <div class="section-head"><h2 id="research-title">Research</h2>${switches(stories,'project','Choose a research story')}</div>
  ${stories.map(story).join('\n')}
  <div class="research-bottom">${a('research.html','Explore the research map')} ${a('publications.html','All publications')}</div>
</section>`;
const model=`<section id="structure" class="model-section" aria-labelledby="protein-title">
 <div class="wrap feature block">
  <div>
   <p class="byline">Structural biology</p>
   <h2 id="protein-title">The protein that gives H5 its name</h2>
   <p>The H in H5N1 stands for hemagglutinin. It’s one of the proteins on the surface of a flu virus and the one I spend most of my time thinking about.</p>
   <p>Three copies of the protein come together to form a single spike. In this structure, you can see the broad head of the spike and the narrower stem beneath it.</p>
   <p class="credit">Structure by ${a('https://doi.org/10.1126/science.adt0180','Lin et al.')}, <em>Science</em> (2024). Image from ${a('https://www.rcsb.org/structure/9DIP','RCSB PDB 9DIP')}.</p>
   <div class="actions">
    <button type="button" class="button js-only" id="launch-model" aria-controls="molstar-viewer" aria-expanded="false">${svg('model')} <span>Explore in 3D</span></button>
    ${a('https://www.rcsb.org/3d-view/9DIP','Open the RCSB viewer')}
   </div>
  </div>
  <figure class="structure-frame">
    <div class="structure-stage">
     <img src="assets/img/structure.jpg" width="454" height="454" alt="Ribbon representation of three hemagglutinin units forming the head and stem of an H5 spike" loading="lazy">
     <div id="molstar-viewer" hidden></div>
    </div>
    <figcaption id="structure-status" role="status">H5 hemagglutinin · PDB 9DIP</figcaption>
  </figure>
 </div>
</section>`;

const about=`<section id="about" class="portrait-story wrap block" aria-labelledby="about-title">
 <figure class="portrait"><img class="headshot" src="${esc(portrait)}" data-fallback="${esc(profile.portraitFallback)}" loading="lazy" width="600" height="600" alt="M H M Mubassir">
 <figcaption>${a(feature,'Portrait from UGA’s influenza B story','class="portrait-credit"')}</figcaption></figure>
 <div><h2 id="about-title">About me</h2>
 <p class="standfirst">I came to influenza by way of rice.</p>
 <p>I studied agriculture and biotechnology in Bangladesh. In Malaysia, I worked on a ${paper('xa21','rice immune receptor')} that recognizes a bacterial signal. Years later, I found myself asking a related question about flu. How do two molecules recognize each other?</p>
 <p>My master’s work at UGA brought me to vaccine antigen design. Now, as a doctoral student in Justin Bahl’s lab, I work with virologists, glycobiologists and ecologists to connect what we see in the lab with the history of outbreaks.</p>
 <p id="teaching">I’m also a lecturer at ${a(profile.brac,'BRAC University')} in Dhaka, currently on study leave. I founded the department’s Bioinformatics Laboratory there. Two of my students went on to lead studies on ${paper('rlk','Arabidopsis')} and ${paper('osserk','rice')}.</p>
 <p>Outside the lab, I co-founded Jolchhobi Films and taught storytelling at the BRAC University Film Club.</p>
 <div class="links">${emailLink} ${a(profiles['Google Scholar'],'Google Scholar')}</div>
 </div></section>`;

const talks=`<section id="talks" class="talks ink" aria-labelledby="talk-title">
 <div class="wrap block">
   <div class="talk-spread">
    <figure>${bigPicture('conference-ceirr.webp','M H M Mubassir presenting at a CEIRR meeting at Emory University',1800,1266)}
      <figcaption>Speaking at a CEIRR meeting at Emory University in Atlanta.</figcaption>
    </figure>
    <div>
      <p class="byline">Talks</p>
      <h2 id="talk-title">How worried should we be about bird flu?</h2>
      <p>That was the question I took to the Institute of Bioinformatics Symposium at UGA in fall 2026. My presentation won first place in the short talk competition.</p>
      <details><summary>Other recent talks ${svg('plus')}</summary>
       <p>In June 2026, I presented the evolutionary history of H5 in the U.S. at the Ecology and Evolution of Infectious Diseases meeting at Virginia Tech.</p>
       <p>In May, I spoke about variation in influenza proteins at the fifth annual CEIRR network meeting at Emory.</p>
      </details>
    </div>
   </div>
 </div>
</section>`;
const paperFeature=`<section id="publications" aria-labelledby="featured-title" class="wrap publication-spotlight block">
 <div><p class="byline">Featured paper</p><h2 id="featured-title">Why two lineages of influenza B bind differently</h2>
   <p>I worked with Caroline Page and colleagues at UGA to explain a difference between the Victoria and Yamagata lineages. The illustration shows how the same part of the virus interacts with two types of receptors.</p>
   <div class="links">${paper('flub','Journal of Virology')} ${a(feature,'Read the UGA feature')}</div>
   <p class="paper-hub">${a('publications.html','Browse all publications','class="button"')}</p>
 </div>
 <figure>${bigPicture('flub.jpg','Illustration by M H M Mubassir of receptor binding in Victoria and Yamagata viruses',1200,840,'uncropped')}
   <figcaption>Influenza B · M H M Mubassir / UGA</figcaption></figure>
 </section>`;
const zoom=`<dialog aria-label="Enlarged photograph" id="lightbox">
 <button type="button" aria-label="Close image" autofocus>${svg('close')}</button>
 <img src="assets/branch.svg" alt=""><p></p></dialog>`;
page('index','Influenza evolution at the University of Georgia','I’m M H M Mubassir, a Ph.D. candidate in Bioinformatics at the University of Georgia. Explore my work on influenza evolution, receptor biology and viral antigen design.',[hero,latest,research,model,about,talks,paperFeature,zoom].join('\n'));


const map=`<header class="page-head">
 <h1>Research map</h1>
 <p>What connects a bird’s migration route to a protein on the surface of a virus? Choose a topic to see how I approach that question.</p>
</header>
<section class="map-block" aria-label="Explore my research">
 <div class="map-art js-only">
   <svg class="connections" viewBox="0 0 500 415" aria-hidden="true" preserveAspectRatio="none">
    <path d="M250 206Q211 105 250 50M250 206Q335 121 410 157M250 206Q385 266 370 350M250 206Q222 318 130 350M250 206Q165 222 90 157"/>
    <path class="secondary" d="M90 157Q112 63 250 50Q378 85 410 157Q460 270 370 350Q250 393 130 350Q45 310 90 157Z"/>
   </svg>
   <div class="center">Influenza</div>
   ${switches(topics,'topic','Choose a topic','map-buttons')}
 </div>
 <div class="topics" id="methods">${topics.map(t=>`<article data-panel="topic" id="${t.id}">
    <p class="byline">${esc(t.title)}</p><h2>${esc(t.heading)}</h2><p>${esc(t.text)}</p><div class="links">${links(t.links)}</div>
 </article>`).join('')}</div>
</section>
<section class="reading" id="learning"><h2>Resources</h2>
 <p>These are useful places to start if you want to read a tree, look at a protein or follow a seminar.</p>
 <div class="resources">
 <details><summary>Reading an evolutionary tree ${svg('plus')}</summary>
   <p>In a viral family tree, two samples that meet at a recent branch point share a recent ancestor. The branching pattern is only one part of the story. The sampling dates and locations help make sense of it.</p>
   <div class="links">${a('https://nextstrain.org/','Nextstrain')} ${a('https://www.youtube.com/playlist?list=PLS4EOa5fdsSvBkARqHV_cuBKLw9aMAlum','Fogarty lectures on phylodynamics')}</div>
 </details>
 <details><summary>Looking at a protein ${svg('plus')}</summary>
   <p>When I read about a protein, I like to look at it from several angles. A rotating view makes it much easier to understand which parts of the molecule are close together.</p>
   <div class="links">${a('https://www.rcsb.org/','RCSB Protein Data Bank')} ${a('https://molstar.org/','Mol* viewer')} ${a('index.html#structure','View H5 on this site')}</div>
 </details>
 <details><summary>Seminars and courses ${svg('plus')}</summary>
   <p>For seminars on protein science, I follow the Boston Protein Design and Modeling Club. Stanford’s CS229 lectures cover the mathematics behind statistical learning.</p>
   <div class="links">${a('https://www.youtube.com/@bpdmc/videos','Boston Protein Design and Modeling Club')} ${a('https://www.youtube.com/playlist?list=PLoROMvodv4rMiGQp3WXShtMGgzqpfVfbU','Stanford CS229')}</div>
 </details>
 </div>
</section>`;
page('research','Research map','Explore the connections between influenza evolution, host ecology, protein structure, receptor biology and experimental virology.',map);

const filterKinds={all:'All',article:'Journal articles',preprint:'Preprints',first:'First or co-first author'};
const first=p=>p.authors.startsWith('Mubassir, M. H. M.')||p.equal===true;
const filterMatch=(p,key)=>key==='all'||p.kind===key||(key==='first'&&first(p));
const count=key=>records.filter(p=>filterMatch(p,key)).length;
function publication(p){
  const url=target(p),id=esc(p.id);
  const fields=[p.doi?a(url,'doi:'+esc(p.doi)):'',p.link?a(p.link,esc(p.resource||'Article'),'aria-label="'+esc((p.resource||'Article')+' — '+p.title)+'"'):'',p.equal?'<span>† Equal contribution</span>':'',p.distinction?'<span class="distinction">'+esc(p.distinction)+'</span>':''];
  const extras=fields.filter(Boolean).join(' ');
  return `<article id="${id}" class="record" data-kind="${p.kind}" data-first="${first(p)}" aria-labelledby="title-${id}">
    <div class="pub-meta"><span class="date">${p.year}</span><span>${p.kind==='article'?'Journal article':'Preprint'}</span>${first(p)?'<span class="credit">'+(p.equal?'Co-first author':'First author')+'</span>':''}</div>
    <div><h2 id="title-${id}">${url?a(url,esc(p.title)):esc(p.title)}</h2>
      <p class="authors">${formattedAuthor(p.authors)}</p>
      <p class="journal"><em>${esc(p.venue)}</em>${p.details&&p.details!=='Preprint'?' · '+esc(p.details):''}</p>
      ${extras?'<div class="links">'+extras+'</div>':''}</div>
  </article>`
}
const archive=`
 <header class="page-head">
   <h1>Publications</h1>
   <p>${count('article')} journal articles and ${count('preprint')} preprints. <span class="contribution">† Equal contribution.</span></p>
   <div class="links">${a(profiles['Google Scholar'],'Google Scholar')} ${a(profiles.ORCID,'ORCID')}</div>
 </header>
 <div class="archive-tools js-only">
   <label class="searchbox">${svg('search')}<span class="sr">Search by title, author, journal, year or DOI</span>
    <input id="query" type="search" placeholder="Search publications" autocomplete="off" aria-controls="records">
   </label>
   <div class="filters" role="group" aria-label="Filter publications">
     ${Object.entries(filterKinds).map(([k,label])=>`<button type="button" data-filter="${k}" aria-pressed="${k==='all'}" aria-controls="records">${esc(label)} <span>${count(k)}</span></button>`).join(' ')}
   </div>
   <div class="results"><span id="counter" role="status" aria-live="polite" aria-atomic="true">Showing all ${records.length} publications</span><button id="reset" type="button" hidden>Clear filters</button></div>
 </div>
 <div id="records">${[...records].sort((a,b)=>b.year-a.year).map(publication).join('\n')}</div>
 <p id="empty" hidden>Try a different term or clear the filters to see all publications.</p>`;
page('publications','Publications','Journal articles and preprints by M H M Mubassir, from influenza evolution and viral proteins to plant receptor biology. Search by author, year, journal, title or DOI.',archive);
page('404','Page not found','Find M H M Mubassir’s research and publications.',`<section class="page-head error"><h1>Page not found</h1><p>The link might be out of date. You can still find my work here.</p><div class="links">${a('index.html','Home')} ${a('research.html','Research')} ${a('publications.html','Publications')}</div></section>`);
writeFileSync(path.join(out,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+['','research.html','publications.html'].map(p=>'  <url><loc>'+esc(url+p)+'</loc></url>').join('\n')+'\n</urlset>\n');
writeFileSync(path.join(out,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+url+'sitemap.xml\n');
writeFileSync(path.join(out,'.nojekyll'),'');
console.log('Built home, research, archive and 404 pages from',records.length,'publication records.');
