// Terrain responsibilities shared by both art modes. Decoration never decides collision.
export const GROUND=new Set(['grass','meadow','lush','tallgrass','path','paving','stairs']);
export function waterAt(a,x,y){return a.water?.[y]?.[x]??a.tiles[y]?.[x]==='water';}
// Water-bank outlines sit on LAND. Native dry cliff IDs are never shore tiles.
// Choose each quarter from its two cardinal neighbors and its diagonal. This
// handles concave bays, convex peninsulas, opposing edges and diagonal saddles.
export function shoreQuarters(a,x,y){
 if(waterAt(a,x,y)||a.tiles[y]?.[x]==='bridge')return [];
 return [[-1,-1],[1,-1],[-1,1],[1,1]].flatMap(([dx,dy],q)=>{
  const h=waterAt(a,x+dx,y),v=waterAt(a,x,y+dy),d=waterAt(a,x+dx,y+dy);
  const id=h&&v?[0x1a,0x19,0x18,0x17][q]:h?(dx<0?0x12:0x11):v?(dy<0?0x10:0x0f):d?[0x16,0x15,0x14,0x13][q]:null;
  return id===null?[]:[{q,id}];
 });
}
// Each grass patch is a real connected material field. Four native 8px corners
// preserve silhouette at intersections; empty interior stays quiet.
export function grassQuarters(a,x,y){
 const lush=(dx,dy)=>['lush','flowers'].includes(a.tiles[y+dy]?.[x+dx]);
 return [[-1,-1],[1,-1],[-1,1],[1,1]].map(([dx,dy],q)=>{
  const h=lush(dx,0),v=lush(0,dy),corner=[0xf5,0xf6,0xf7,0xf8][q];
  if(!h&&!v)return {id:corner,q};
  if(!v)return {id:dy<0?0xf9:0xfa,q};
  if(!h)return {id:dx<0?0xfb:0xfc,q};
  // No invented concave artwork: retain green at a concave vertex. This is a
  // bounded simplification of the source overlay kit, not a flipped cliff cap.
  return {id:0xff,q};
 });
}
