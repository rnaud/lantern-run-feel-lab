/** Original indexed-pixel material grammars. No ROM data or source-game masks.
 * Each output is a 16×16 array of four palette indices, composed as four 8×8 tiles.
 */
function rng(seed){let h=2166136261;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return(h>>>0)/4294967296;};}
export const MATERIAL_VERSION='clustered-materials-1';
export function material(family,seed='rain',variant=0,frame=0,theme='stone'){
  const data=new Uint8Array(256),rand=rng(seed+':'+family+':'+variant);
  const dot=(x,y,c)=>{if(x>=0&&x<16&&y>=0&&y<16)data[y*16+x]=c;};
  const box=(x,y,w,h,c)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)dot(i,j,c);};
  if(family==='floor'){
    // Quiet field first; two bounded clusters supply material, not independent pixel noise.
    for(let n=0;n<2;n++){
      const x=2+Math.floor(rand()*9),y=2+Math.floor(rand()*10);
      if(theme==='garden'||theme==='root'){
        dot(x,y,1);dot(x+1,y+1,1);dot(x+2,y+2,1);dot(x+3,y,1);dot(x+3,y+1,1);dot(x+4,y-1,2);
      }else{
        box(x,y,3,1,1);dot(x+3,y+1,1);dot(x-1,y-1,2);
      }
    }
    if(variant===0&&theme!=='garden'&&theme!=='root'){box(1,15,14,1,1);box(15,1,1,14,1);dot(14,14,2);}
  }else if(family==='wall'){
    // Shared edge bands make variants tile together; inset joints vary without changing the edge.
    box(0,0,16,2,1);box(0,2,16,2,3);box(0,4,16,2,2);box(1,6,14,6,1);box(1,12,14,2,2);box(1,14,14,1,1);
    const joint=variant%2?5:10;box(joint,6,1,5,0);box(joint+1,6,1,4,2);
    box(1,7,3,1,2);box(11,10,3,1,0);dot(2,8,2);dot(13,9,0);
    if(variant===2){box(3,4,3,1,1);box(4,5,3,2,1);dot(5,7,2);}
  }else if(family==='hedge'){
    // Overlapping leaf masses with a stepped silhouette and a quiet lower shadow.
    const centers=[[5,5],[10,5],[4,9],[10,10]];
    for(const [cx,cy]of centers){
      for(let y=cy-4;y<=cy+4;y++)for(let x=cx-4;x<=cx+4;x++){
        const d=(x-cx)**2+(y-cy)**2;if(d<=20)dot(x,y,3);if(d<=12)dot(x,y,2);
      }
      box(cx-2,cy-3,3,1,1);box(cx-3,cy-2,2,1,1);dot(cx-2,cy-1,1);
    }
    box(6,14,4,1,3);
  }else if(family==='water'){
    // The same two ripple clusters move through a three-frame cycle; no frame-to-frame noise.
    const phase=((frame%3)+3)%3;
    for(const [baseX,y]of [[1,3],[8,10]]){
      const x=(baseX+phase*2)%16;
      for(const [dx,dy]of [[0,1],[1,1],[2,0],[3,0],[4,1],[5,1]])dot((x+dx)%16,y+dy,2);
      for(const [dx,dy]of [[1,3],[2,3],[3,2]])dot((x+dx)%16,y+dy,1);
      if(phase===1)dot((x+3)%16,y,3);
    }
  }else if(family==='roots'){
    for(let n=0;n<3;n++)for(let y=0;y<16;y++){
      const x=2+n*5+(Math.floor((y+n*2)/4)%2);
      box(x,y,3,1,1);dot(x+1,y,2);if(y%5<2)dot(x,y,3);
      if(y%6===3){dot(x-1,y,2);dot(x-2,y-1,2);}
    }
  }else throw Error('Unknown material family: '+family);
  return data;
}
export function colorsFor(family,p){
  return {floor:[p.floor,p.fleck,p.floorLight,p.floorDark],wall:[p.ink,p.dark,p.mid,p.light],hedge:[p.floor,p.foliage.light,p.foliage.mid,p.foliage.ink],water:[p.water,p.waterDark,p.shine,p.waterLight],roots:[p.floor,p.wood.ink,p.wood.mid,p.wood.light]}[family];
}
