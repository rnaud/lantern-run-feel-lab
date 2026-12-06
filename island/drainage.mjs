// Connect the watershed after landmark footprints are known. Original broad
// channels remain; this repairs short gaps without tunneling through buildings.
export function connectDrainage(w,reserved){
 const a=w.areas.world,W=a.w,H=a.h,blocked=new Set();for(const o of a.objects)if(o.solid!==false)for(let y=o.y;y<o.y+o.h;y++)for(let x=o.x;x<o.x+o.w;x++)blocked.add(y*W+x);
 for(const o of a.objects.filter(o=>o.type==='chest'))for(let y=o.y-1;y<=o.y+2;y++)for(let x=o.x-1;x<=o.x+1;x++)blocked.add(y*W+x);
 const wet=t=>['water','current','bridge'].includes(t),key=(x,y)=>x+','+y;
 const anchors=['waterfall','rapids','lake','bay'].map(id=>{const r=w.regions.find(q=>q.biome===id),pts=[];for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++)if(wet(a.tiles[y][x])&&!blocked.has(y*W+x))pts.push({x,y,d:Math.abs(x-r.x-r.w*.52)+Math.abs(y-r.y-r.h/2)});return pts.sort((a,b)=>a.d-b.d)[0];});
 const paths=[];
 for(let segment=0;segment<anchors.length-1;segment++){
  const start=anchors[segment],end=anchors[segment+1],goal=end.y*W+end.x,dist=new Float64Array(W*H).fill(Infinity),prev=new Int32Array(W*H).fill(-1),heap=[];
  const push=(id,d)=>{let i=heap.length;heap.push({id,d});while(i){const p=(i-1)>>1;if(heap[p].d<=d)break;heap[i]=heap[p];i=p;}heap[i]={id,d};};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let c=i*2+1;if(c+1<heap.length&&heap[c+1].d<heap[c].d)c++;if(heap[c].d>=last.d)break;heap[i]=heap[c];i=c;}heap[i]=last;}return top;};
  const first=start.y*W+start.x;dist[first]=0;push(first,0);
  while(heap.length){const {id,d}=pop();if(d!==dist[id])continue;if(id===goal)break;const x=id%W,y=Math.floor(id/W);for(const [dx,dy]of [[0,1],[1,0],[-1,0],[0,-1]]){const xx=x+dx,yy=y+dy,n=yy*W+xx;if(xx<1||xx>=W-1||yy<1||yy>=H-1||blocked.has(n)||['cliff','foundation','void','waterfall','pit','quicksand'].includes(a.tiles[yy][xx]))continue;const cost=wet(a.tiles[yy][xx])?1:reserved.has(key(xx,yy))?4:8,nd=d+cost;if(nd<dist[n]){dist[n]=nd;prev[n]=id;push(n,nd);}}}
  if(!Number.isFinite(dist[goal]))throw Error('Watershed cannot connect '+segment);
  const path=[];for(let id=goal;id>=0;id=prev[id]){const x=id%W,y=Math.floor(id/W);path.unshift([x,y]);if(!wet(a.tiles[y][x])){delete a.native[key(x,y)];if(reserved.has(key(x,y))||['path','paving','stairs'].includes(a.tiles[y][x])){a.tiles[y][x]='bridge';a.bridgeAxis[key(x,y)]='horizontal';}else a.tiles[y][x]='water';}if(id===first)break;}paths.push(path);
 }
 w.watershed={anchors,paths};
}
