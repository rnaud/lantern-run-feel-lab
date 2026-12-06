import {SOURCE_ACTOR_IDS} from '../island/source-actors.mjs';
// Reproducible inventory, NOT an automated assertion of behavioral equivalence.
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';import {createHash} from 'node:crypto';
import {MONSTERS} from '../island/monsters.mjs';
import {COMMON_PROFILES} from '../island/common-enemies.mjs';
import {SOURCE_MOTION_IDS} from '../island/source-motion.mjs';
import {SOURCE_BOSS_IDS} from '../island/source-bosses.mjs';
import {SOURCE_ENEMY_IDS} from '../island/source-enemies.mjs';
if(!process.env.LADX_SOURCE)throw Error('Set LADX_SOURCE to the pinned local disassembly checkout.');
const entries=MONSTERS.map(m=>{
 const text=readFileSync(resolve(process.env.LADX_SOURCE,m.source),'utf8');
 const implementation=SOURCE_MOTION_IDS.has(m.id)?'source-motion.mjs':SOURCE_BOSS_IDS.has(m.id)?'source-bosses.mjs':SOURCE_ENEMY_IDS.has(m.id)?'source-enemies.mjs':SOURCE_ACTOR_IDS.has(m.id)?'source-actors.mjs':COMMON_PROFILES[m.key]?'common-enemies.mjs':'monster-ai.mjs';
 return {id:m.id,key:m.key,name:m.name,source:m.source,sourceFileSha256:createHash('sha256').update(text).digest('hex'),implementation,status:implementation==='monster-ai.mjs'?'legacy adaptation — native behavior still pending':'source-informed translation — equivalence not established',frames:m.frames.length,needsNativeTraceComparison:true};
});
const report={commit:'2a5c2c0d6df93a54df81ae9e1fe28b5c2fd60d03',entries:entries.length,newHandlers:entries.filter(m=>m.implementation.startsWith('source-')).length,existingCommonHandlers:entries.filter(m=>m.implementation==='common-enemies.mjs').length,legacyAdaptations:entries.filter(m=>m.implementation==='monster-ai.mjs').length,bitExactVerified:0,limitations:['A file hash / roster entry is evidence of source identity, not a completed port.','Host rooms, collision shapes, seeded random numbers, player equipment and timing differ from the original engine.','Angler Fish uses the previous verified artwork capture because the fresh underwater room load did not stabilize.'],monsters:entries};
writeFileSync(new URL('../island/enemy-port-audit.json',import.meta.url),JSON.stringify(report,null,2)+'\n');console.log({entries:report.entries,newHandlers:report.newHandlers,common:report.existingCommonHandlers,pending:report.legacyAdaptations});
