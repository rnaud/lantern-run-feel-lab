import {walkable,DIRS} from './physics.mjs?v=monsters-1';
export function pathTo(w,s,gx,gy){const start=[Math.round(s.x),Math.round(s.y)],q=[start],key=(x,y)=>x+','+y,prev=new Map([[key(...start),null]]),a=w.areas[s.area];
 for(const [x,y]of q){if(x===gx&&y===gy){const out=[];let k=key(x,y);while(prev.get(k)){const e=prev.get(k);out.unshift(e);k=e.from;}return out;}for(const [dir,[dx,dy]]of Object.entries(DIRS)){let xx=x+dx,yy=y+dy,jump=false;if(a.tiles[yy]?.[xx]==='pit'&&s.abilities.includes('feather')){xx+=dx;yy+=dy;jump=true;}const k=key(xx,yy);if(!prev.has(k)&&walkable(w,s,xx,yy)){prev.set(k,{x:xx,y:yy,dir,jump,from:key(x,y)});q.push([xx,yy]);}}}return null;
}
export function approach(w,s,o){const candidates=[];for(const [f,[dx,dy]]of Object.entries(DIRS)){if(o.type==='chest'&&f!=='up')continue;const x=o.x-dx,y=o.y-dy,p=pathTo(w,s,x,y);if(p)candidates.push({x,y,f,path:p});}return candidates.sort((a,b)=>a.path.length-b.path.length)[0];}
