// Terrain responsibilities shared by both art modes. Decoration never decides collision.
export const GROUND=new Set(['grass','meadow','lush','tallgrass','path','paving','stairs']);
export function waterAt(a,x,y){return a.water?.[y]?.[x]??a.tiles[y]?.[x]==='water';}
// Bank IDs follow the original pond/terrace joins, including diagonal turns.
export function bankObject(a,x,y){
 const land=(dx,dy)=>a.tiles[y+dy]?.[x+dx]!==undefined&&!waterAt(a,x+dx,y+dy);
 const u=land(0,-1),d=land(0,1),l=land(-1,0),r=land(1,0);
 // A one-cell sliver cannot contain two opposing cliff faces. Water stays water.
 if((u&&d)||(l&&r))return null;
 if(u)return l?0x3d:r?0x3c:0x2f;
 if(d)return l?0x32:r?0x31:0x2c;
 if(l)return 0x38;if(r)return 0x37;
 if(land(-1,-1))return 0x4e;if(land(1,-1))return 0x2e;
 if(land(-1,1))return 0x46;if(land(1,1))return 0x47;
 return null;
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
