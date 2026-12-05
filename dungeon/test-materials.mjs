import assert from 'node:assert/strict';
import {material,colorsFor} from './materials.mjs';
import {PALETTES} from './palettes.mjs';
import {writeFileSync} from 'node:fs';
let cases=0;
for(const p of Object.values(PALETTES)){for(const family of ['floor','wall','hedge','water','roots']){const colors=colorsFor(family,p);assert.equal(colors.length,4);assert(colors.every(c=>/^#[0-9a-f]{6}$/i.test(c)));assert.equal(new Set(colors).size,4);}for(const family of ['hedge','water','roots'])assert.notDeepEqual(colorsFor(family,p),colorsFor('wall',p),'Material colors must remain independent of masonry');}
for(const theme of ['garden','stone','root','water','bell'])for(let seed=0;seed<32;seed++)for(const family of ['floor','wall','hedge','water','roots'])for(let v=0;v<4;v++){
  const a=material(family,String(seed),v,0,theme);assert.equal(a.length,256);assert([...a].every(n=>n>=0&&n<=3));assert.deepEqual(a,material(family,String(seed),v,0,theme));
  if(family==='floor')assert([...a].filter(n=>n===0).length>=192,'Quiet floor must retain at least 75% base pixels');
  if(family==='wall'){const b=material(family,String(seed),v+1,0,theme);for(let x=0;x<16;x++)for(const y of [0,1,2,3,14,15])assert.equal(a[y*16+x],b[y*16+x],'Wall bands must meet across variants');}
  cases++;
}
const wave=material('water','seed',0,0),next=material('water','seed',0,1);assert.deepEqual(wave,material('water','seed',0,3));assert.notDeepEqual(wave,next);assert([...wave].filter((n,i)=>n!==next[i]).length<80);
assert.notDeepEqual(material('floor','first'),material('floor','second'));assert.throws(()=>material('unknown'));
const result={passed:true,cases,checks:['All 25 material/theme assignments resolve to four valid colors; foliage, wood and water retain separate color roles','Four-index material limit and deterministic generation','Quiet-floor occupancy >=75% across 640 floor cases','Consistent wall boundary bands across variants','Water animation returns exactly after three frames, changing fewer than 80/256 pixels per tested transition','Different floor seeds change cluster placement'],limitations:['Checks are structural, not evidence of player preference','No assertion of full Game Boy Color hardware compliance']};
writeFileSync(new URL('./material-test-results.json',import.meta.url),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
