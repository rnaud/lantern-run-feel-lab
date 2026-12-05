// Descriptors of variation, not quality/fun scores.
export function describeWorld(w){
 const a=w.areas.world,counts=a.tiles.flat().reduce((m,t)=>(m[t]=(m[t]||0)+1,m),{}),seen=new Set();let islands=0;
 for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++)if(!a.water[y][x]&&!seen.has(x+','+y)){
  const q=[[x,y]];seen.add(x+','+y);for(let i=0;i<q.length;i++){const [xx,yy]=q[i];for(const [dx,dy]of [[0,1],[1,0],[0,-1],[-1,0]]){const nx=xx+dx,ny=yy+dy,k=nx+','+ny;if(a.water[ny]?.[nx]===false&&!seen.has(k)){seen.add(k);q.push([nx,ny]);}}}if(q.length>=16)islands++;
 }
 const pairs=w.landmarks.flatMap((p,i)=>w.landmarks.slice(i+1).map(q=>Math.abs(p.x-q.x)+Math.abs(p.y-q.y))).sort((a,b)=>a-b);
 const roadCells=new Set(w.routes.flatMap(r=>r.points.map(p=>p.join(','))));
 const shrine=w.landmarks.filter(p=>p.kind==='shrine'),distance=p=>Math.abs(p.x-w.home.x)+Math.abs(p.y-w.home.y);
 return {kind:w.spec.kind,villages:w.spec.townCount,landmasses:islands,waterPercent:Math.round(a.water.flat().filter(Boolean).length/(a.w*a.h)*100),trees:a.objects.filter(o=>o.type==='tree').length,roadTiles:roadCells.size,bridges:Object.keys(a.bridgeAxis).length,alternateRoutes:w.routes.filter(r=>r.optional).length,shrineRooms:w.dungeons.reduce((n,d)=>n+d.areas.length,0),sideRooms:w.dungeons.reduce((n,d)=>n+d.areas.filter(a=>a.role==='alcove').length,0),nearShrineDistance:distance(shrine[0]),frontierDistance:distance(shrine[2]),nearShrineWalk:w.spec.shrineWalkDistances[0],frontierWalk:w.spec.shrineWalkDistances[2],landmarkDistances:pairs,grass:{short:(counts.grass||0)+(counts.meadow||0),lush:counts.lush||0,tall:counts.tallgrass||0}};
}
