// Launch policy is separate from save restoration: returning home keeps the
// campaign, equipment, rewards, and residents' relationship state intact.
export function applyArrival(w,s,{start='town',survey=false,vault=false}={}){
 if(start==='resume'||survey)return 'resume';
 const entrance=start==='entrance'&&vault;
 Object.assign(s,{area:entrance?w.vault.entry:'world',x:entrance?5:w.start.x,y:entrance?6:w.start.y,facing:'down',swimming:false,conversation:null,carrying:null});
 if(s.dead||s.health<=0){s.dead=false;s.health=s.maxHealth;}
 if(!s.visited.includes(s.area))s.visited.push(s.area);
 // An already-granted item still needs acknowledgment after a launch. Keep
 // its source and progress, but display it at the player's new position.
 if(s.reward)s.reward={...s.reward,area:s.area,x:s.x,y:s.y};
 else s.message=entrance?w.areas[s.area].note:'Welcome to Hearthside. Your progress is kept. Visit Ada at the inn, meet the neighbors, then set out from town.';
 return entrance?'entrance':'town';
}
