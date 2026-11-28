import { patience } from "game/chat_patience";
import { careSpeed } from "game/hunger";
import { HOUR, clock, hour_of_day } from "game/time";
import { STAGES } from "game/construction";
import { Hex, HEX_SIZE } from "game/hex";
import { HUMAN_SPEED } from "game/locomotion";

const FREE_TASKS = ["wait_for", "socialise", "home_downtime", "festival_wait"];
const WORK_TASKS = ["chop_tree", "forage", "create_field", "create_stockpile", "perform_subtask_in_slot", "trade_work", "tend_garden"];
const CLEANUP_TASKS = ["set_label", "release_job", "complete_job", "release_farmable", "forget_place", "end_friend_help", "end_world_arrival", "arrive_home"];

// Only an already running route is measurable here. A new route, another
// collection trip or work after arrival has no known finishing time.
function walkingDays(s, id) {
  const e=s.ecs,w=e.planner[id].world;
  let from=e.spatial[id];
  const to=typeof w.target=="object"?w.target:e.spatial[w.target];
  if(!from || !to || e.personable?.[w.target] || !w.route)return null;
  const load=(e.holder?.[id]?.held||[]).reduce((v,item)=>v*(e.haulable?.[item]?.speedModifier||1),1);
  let hours=0;
  for(const step of w.route) {
    const terrain=e.walkable?.[step.id],point=e.spatial[step.id];
    if(!terrain || !point)return null;
    let end=to;
    if(step.exit!=null) {
      const corners=Hex().corners().map(c=>c.add(point)),a=corners[step.exit],b=corners[(step.exit+1)%6];
      end={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
    }
    hours+=Math.hypot(end.x-from.x,end.y-from.y)/(HUMAN_SPEED*HEX_SIZE*(terrain.speed||1)*load*careSpeed(e.personable[id]));
    from=end;
  }
  return hours*HOUR;
}

// Absolute game day, or null when the current obligation cannot be timed.
// Read-only: never starts a task, recovers slots or changes the planner.
export function chatReadyAt(s, actor, id) {
  const e=s.ecs,p=e.planner?.[id],person=e.personable?.[id];
  if(!p || !person || person.dead || !e.spatial?.[id])return null;
  const w=p.world,key=p.task?.[0],slots=patience(s,actor,id);
  if(w.capturedBy && w.capturedBy!=actor)return null;
  let ready=s.days;
  if(key=="sleep") {
    if(!Number.isFinite(person.tiredness))return null;
    // Sleep replenishes four days of fatigue per day; waking needs offset one.
    ready+=Math.max(0,person.tiredness-.1)/3;
    const hour=hour_of_day(ready);
    if(hour>=21 || hour<6)ready=Math.floor(ready)+(hour>=21?1:0)+6*HOUR;
  } else {
    if(w.feeling?.tired || w.feeling?.hungry && !["eat","eat_food"].includes(key))return null;
    if(key && !FREE_TASKS.includes(key)) {
      if(p.plan?.some(task=>!CLEANUP_TASKS.includes(task[0])))return null;
      let remaining=null;
      if(WORK_TASKS.includes(key))remaining=w.workRemaining==null?null:w.workRemaining/careSpeed(person);
      if(key=="eat")remaining=w.mealRemaining;
      if(key=="eat_food")remaining=w.eatingUntil==null?null:w.eatingUntil-s.days;
      if(key=="walk_to")remaining=walkingDays(s,id);
      if(key=="work_shelter") {
        const site=e.construction?.[p.task[1]],stage=STAGES[site?.stage];
        if(stage && site.delivered>=stage.logs)remaining=(stage.hours-site.work)*HOUR/careSpeed(person);
      }
      if(!Number.isFinite(remaining))return null;
      ready+=Math.max(0,remaining);
    }
  }
  return Math.max(ready,s.days+slots.readyIn*HOUR);
}

export function chatReadyLabel(s, id, readyAt) {
  const tomorrow=Math.floor(readyAt)>Math.floor(s.days),hour=hour_of_day(readyAt);
  const days=Math.floor(readyAt)-Math.floor(s.days);
  if(s.ecs.planner[id].task?.[0]=="sleep" && hour>=6 && hour<12 && days<=1)return tomorrow?"tomorrow morning":"this morning";
  const when=days>1?`in ${days} days around `:tomorrow?"tomorrow around ":"around ";
  return when+clock(Math.ceil(readyAt/HOUR-1e-6)*HOUR+1e-7);
}
