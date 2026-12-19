// Retain the original viewer and its pinned integrity values. Only load on request.
(function(){
  'use strict';
  const d=document, host=d.querySelector('#molstar-viewer');
  const launch=d.querySelector('#launch-model'), status=d.querySelector('#structure-status');
  if(!host||!launch||!status)return;
  const stage=host.parentElement;
  const label=launch.querySelector('span');
  const preview=stage.querySelector('img');
  const caption=status.textContent;
  const MOLSTAR = {
    js: 'https://cdn.jsdelivr.net/npm/molstar@5.10.1/build/viewer/molstar.js',
    jsHash: 'sha384-A7AzJS3wWUGFfOgUxj+NMW6sOujbL01gqs/4l1zlprZM0csgVHBGWFMh4CZBqFv+',
    css: 'https://cdn.jsdelivr.net/npm/molstar@5.10.1/build/viewer/molstar.css',
    cssHash: 'sha384-RIontCdJN53gEl2fmiHN+4bscIBvaUaOiCeeGktXqmFqdEBF+COnSdt9O4IKFSvq'
  };

  let molstarPromise = null;
  function loadMolstar() {
    if (molstarPromise) return molstarPromise;
    molstarPromise = new Promise(function (resolve, reject) {
      if (window.molstar && window.molstar.Viewer) return resolve();

      const style = d.createElement('link');
      style.rel = 'stylesheet';
      style.href = MOLSTAR.css;
      style.integrity = MOLSTAR.cssHash;
      style.crossOrigin = 'anonymous';
      d.head.appendChild(style);

      const script = d.createElement('script');
      script.src = MOLSTAR.js;
      script.integrity = MOLSTAR.jsHash;
      script.crossOrigin = 'anonymous';
      script.onload = function () {
        (window.molstar && window.molstar.Viewer) ? resolve() : reject(new Error('Mol* loaded but exposed no Viewer'));
      };
      script.onerror = function () { reject(new Error('Mol* could not be fetched')); };
      d.head.appendChild(script);
    });
    return molstarPromise;
  }


  let ready=false;
  const show=state=>{
    preview.hidden=state;
    host.hidden=!state;
    launch.setAttribute('aria-expanded',String(state));
    label.textContent=state?'Show still image':'Explore in 3D';
    status.textContent=state?'Drag to rotate. Pinch or scroll to zoom.':caption;
    if(state)window.dispatchEvent(new Event('resize'));
  };
  async function start(){
    if(ready){show(host.hidden);return}
    launch.disabled=true;
    label.textContent='Loading model…';
    status.textContent='Loading the 3D viewer from Mol*…';
    let timer;
    const deadline=new Promise((_,fail)=>{
      timer=setTimeout(()=>fail(Error('Model request timed out')),30000);
    });
    const create=async()=>{
      await loadMolstar();
      if(!launch.disabled) return;
      host.hidden=false;
      stage.classList.add('loading');
      const viewer = await window.molstar.Viewer.create('molstar-viewer', {
        layoutIsExpanded: false,
        layoutShowControls: false,
        layoutShowRemoteState: false,
        layoutShowSequence: false,
        layoutShowLog: false,
        layoutShowLeftPanel: false,
        collapseLeftPanel: true,
        viewportShowExpand: false,
        viewportShowSelectionMode: false,
        viewportShowAnimation: false,
        viewportShowSettings: false,
        pdbProvider: 'rcsb',
        emdbProvider: 'rcsb'
      });
      await viewer.loadPdb('9dip');

    };
    try{
      await Promise.race([create(),deadline]);
      ready=true;
      show(true);
    }catch{
      show(false);
      status.textContent='The interactive view couldn’t load here. You can still open the RCSB viewer.';
      launch.hidden=true;
    }finally{
      clearTimeout(timer);
      launch.disabled=false;
      stage.classList.remove('loading');
    }
  }
  launch.addEventListener('click',start);
})();
