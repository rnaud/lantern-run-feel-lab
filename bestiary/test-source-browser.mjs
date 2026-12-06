import assert from 'node:assert/strict';import {writeFileSync,mkdirSync} from 'node:fs';import {browser} from '../world/browser-tools.mjs';
const b=await browser(),root=process.env.SITE_URL||'http://127.0.0.1:8765/',records=[];
mkdirSync(new URL('./screenshots/',import.meta.url),{recursive:true});
try{
 for(const kind of ['moldorm','mini-moldorm','desert-lanmola','cue-ball','rolling-bones','dodongo-snake','wizrobe','ghoma']){
  await b.navigate(root+'bestiary/?enemy='+kind+'&qa='+Date.now());await b.ev('document.querySelector("#start").click()');const images=[],samples=[];
  for(let n=0;n<8;n++){await b.wait(500);const s=await b.ev('wayfarer.snapshot()'),e=s.combat.enemies[0];assert.equal(s.kind,kind);samples.push({tick:s.tick,state:e.state,parts:e.parts?.length||0,x:e.x,y:e.y});images.push(await b.ev('document.querySelector("#game").toDataURL()'));}
  const png=await b.ev(`(async()=>{const images=${JSON.stringify(images)},c=document.createElement('canvas');c.width=640;c.height=288;const g=c.getContext('2d');for(let i=0;i<images.length;i++){const im=new Image();im.src=images[i];await im.decode();g.drawImage(im,i%4*160,Math.floor(i/4)*144);}return c.toDataURL();})()`);
  writeFileSync(new URL('./screenshots/source-'+kind+'.png',import.meta.url),Buffer.from(png.split(',')[1],'base64'));records.push({kind,samples});
 }
 assert.equal(b.errors.length,0,JSON.stringify(b.errors));
 writeFileSync(new URL('./source-browser-results.json',import.meta.url),JSON.stringify({passed:true,records,limitations:['Frame sequences from the actual demo; not a frame-for-frame comparison with the original.','Desktop Chrome; physical iOS and controller difficulty remain unverified.']},null,2)+'\n');console.log('PASS: eight live encounter frame sequences; no browser exceptions');
}finally{b.close();}
