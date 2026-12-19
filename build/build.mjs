// Run with Node 18+ from a local copy of this directory. No dependencies.
import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const out=existsSync(path.join(root,'dist'))?path.join(root,'dist'):root;
mkdirSync(out,{recursive:true});
const read=name=>JSON.parse(readFileSync(path.join(root,'content',name+'.json'),'utf8'));
const profile=read('profile'), records=read('publications'), picks=read('selected'), courses=read('courses');
const {name,email,cv,url,profiles,portrait,tree,lab,feature,year}=profile;
const P=Object.fromEntries(records.map(p=>[p.id,p]));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const a=(href,label,extra='')=>'<a href="'+esc(href)+'"'+(extra?' '+extra:'')+'>'+label+'</a>';
const formattedAuthor=s=>esc(s).replace('Mubassir, M. H. M.','<strong>Mubassir, M. H. M.</strong>').replaceAll('†','<sup>†</sup>');
const target=p=>p.doi?'https://doi.org/'+p.doi:p.link;
function paper(id,label){const p=P[id];return a(target(p),label||(p.kind==='preprint'?'Read preprint':'Read paper'),'aria-label="'+esc((label||'Read')+' — '+p.title)+'"')}
const icon={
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
const cvLink=a(cv,svg('doc')+'CV <span>(PDF)</span>','class="cv" aria-label="Curriculum vitae (PDF)"');
function header(page) {
  const home=page==='index';
  const navLink=(href,text,handle)=>a(href,text,page===handle?'aria-current="page"':'');
  return `<a class="skip" href="#main">Skip to content</a>
    <header class="mast"><div class="wrap navrow">
      <a class="brand" href="${home?'#top':'index.html'}" aria-label="${name} home"><img width="36" height="36" src="assets/branch.svg" alt=""><span>${name}</span></a>
      <nav id="primary" aria-label="Main navigation">
        ${navLink('research.html','Research','research')}
        ${navLink('publications.html','Publications','publications')}
        ${a((home?'':'index.html')+'#teaching','Teaching')}
        ${a('#contact','Contact')}
      </nav>
      ${cvLink}
      <button type="button" class="theme js-only" aria-label="Switch to dark mode" title="Switch theme">${svg('moon')}${svg('sun')}</button>
      <button type="button" class="menu js-only" aria-controls="primary" aria-expanded="false" aria-label="Open menu">${svg('menu')}${svg('close')}</button>
    </div></header>`;
}
function footer(){
  return `<footer id="contact" tabindex="-1"><div class="wrap">
    <div class="contactrow"><div><h2>Contact</h2>
    <p>${emailLink}</p><p>Institute of Bioinformatics<br>University of Georgia, Athens, GA</p></div>
    <div class="footer-links"><div class="links">${profileLinks}</div><div class="links">${a(profile.researchGate,'ResearchGate')} ${a(profile.brac,'BRAC University')} ${a(cv,'CV (PDF)')}</div></div></div>
    <div class="end"><span>© ${year} ${name}</span>${a(feature,"Portrait · UGA",'class="portrait-credit"')}<span>Updated ${esc(profile.updated)}</span><a href="#top">Back to top</a></div>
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
<meta property="og:image" content="${esc(url)}assets/social.png">
<meta property="og:image:alt" content="M H M Mubassir, Ph.D. candidate in Bioinformatics at the University of Georgia">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="color-scheme" content="light dark">
<link rel="icon" href="assets/branch.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/dm-sans-regular.woff" as="font" type="font/woff" crossorigin>
<link rel="preload" href="assets/fonts/lora-bold.woff" as="font" type="font/woff" crossorigin>
${page==='index'?'<script type="application/ld+json">'+JSON.stringify(person).replaceAll('<','\\u003c')+'</script>':''}
<script>try {const m = localStorage.getItem('mhm-theme'); if (m==='light'||m==='dark') document.documentElement.dataset.theme=m} catch {}</script>
<link rel="stylesheet" href="assets/academic.css">
<script defer src="assets/academic.js"></script>
</head>
<body id="top" class="page-${page}">
${header(page)}
<main id="main" class="wrap" tabindex="-1">${main}</main>
${footer()}
</body>
</html>\n`;
  writeFileSync(path.join(out,file),page==='404'?markup.replace('<head>','<head>\n<base href="/">').replaceAll('href="#contact"','href="index.html#contact"').replaceAll('href="#main"','href="404.html#main"').replaceAll('href="#top"','href="index.html"'):markup)
}
function study(o){
 const p=P[o.id],more=o.related==='citation'?'publications.html#'+p.id:profile[o.related];
 return `<article class="study" id="study-${p.id}">
     <div class="pub-meta"><span class="venue">${esc(p.venue)}</span><span>${p.year} · ${p.kind==='preprint'?'Preprint':esc(o.role)}</span>
     ${p.kind==='preprint'?'<span>'+esc(o.role)+'</span>':''}${p.distinction?'<span class="distinction">'+esc(p.distinction)+'</span>':''}</div>
     <div><h3>${a('research.html#'+p.id,esc(o.label))}</h3>
      <p>${esc(o.text)}</p>
      <div class="links">${paper(o.id)} ${a(more,esc(o.more))}</div>
     </div></article>`;
}
const home=`
<section aria-labelledby="identity" id="about" class="bio">
  <div class="intro">
    <h1 id="identity">${name}</h1>
    <p class="position">Ph.D. candidate in Bioinformatics</p>
    <p class="place">${a(lab,'Bahl Lab')}<span aria-hidden="true"> · </span>University of Georgia</p>
    <p class="lead">I study how influenza viruses evolve as they move between hosts. In my doctoral work, I ask which features of H5N1 in cattle were already present in viruses circulating in birds.</p>
    <div class="links identity-links">${emailLink} ${profileLinks}</div>
  </div>
  <figure class="portrait"><img src="${esc(portrait)}" data-fallback="${esc(profile.portraitFallback)}" width="600" height="600" alt="M H M Mubassir" fetchpriority="high" referrerpolicy="no-referrer"></figure>
</section>
<section class="selected section" id="projects" aria-labelledby="sel-title">
   <div class="section-head"><h2 id="sel-title">Selected research</h2>${a('publications.html','All publications')}</div>
   ${picks.map(study).join('\n')}
</section>
<section id="teaching" class="section split" aria-labelledby="teaching-title">
  <h2 id="teaching-title">Teaching &amp; mentoring</h2>
  <div>
    <p>At ${a(profile.brac,'BRAC University')} in Dhaka, I taught ${courses.reduce((n,c)=>n+c[1],0)} sections of ${courses.length} courses over 12 terms from 2017 to 2021. I’m a lecturer in the Biotechnology Program, on study leave since August 2021.</p>
    <p>I founded the department’s Bioinformatics Laboratory and supervised or co-supervised 11 students across 12 research projects. Two of those students published their work as first authors.</p>
    <div class="links">${paper('rlk','Chowdhury &amp; Mubassir, 2022')}${paper('osserk','Alvy et al., 2023')}</div>
    <details class="courses"><summary>Courses taught at BRAC University ${svg('chevron')}</summary>
      <table><caption class="sr">Courses and number of sections taught from 2017 to 2021</caption><thead><tr><th scope="col">Course</th><th scope="col">Sections</th></tr></thead>
      <tbody>${courses.map(([name,n,level])=>'<tr><th scope="row">'+esc(name)+(level?' · '+esc(level):'')+'</th><td>'+n+'</td></tr>').join('')}</tbody></table>
    </details>
  </div>
</section>
<section id="news" class="section split" aria-labelledby="news-heading">
  <div><h2 id="news-heading">News &amp; talks</h2>
   <figure class="margin-figure"><img src="assets/img/conference-ceirr.webp" width="1800" height="1266" alt="M H M Mubassir presenting at a lectern beside a CEIRR banner" loading="lazy" decoding="async">
   <figcaption>Speaking at a CEIRR meeting at Emory University.</figcaption></figure></div>
  <div><ul class="news">
   <li><time datetime="2026-12-07">Dec 2026</time><div>${paper('europe','Our study of H5 in Europe')} was published in <em>${P.europe.venue}</em>.</div></li>
   <li><span>Fall 2026</span><div>“How worried should we be about bird flu?” won first place in the short talk competition at UGA’s Institute of Bioinformatics Symposium.</div></li>
   <li><time datetime="2026-07-21">Jul 2026</time><div>We posted our ${paper('h5','H5N1 preprint')} on Research Square.</div></li>
   <li><time datetime="2026-06">Jun 2026</time><div>I presented my doctoral research at the Ecology and Evolution of Infectious Diseases meeting at Virginia Tech.</div></li>
   <li><time datetime="2026-05">May 2026</time><div>I spoke at the fifth annual CEIRR network meeting at Emory University in Atlanta.</div></li>
  </ul></div>
</section>
<section class="section split personal" id="beyond"><h2>Beyond the lab</h2>
 <p>I co-founded Jolchhobi Films. I’ve also taught storytelling at the BRAC University Film Club.</p>
</section>`;
page('index','Influenza research at the University of Georgia','M H M Mubassir is a Ph.D. candidate in Bioinformatics in the Bahl Lab at the University of Georgia. Research on influenza evolution, receptor biology and vaccine antigen design.',home)

const research=`
  <header class="page-head">
   <h1>Research</h1>
   <p class="lead">How does a virus that circulates in birds come to infect cattle? I study the history of influenza viruses and the proteins they use to recognize cells.</p>
   <p>I’m a Ph.D. candidate in ${a(lab,"Justin Bahl’s lab")} at the University of Georgia. I expect to complete my Ph.D. in Bioinformatics in July 2027.</p>
  </header>
  <section id="h5" class="split section">
    <div><h2>H5N1 in birds and cattle</h2><p class="status">Doctoral research</p>
    <figure class="margin-figure tree-figure">
      <img src="assets/img/h5-nextstrain-tree.svg" width="720" height="720" alt="A simplified view of relationships among U.S. H5N1 viruses" loading="lazy">
      <figcaption>Illustration from my U.S. H5N1 tree. ${a(tree,'View the full tree on Nextstrain')}.</figcaption>
    </figure></div>
    <div><h3>What was already present in birds?</h3>
    <p>When H5N1 was detected in dairy cattle, I wanted to know which features of the virus had appeared before it reached cattle. I traced the history of hemagglutinin (HA), the protein influenza uses to attach to cells, across U.S. outbreaks.</p>
    <p>Our preprint describes how the diversity of HA in birds helps explain what we see in cattle. The U.S. tree I maintain on Nextstrain covers 13,000 genomes sampled between December 2021 and March 2025.</p>
    <div class="links">${paper('h5','Read the preprint')} ${a(tree,'Explore the U.S. tree on Nextstrain')}</div>
    <h3>How well do our predictions hold up in the lab?</h3>
    <p>My second project looks at H5 viruses worldwide. I work with experimental virologists and glycobiologists at UGA to compare our predictions of receptor binding with laboratory measurements. Charles J. Russell and Richard Webby at St. Jude Children’s Research Hospital collaborate with us on HA stability.</p></div>
  </section>
  <section id="flub" class="split section">
    <div><h2>Influenza B</h2><p class="status">${esc(P.flub.venue)} · ${P.flub.year}</p></div>
    <div><h3>Why do two lineages of the same virus recognize different receptors?</h3>
    <p>Caroline K. Page and I shared first authorship on this study of the Victoria and Yamagata lineages. I led the evolutionary and structural analyses. Caroline and colleagues in S. Mark Tompkins’s lab led the experimental work.</p>
    <p>We found that a sugar attached near the receptor binding site on HA helps explain the difference. The ${a(feature,'UGA story about our study')} includes my 3D models of how the two lineages bind to receptors.</p>
    <div class="links">${paper('flub','Read the paper')} ${a('publications.html#flub','Full citation')}</div></div>
  </section>
  <section id="europe" class="split section">
    <div><h2>Avian influenza in Europe</h2><p class="status">${esc(P.europe.venue)} · ${P.europe.year}</p></div>
    <div><h3>How does the landscape shape the spread of H5?</h3>
    <p>I joined a team studying the movement of H5 viruses across Europe. We compared the evolutionary history of the viruses with seasonal patterns in bird movement and the distribution of wetlands. This work connects patterns we see in viral genomes to the places where birds gather.</p>
    <div class="links">${paper('europe','Read the paper')} ${a('publications.html#europe','Full citation')}</div></div>
  </section>
  <section class="split section" id="background">
    <div><h2>How I came to influenza</h2>
    <figure class="margin-figure lab-photo">
      <img src="assets/img/wetlab-pipetting.webp" width="1400" height="901" loading="lazy" decoding="async" alt="M H M Mubassir pipetting at a laboratory bench">
    </figure></div>
    <div><p>I first studied receptors in plants. During my M.Phil. at Universiti Teknologi Malaysia, I worked on how a ${paper('xa21','rice immune receptor')} recognizes a signal from a bacterial pathogen.</p>
    <p>During my M.S. in Pharmacy in Eva-Maria Strauch’s lab at UGA, I worked on vaccine antigens for influenza, RSV, human metapneumovirus and SARS-CoV-2. I also trained in recombinant protein expression and purification.</p>
    <p>My master’s thesis focused on the diversity of H3N2 hemagglutinin. I’m still interested in the same protein, but my questions now center on how it changes as influenza viruses move between species.</p>
    <aside id="structure"><h3>See hemagglutinin in 3D</h3>
      <p>For an example of what HA looks like, explore the H5 structure reported by ${a('https://doi.org/10.1126/science.adt0180','Lin et al.')} in <em>Science</em> (2024). The interactive viewer opens at the RCSB Protein Data Bank.</p>
      <div class="links">${a('https://www.rcsb.org/3d-view/9DIP','Open the 3D viewer')} ${a('https://www.rcsb.org/structure/9DIP','Structure 9DIP')}</div>
    </aside></div>
  </section>
  <div class="more-links links">${a('publications.html','All publications')} ${a(cv,'Curriculum vitae (PDF)')}</div>`;
page('research','Research','Research by M H M Mubassir on H5N1 in birds and cattle, influenza B receptor binding, the spread of avian influenza in Europe and vaccine antigen design.',research);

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
   <div class="links">${a(profiles['Google Scholar'],'Google Scholar')} ${a(profiles.ORCID,'ORCID')} ${a(cv,'CV (PDF)')}</div>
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
page('404','Page not found','Find M H M Mubassir’s research, publications and public CV.',`<section class="page-head error"><h1>Page not found</h1><p>The link might be out of date. You can still find my work here.</p><div class="links">${a('index.html','Home')} ${a('research.html','Research')} ${a('publications.html','Publications')} ${a(cv,'CV (PDF)')}</div></section>`);
writeFileSync(path.join(out,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+['','research.html','publications.html'].map(p=>'  <url><loc>'+esc(url+p)+'</loc></url>').join('\n')+'\n</urlset>\n');
writeFileSync(path.join(out,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+url+'sitemap.xml\n');
writeFileSync(path.join(out,'.nojekyll'),'');
console.log('Built home, research, archive and 404 pages from',records.length,'publication records.');
