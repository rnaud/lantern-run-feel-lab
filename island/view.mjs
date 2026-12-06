// Rendering and attack visibility use the same clamped, pixel-aligned camera.
export function cameraFor(area,x,y,view={}){
 const width=view.width??160,height=view.height??128;
 return {x:area.id==='world'?Math.round(Math.max(0,Math.min(area.w*16-width,x*16-width/2))):0,
  y:area.id==='world'?Math.round(Math.max(0,Math.min(area.h*16-height,y*16-height/2))):0,width,height};
}
export function insideView(camera,x,y,margin=0){return x*16>=camera.x+margin&&y*16>=camera.y+margin&&x*16+16<=camera.x+camera.width-margin&&y*16+16<=camera.y+camera.height-margin;}
