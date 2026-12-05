// Visual geometry is derived from collision, never from coordinate parity.
// Keep region-1 routes/saves intact; complete foreground assemblies own the pixels.
export const ARID=new Set(['desert','coast']);
export function visualPlan(a,phase=0){
 const used=new Set(),decorations=[],tiles=a.tiles.map(r=>r.slice()),key=(x,y)=>x+','+y;
 const ground=(x,y)=>ARID.has(a.biomes[y]?.[x])?'sand':'grass';
 for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++){
  const t=a.tiles[y][x];
  if(['wall','grass','lush','sand'].includes(t))tiles[y][x]=ground(x,y);
  if(t==='tallgrass'&&ARID.has(a.biomes[y][x]))tiles[y][x]='sand';
  // Broad seeded patches, not independent green dots at every tile.
  if(tiles[y][x]==='grass'&&t!=='wall'&&Math.sin(x*.43+phase)+Math.cos(y*.47-phase)+Math.sin((x+y)*.24+phase)>.65)tiles[y][x]='lush';
 }
 for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++){
  if(a.tiles[y][x]!=='wall'||used.has(key(x,y)))continue;
  const arid=ARID.has(a.biomes[y][x]);
  const whole=!arid&&[0,1].every(dy=>[0,1].every(dx=>a.tiles[y+dy]?.[x+dx]==='wall'&&!used.has(key(x+dx,y+dy))&&!ARID.has(a.biomes[y+dy]?.[x+dx])));
  const size=whole?2:1;
  decorations.push({id:'boundary-'+key(x,y),type:whole?'tree':arid?'rock':'bush',x,y,w:size,h:size,boundary:true});
  for(let dy=0;dy<size;dy++)for(let dx=0;dx<size;dx++)used.add(key(x+dx,y+dy));
 }
 return {area:{...a,tiles},decorations};
}
