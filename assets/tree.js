// One drawing routine for the static figure and the interactive layouts.
(function(){
  'use strict';
  const round=n=>Math.round(n*10)/10;
  const xy=(r,a)=>[round(360+Math.cos(a)*r),round(360+Math.sin(a)*r)];
  function draw(data,radial=true) {
    const limbs=[], ends=[], points=[], nodes=[], twigs=[];
    const polar=y=>(y-22)/676*6.19-0.73;
    const radius=x=>24+(x-24)*.5;
    const counts=data.map(d=>d[3]);
    for(let i=data.length-1;i>0;i--)counts[data[i][2]]+=counts[i];
    data.forEach(([x,y,up,last],index)=>{
      const angle=polar(y), r=0.26*radius(x)+.74*(336-320*Math.log(counts[index])/Math.log(counts[0]));
      const position=radial?xy(r,angle):[round(x*1.02+10),round(y)];
      const [left,top]=position;
      let segment='';
      if(up>=0){
        const ancestor=nodes[up];
        if(radial){
          const corner=xy(.17*r+.83*ancestor.r,angle);
          segment='M'+ancestor.pos+'Q'+corner+' '+position;
        }else segment='M'+ancestor.pos+'V'+top+'H'+left;
        limbs.push(segment)
      }
      nodes.push({up,segment,pos:position,r,a:angle});
      if(last){
        points.push({index,pos:position});
        ends.push('M'+position+'h.01');
        if(radial) twigs.push('M'+xy(r+3,angle)+'L'+xy(346,angle));
      }
    });
    function trace(i){
      let n=points[i].index, path='';
      while(n>0) {path+=nodes[n].segment;n=nodes[n].up}
      return path;
    }
    return {lines:limbs.join(''),dots:ends.join(''),hairs:twigs.join(''),points,trace}
  }
  if(typeof module!=='undefined'&&module.exports){ module.exports=draw;return }
  const chart=document.querySelector('#canopy');
  if(!chart) return;
  const data=JSON.parse(document.getElementById('branch-positions').textContent);
  const buttons=Array.from(document.querySelectorAll('[data-layout]'));
  const marker=chart.querySelector('.marker'), track=chart.querySelector('.trace');
  let active=0, figure;
  function highlight(i){
    const [cx,cy]=figure.points[i].pos;
    track.setAttribute('d',figure.trace(i));
    marker.setAttribute('cx',cx);marker.setAttribute('cy',cy);
    chart.setAttribute('aria-valuenow',String(i+1));
    chart.setAttribute('aria-valuetext','Tip '+(i+1)+' of '+figure.points.length);
    active=i;
  }
  function layout(radial){
    figure=draw(data,radial);
    for (const part of ['lines','dots','hairs']) chart.querySelector('.'+part).setAttribute('d',figure[part]);
    chart.classList.toggle('rectangular',!radial);
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(radial===(b.dataset.layout==='radial'))));
    highlight(active);
  }
  layout(true);
  buttons.forEach(b=>b.addEventListener('click',()=>layout(b.dataset.layout==='radial')));
  function pick(e){
    const rect=chart.getBoundingClientRect();
    const x=(e.clientX-rect.left)*720/rect.width, y=(e.clientY-rect.top)*720/rect.height;
    let index=active,min=Infinity;
    figure.points.forEach(({pos:[u,v]},i)=>{
      const distance=(x-u)**2+(y-v)**2;
      if(distance<min){index=i;min=distance}
    });
    if(index!==active)highlight(index);
    chart.classList.add('inspecting');
  }
  chart.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')pick(e)});
  chart.addEventListener('pointerdown',pick);
  chart.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')chart.classList.remove('inspecting')});
  chart.addEventListener('blur',()=>chart.classList.remove('inspecting'));
  chart.addEventListener('keydown',e=>{
    const last=figure.points.length-1;
    const value={ArrowLeft:active-1,ArrowDown:active-1,ArrowRight:active+1,ArrowUp:active+1,PageUp:active+20,PageDown:active-20,Home:0,End:last}[e.key];
    if(value==null)return;
    e.preventDefault();
    highlight(Math.max(0,Math.min(last,value)));
  });
  chart.setAttribute('tabindex','0');
  chart.setAttribute('role','slider');
  chart.setAttribute('aria-valuemin','1');
  chart.setAttribute('aria-valuemax',String(figure.points.length));
  chart.closest('figure').classList.add('interactive');
})();
