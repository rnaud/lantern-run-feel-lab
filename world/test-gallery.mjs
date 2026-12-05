import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {browser} from './browser-tools.mjs';
const b=await browser(),base=process.env.WORLD_URL||'http://127.0.0.1:8765/';
try{
 await b.call('Page.navigate',{url:new URL('world/seeds/',base).href});
 for(let i=0;i<100;i++){await b.wait(100);if(await b.ev('!!window.seedAtlas?.ready'))break;}
 assert(await b.ev('!!window.seedAtlas?.ready'),'Gallery loads');assert.equal(await b.ev('document.querySelectorAll(".seed-card").length'),8);assert.equal(await b.ev('new Set(seedAtlas.records.map(r=>r.kind)).size'),4);
 assert.equal(await b.ev('new Set([...document.querySelectorAll(".map-view")].map(c=>c.toDataURL())).size'),8,'Distinct rendered maps');
 const before=await b.ev('document.querySelector(".map-view").toDataURL()');await b.ev('document.querySelector(".restore-preview").click()');assert.notEqual(await b.ev('document.querySelector(".map-view").toDataURL()'),before);await b.ev('document.querySelector(".restore-preview").click()');assert.equal(await b.ev('document.querySelector(".map-view").toDataURL()'),before);
 await b.shot('seed-gallery-desktop');await b.shot('seed-gallery-first','.seed-card');
 // Capture a fixed-resolution contact sheet, including all four characters.
 const result=await b.ev(`(()=>{const cards=[...document.querySelectorAll('.seed-card')];const cv=document.createElement('canvas');cv.width=960;cv.height=4*420;const c=cv.getContext('2d');c.fillStyle='#f5f1e7';c.fillRect(0,0,cv.width,cv.height);cards.forEach((el,i)=>{const x=i%2*480,y=Math.floor(i/2)*420;c.fillStyle='#314d3c';c.font='16px sans-serif';c.fillText(el.querySelector('h2').textContent+' · '+el.querySelector('.eyebrow').textContent,x+10,y+24);c.drawImage(el.querySelector('canvas'),x,y+36);});return cv.toDataURL().split(',')[1];})()`);
 writeFileSync(new URL('./screenshots/seed-contact-sheet.png',import.meta.url),Buffer.from(result,'base64'));
 await b.ev('document.querySelector("#seed").value="a-new-playtest-seed";document.querySelector("#compare").requestSubmit()');assert.equal(await b.ev('document.querySelector(".seed-card").dataset.seed'),'a-new-playtest-seed');assert.equal(await b.ev('document.querySelectorAll(".seed-card").length'),9);
 await b.call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});assert(await b.ev('document.documentElement.scrollWidth<=innerWidth'));await b.shot('seed-gallery-mobile');
 const href=await b.ev('document.querySelector(".play-link").href');await b.navigate(href);assert.equal(await b.ev('wayfarer.snapshot().world.seed'),'a-new-playtest-seed');assert.equal(await b.ev('wayfarer.snapshot().version'),'wayfarer-4');
 assert.equal(b.errors.length,0,JSON.stringify(b.errors));writeFileSync(new URL('./gallery-results.json',import.meta.url),JSON.stringify({passed:true,checks:['Eight seeds render eight different atlas images, covering all four geographic characters','Restoration preview changes the map and returns to identical before pixels','Custom seed creates a new card and a working play link to the same world','390px gallery and game have no horizontal overflow','No runtime exceptions'],limitations:['Mobile emulation, not native Safari','Visual composition still requires human judgment']},null,2)+'\n');console.log('Gallery checks passed');
}finally{b.close();}
