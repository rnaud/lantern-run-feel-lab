// Routes treat a bridge as one bank-to-bank edge, never as water you can turn on.
const dirs=[[0,-1],[1,0],[0,1],[-1,0]],key=(x,y)=>`${x},${y}`;
class Heap{
 data=[];
 push(v){const a=this.data;a.push(v);let i=a.length-1;while(i){const p=(i-1)>>1;if(a[p].cost<=v.cost)break;a[i]=a[p];i=p;}a[i]=v;}
 pop(){const a=this.data,top=a[0],last=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let c=i*2+1;if(c+1<a.length&&a[c+1].cost<a[c].cost)c++;if(a[c].cost>=last.cost)break;a[i]=a[c];i=c;}a[i]=last;}return top;}
}
export function buildRoutes(a,landmarks,anchor,blocked,r){
 a.bridgeAxis={};const routes=[];
 function route(start,end,alternate=false){
  const queue=new Heap(),dist=new Map([[key(start.x,start.y),0]]),prev=new Map();queue.push({...start,cost:0});
  const legal=(x,y)=>x>=2&&y>=2&&x<a.w-2&&y<a.h-2&&!blocked.has(key(x,y))&&!['cliff','stairs'].includes(a.tiles[y][x]);
  while(queue.data.length){const p=queue.pop(),k=key(p.x,p.y);if(p.cost!==dist.get(k))continue;
   if(p.x===end.x&&p.y===end.y){const chunks=[];let at=k;while(prev.has(at)){const edge=prev.get(at);chunks.push(edge.points);at=edge.from;}return [[start.x,start.y],...chunks.reverse().flat()];}
   for(const [dx,dy]of dirs){let x=p.x+dx,y=p.y+dy;if(!legal(x,y))continue;const points=[[x,y]],axis=dx?'horizontal':'vertical';let wet=0;
    if(a.water[y][x]){
     while(legal(x,y)&&a.water[y][x]&&wet<8){
      if(a.tiles[y][x]==='bridge'&&a.bridgeAxis[key(x,y)]!==axis)break;
      if(a.tiles[y][x]!=='bridge'&&dirs.some(([xx,yy])=>a.tiles[y+yy]?.[x+xx]==='bridge'))break;
      wet++;x+=dx;y+=dy;points.push([x,y]);
     }
     if(!wet||wet>7||!legal(x,y)||a.water[y][x])continue;
    }
    const nk=key(x,y),existing=points.filter(([xx,yy])=>['path','bridge'].includes(a.tiles[yy][xx])).length;
    const cost=p.cost+points.length+wet*5+existing*(alternate?3:-.35)+((x*7+y*11)%13)*.005;
    if(cost<(dist.get(nk)??Infinity)){dist.set(nk,cost);prev.set(nk,{from:k,points});queue.push({x,y,cost});}
   }
  }return null;
 }
 const used=[landmarks[0]],remaining=landmarks.slice(1),edges=[];
 while(remaining.length){let best;for(const from of used)for(const to of remaining){const cost=Math.abs(from.x-to.x)+Math.abs(from.y-to.y);if(!best||cost<best.cost)best={from,to,cost};}edges.push(best);used.push(best.to);remaining.splice(remaining.indexOf(best.to),1);}
 function paint(edge,points,optional=false){for(let i=0;i<points.length;i++){const [x,y]=points[i];a.tiles[y][x]=a.water[y][x]?'bridge':'path';if(a.water[y][x])a.bridgeAxis[key(x,y)]=points[i-1][0]===x?'vertical':'horizontal';}routes.push({from:edge.from.id,to:edge.to.id,optional,points});}
 for(const edge of edges){const p=route(anchor(edge.from),anchor(edge.to));if(!p)throw Error('No bank-to-bank route: '+edge.from.id+' → '+edge.to.id);paint(edge,p);}
 const extras=landmarks.flatMap((from,i)=>landmarks.slice(i+1).map(to=>({from,to,noise:r()}))).filter(e=>!edges.some(k=>(k.from===e.from&&k.to===e.to)||(k.to===e.from&&k.from===e.to))).sort((a,b)=>a.noise-b.noise);
 let loops=0;for(const edge of extras){if(loops>=1+Math.floor(r()*2))break;const p=route(anchor(edge.from),anchor(edge.to),true);if(!p)continue;
  const fresh=p.filter(([x,y])=>a.tiles[y][x]!=='path'&&a.tiles[y][x]!=='bridge').length;
  const direct=Math.abs(edge.from.x-edge.to.x)+Math.abs(edge.from.y-edge.to.y);
  if(fresh<12||p.length>direct*1.85+10)continue;
  paint(edge,p,true);loops++;
 }
 return routes;
}
