// The original site's SVG encodes a binary tree in depth-first order.
// Keep the branch geometry, not a raster crop, so visitors can select a tip.
export function readTree(source){
 const seg=[...source.matchAll(/M([\d.]+),([\d.]+)([HV])([\d.]+)/g)].map(([,x,y,c,z])=>[+x,+y,c,+z])
 const tips=[...source.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)"/g)].map(([,x,y])=>[+x,+y])
 let p=0, t=0;
 const nodes=[];
 function walk(x,y,ancestor){
   const n=nodes.length, v=seg[p];
   const leaf=tips[t]?.[0]===x && tips[t]?.[1]===y;
   if(leaf) { nodes.push([x,y,ancestor,1]); t++; return }
   if(!v||v[2]!=='V'||x!==v[0]||Math.abs(y-(v[1]+v[3])/2)>.012)throw Error('Unexpected fork '+[n,p,t,x,y,JSON.stringify(v)]);
   nodes.push([x,y,ancestor,0]);p++;
   for(const side of [1,3]){
     const h=seg[p++];
     if(!h||h[2]!=='H'||h[1]!==v[side]||h[0]!==v[0])throw Error('Disconnected branch');
     walk(h[3],h[1],n)
   }
 }
 walk(seg[0][0],(seg[0][1]+seg[0][3])/2,-1);
 if(t!==tips.length||p!==seg.length||nodes.length!==tips.length*2-1)throw Error('Incomplete tree');
 return nodes;
}
