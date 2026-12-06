// Original pixel constructions informed by the Higgsfield moss/copper board.
// Shapes remain explicit recipes: no generated image is sampled at runtime.
import {hash} from '../world/seed.mjs';
const fill=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
function shape(c,rows,x,y,col,scale=1){for(let j=0;j<rows.length;j++){const [left,width]=rows[j];fill(c,x+left*scale,y+j*scale,width*scale,scale,col);}}
function leaf(c,x,y,r,p,light=false){
 // A leaf mass is a stepped cluster with a single coherent shaded underside.
 const widths=[r-2,r,r+1,r+2,r+2,r+1,r-1];
 for(let j=0;j<widths.length;j++){const w=Math.max(1,widths[j]);fill(c,x-w,y+j,w*2,1,j>=5?p.shade:p.body);}
 for(let j=0;j<widths.length;j++){const w=Math.max(1,widths[j]);fill(c,x-w,y+j,1,1,p.shade);fill(c,x+w-1,y+j,1,1,p.ink);}
 fill(c,x-r+1,y+6,Math.max(2,r*2-2),1,p.ink);
 if(light){fill(c,x-r+2,y+1,Math.max(2,r-1),1,p.light);fill(c,x-r+1,y+2,2,1,p.light);}
}
export function clusterProp(c,id,x,y,k,p,seed){const f=(a,b,w,h,col)=>fill(c,x+a,y+b,w,h,col);
 if(id==='tree'){
  // Branches remain visible between foliage and ground; no circular blob trunk.
  f(13,17,7,13,p.ink);f(14,20,4,9,p.accent);f(15,19,2,7,p.skin);
  f(10,28,5,3,p.ink);f(18,28,5,3,p.ink);f(11,28,4,1,p.accent);f(19,29,3,1,p.accent);
  const radius=10+Math.min(3,k.body-3),widths=[4,8,10,11,12,13,13,14,14,14,14,13,13,12,10,8];
  for(let j=0;j<widths.length;j++){const r=Math.min(radius,widths[j]);f(16-r,2+j,r*2,1,p.ink);}
  // Upper-left mass is lighter; lower-right is a connected dark band.
  for(const [cx,cy,r] of [[12,4,5],[20,5,5],[7,10,3],[15,9,5],[24,11,3],[11,13,4],[19,14,4]])leaf(c,x+cx,y+cy,r,p,cy<7);
  f(6,18,5,2,p.shade);f(12,19,4,2,p.shade);f(20,19,5,2,p.shade);f(16,21,2,3,p.ink);
  const n=hash(seed);if(n&1){f(8,11,2,1,p.light);f(22,9,2,1,p.light);}return true;
 }
 if(id==='bush'){
  shape(c,[[5,6],[3,10],[2,12],[1,14],[1,14],[1,14],[2,12],[3,10],[5,6]],x,y+5,p.ink);
  leaf(c,x+6,y+4,3,p,true);leaf(c,x+10,y+6,3,p,false);f(3,12,3,1,p.shade);f(8,13,5,1,p.shade);
  if(k.body>4){f(6,10,2,2,p.light);f(7,11,1,1,p.accent);}return true;
 }
 if(id==='house'){
  const roof=k.roof+5;
  f(5,roof,38,27,p.ink);f(7,roof+1,34,24,p.light);f(7,roof+1,34,3,p.shade);
  for(const xx of [8,37])f(xx,roof+4,2,20,p.accent);f(7,roof+21,34,2,p.shade);
  f(20,roof+10,10,17,p.ink);f(22,roof+11,6,14,p.accent);f(22,roof+12,1,12,p.skin);f(26,roof+18,1,2,p.light);
  for(const xx of [10,32]){f(xx,roof+7,7,8,p.ink);f(xx+1,roof+8,5,5,p.water);f(xx+3,roof+8,1,5,p.light);f(xx-1,roof+15,9,1,p.accent);}
  // Curved stepped roof profile with staggered tile seams and a dark eave.
  for(let j=0;j<roof;j++){const left=Math.max(1,Math.floor((roof-j)*.55));f(left,j+2,48-left*2,1,p.ink);if(j>1&&j<roof-1)f(left+2,j+2,44-left*2,1,j%4===1?p.skin:p.accent);if(j>2&&j%4!==1)for(let xx=left+6+(Math.floor(j/4)%2)*3;xx<46-left;xx+=7)f(xx,j+2,1,1,p.shade);}
  f(2,roof+1,44,2,p.ink);f(4,roof+1,40,1,p.skin);f(34,1,5,8,p.ink);f(35,2,3,5,p.shade);f(34,0,5,2,p.light);
  f(20,roof+26,10,1,p.shade);return true;
 }
 if(id==='chest')return false;
 return false;
}
export function clusterHero(c,x,y,k,p,facing,frame,state){
 const phase=Math.floor(frame/k.cadence)%4,bob=state==='walk'&&phase%2?1:0,side=facing==='right'||facing==='left';
 c.save();c.translate(Math.round(x),Math.round(y));if(facing==='left'){c.translate(16,0);c.scale(-1,1);}
 const f=(a,b,w,h,col)=>fill(c,a,b,w,h,col),r=k.head,body=Math.min(5,k.body);
 // Feet alternate without moving the planted baseline; scarf owns follow-through.
 f(4,13,3,2,p.ink);f(9,13,3,2,p.ink);f(4+(phase===1?1:0),14,3,1,p.accent);f(9-(phase===3?1:0),14,3,1,p.accent);
 f(8-body,9,body*2,5,p.ink);f(9-body,10,body*2-2,3,p.shade);f(5,12,6,1,p.accent);
 const widths=[r-1,r,r+1,r+1,r+1,r,r-1];for(let j=0;j<7;j++)f(8-widths[j],1+j+bob,widths[j]*2,1,p.ink);
 f(8-r,2+bob,r*2,4,p.shade);f(9-r,2+bob,r*2-2,1,p.light);f(7-r,4+bob,r*2+1,2,p.body);
 if(facing!=='up'){f(side?9:5,5+bob,side?4:7,4,p.skin);f(side?10:6,5+bob,side?2:5,1,p.light);f(side?11:Math.round(8-k.eyes/2),6+bob,1,2,p.ink);if(!side)f(Math.round(8+k.eyes/2),6+bob,1,2,p.ink);}
 else{f(6,5+bob,5,3,p.shade);f(6,6+bob,1,2,p.body);}
 f(4,9+bob,8,2,p.accent);f(4,9+bob,5,1,p.skin);f(side?2:3,10+(phase%2),3,2,p.accent);
 f(3,10,2,3,p.ink);f(4,10,1,2,p.skin);f(12,10,2,3,p.ink);f(12,10,1,2,p.skin);
 c.restore();
}
