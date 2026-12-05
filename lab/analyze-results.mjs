import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {STUDIES,REVISION,qualifies} from './catalog.mjs';
const median=xs=>{if(!xs.length)return null;const a=[...xs].sort((a,b)=>a-b),n=a.length;return n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2;};
export function analyze(exports){
 // Repeated exports from one browser must not count as additional participants.
 const unique=new Map();for(const e of exports){if(e.revision!==REVISION||!e.participant)continue;const old=unique.get(e.participant);if(!old||String(e.exportedAt||'')>=String(old.exportedAt||''))unique.set(e.participant,e);}
 return {revision:REVISION,participants:unique.size,interpretation:'Descriptive paired observations only. Positive rating differences favor the skill-informed version; no significance or population claim.',studies:STUDIES.map(s=>{
  const pairs=[],preferences={skillInformed:0,baseline:0,tie:0,unanswered:0};let excluded=0;
  for(const e of unique.values()){
   const d=e.studies?.[s.id];if(!d)continue;
   const valid=v=>e.runs?.some(r=>r.label===v&&qualifies(r,s.id)&&!r.exposureAfterReveal);
   const keys=['control','clarity','fun'];
   const rated=v=>keys.every(k=>Number.isInteger(d.ratings?.[v]?.[k])&&d.ratings[v][k]>=1&&d.ratings[v][k]<=7&&d.ratingExposure?.[v]?.[k]===false);
   if(!valid('A')||!valid('B')||!rated('A')||!rated('B')||typeof d.mapping?.A!=='boolean'||d.mapping.B===d.mapping.A){excluded++;continue;}
   const tuned=d.mapping.A?'A':'B',base=tuned==='A'?'B':'A';pairs.push(Object.fromEntries(keys.map(k=>[k,d.ratings[tuned][k]-d.ratings[base][k]])));
   if(d.preferenceAfterReveal!==false||!d.preference)preferences.unanswered++;else if(d.preference==='tie')preferences.tie++;else preferences[d.preference===tuned?'skillInformed':'baseline']++;
  }
  return {study:s.id,pairedParticipants:pairs.length,excludedOrIncompleteParticipants:excluded,medianPairedDifference:Object.fromEntries(['control','clarity','fun'].map(k=>[k,median(pairs.map(p=>p[k]))])),preferences};
 })};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const files=process.argv.slice(2);if(!files.length){console.error('Usage: node lab/analyze-results.mjs participant-1.json participant-2.json ...');process.exitCode=1;}else console.log(JSON.stringify(analyze(files.map(p=>JSON.parse(readFileSync(p,'utf8')))),null,2));}
