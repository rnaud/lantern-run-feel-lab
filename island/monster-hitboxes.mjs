// The same independently positioned pieces own rendering and contact regions.
export function monsterHitboxes(e){return (e.parts?.length?e.parts:[e]).filter(p=>!p.hidden).map(p=>({x:p.x*16+(p.weak?4:2),y:(p.y*16)-(p.height||0)+(p.weak?4:2),w:p.weak?8:12,h:p.weak?8:12,part:p}));}
export function monsterContact(e,box){return monsterHitboxes(e).sort((a,b)=>Number(!!b.part.weak)-Number(!!a.part.weak)).find(a=>a.x<box.x+box.w&&a.x+a.w>box.x&&a.y<box.y+box.h&&a.y+a.h>box.y)?.part;}
export function monsterNear(e,p,r){return monsterHitboxes(e).sort((a,b)=>Number(!!b.part.weak)-Number(!!a.part.weak)).find(a=>Math.hypot((a.x+a.w/2)/16-(p.x+.5),(a.y+a.h/2)/16-(p.y+.5))<r)?.part;}
