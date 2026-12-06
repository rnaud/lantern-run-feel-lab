// Source structure: ApplyMapFadeOutTransition -> LinkMotionMapFadeOutHandler
// -> SetSpawnLocation -> LinkMotionMapFadeInHandler. Timing is our 60 Hz adaptation.
export const FADE_OUT=16,BLACK_HOLD=4,FADE_IN=16;
export function beginTransition(s,p,to){if(p.transition)return false;p.transition={tick:0,from:{area:s.area,x:s.x,y:s.y,facing:s.facing},to};p.jump=null;p.height=0;p.moving=false;p.attackBuffer=0;p.jumpBuffer=0;p.events.push('fade');return true;}
export function transitionAlpha(p){const t=p.transition?.tick;if(t===undefined)return 0;return t<FADE_OUT?t/FADE_OUT:t<FADE_OUT+BLACK_HOLD?1:Math.max(0,1-(t-FADE_OUT-BLACK_HOLD)/FADE_IN);}
export function tickTransition(s,p){const q=p.transition;if(!q)return false;q.tick++;if(q.tick===FADE_OUT){Object.assign(s,q.to);s.swimming=false;if(!s.visited.includes(s.area))s.visited.push(s.area);p.safe={area:s.area,x:s.x,y:s.y};p.events.push('enter');}if(q.tick>=FADE_OUT+BLACK_HOLD+FADE_IN){p.transition=null;p.doorCooldown=20;p.events.push('arrived');}return true;}
