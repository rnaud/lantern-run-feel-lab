import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {generate} from './generate.mjs';
import {visualPlan,ARID} from './visual-rules.mjs';
let trees=0,shrubs=0,rocks=0;
for(let n=0;n<200;n++){
 const w=generate('visual-'+n),a=w.areas.world,v=visualPlan(a,w.spec.phase),covered=new Set();
 for(const o of v.decorations){
  assert.equal(o.w,o.type==='tree'?2:1);assert.equal(o.h,o.w);
  for(let dy=0;dy<o.h;dy++)for(let dx=0;dx<o.w;dx++){const x=o.x+dx,y=o.y+dy,k=x+','+y;assert.equal(a.tiles[y][x],'wall');assert(!covered.has(k),'No overlapping foreground assemblies');covered.add(k);if(o.type==='tree')assert(!ARID.has(a.biomes[y][x]));}
  if(o.type==='tree')trees++;else if(o.type==='bush')shrubs++;else rocks++;
 }
 assert.equal(covered.size,a.tiles.flat().filter(t=>t==='wall').length,'Every solid boundary has one complete visible obstacle');
 for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++)if(ARID.has(a.biomes[y][x]))assert(!['lush','tallgrass'].includes(v.area.tiles[y][x]),'Arid biomes cannot select vegetation graphics from desert banks');
}
const sprites=JSON.parse(readFileSync(new URL('../world/reference/actions.json',import.meta.url)));
assert.equal(sprites.version,'ladx-actions-2');assert.equal(sprites.enemy_verification.moblin.sheet,0x7c);assert.equal(sprites.enemy_verification.octorok.sheet,0xe3);assert(Object.values(sprites.enemy_verification).every(v=>v.vram_matches_rom));
const result={passed:true,seeds:200,trees,shrubs,rocks,checks:['Whole nonoverlapping tree footprints; every wall covered once','No arid tall grass or lush kit selection','Enemy extraction records explicit graphics slots and ROM-byte equality'],limits:['Extraction proof is recorded by the ROM exporter; this test does not rerun the emulator','Rendered layering and appearance are checked separately']};writeFileSync(new URL('./quality/rule-results.json',import.meta.url),JSON.stringify(result,null,2)+'\n');console.log(result);
