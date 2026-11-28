import { recordMilestone } from "game/journal_milestones";
import { isAdult, LIFE_STAGES } from "game/life_stages";
import { familyGoal } from "game/mother_family";
import { chatUnavailable, chatUnfriendly, canReachTask, canChatSoon } from "game/manager";
import { ownsField } from "game/farming";
import { householdAccess } from "game/playable";
import { canPlaceField } from "game/land_use";
import { designationPlants } from "game/designation";
import { patience } from "game/chat_patience";
import { localDirection, worldDirection } from "game/chat_lands";
import { visibleFavours, reasonGone } from "game/favours";
import { Hex } from "game/hex";
import { displayName } from "game/knowledge";
import { chatReadyAt, chatReadyLabel } from "game/chat_availability";

function chatNeighbours(state, actorId) {
  const ecs=state.ecs,player=ecs.spatial[actorId];
  const explored=new Set((ecs.playable?.[actorId]?.known||[]).map(h=>String(Hex(h))));
  return Object.keys(ecs.planner||{}).filter(id=>id!=actorId&&!ecs.personable[id]?.dead&&ecs.spatial[id]&&explored.has(String(Hex().fromPoint(ecs.spatial[id]))))
    .sort((a,b)=>Math.hypot(ecs.spatial[a].x-player.x,ecs.spatial[a].y-player.y)-Math.hypot(ecs.spatial[b].x-player.x,ecs.spatial[b].y-player.y));
}

export function nearbyChatTarget(state, actorId, excludeId=null) {
  const available=chatNeighbours(state,actorId).filter(id=>id!=excludeId&&!chatUnavailable(state,actorId,id)&&canChatSoon(state,actorId,id));
  return available.find(id=>!state.knowledge?.[actorId]?.people?.[id]?.conversation) ||
    available.sort((a,b)=>(state.chat?.pairs?.[actorId+":"+a]?.encounters||0)-(state.chat?.pairs?.[actorId+":"+b]?.encounters||0))[0] || null;
}

export function soonestChatNeighbour(state, actor, candidates) {
  let soonest=null;
  for(const id of candidates) {
    if(!chatUnavailable(state,actor,id) || !canChatSoon(state,actor,id))continue;
    // Hostility is not a timed obligation, even when the person also has work.
    if(chatUnfriendly(state,actor,id))continue;
    const readyAt=chatReadyAt(state,actor,id);
    if(readyAt!=null && (!soonest || readyAt<soonest.readyAt))soonest={personId:id,readyAt};
  }
  return soonest;
}

// A season on the road ends at dawn on the edge of new country.
export const HOP_NARRATIVE = "A season on the road. I reach new country at first light.";
export const OPENING_NARRATIVE = "This is a strange land, but I feel like I was born to be here. Mother sent me here to find her family and honest work.";
// Per actor and per guidance key. Future family guidance can reuse this small
// dismissed/seen store without adding a quest engine or duplicating outcomes.
export function guidanceState(state, key = "opening") {
  state.guidance ||= {};
  state.guidance[state.ui.playerId] ||= {};
  return state.guidance[state.ui.playerId][key] ||= { seen: [], dismissed: false };
}
export function dismissGuidance(state, key = "opening") { guidanceState(state,key).dismissed = true; }
export function openingGuidance(state) {
  if(!state.intro || state.intro.active || state.ui.show?.main_menu) return null;
  const actorId=state.ui.playerId, ecs=state.ecs;
  if (!actorId || ecs.personable?.[actorId]?.dead) return null;
  if(state.chat?.active)return {actorId,key:"chat_open",text:state.chat.active.endReason?"Close the conversation when you have finished reading.":"Choose a reply in the conversation, or End chat."};
  const accepted=visibleFavours(state).find(r=>r.status=="accepted");
  const task=(ecs.manager?.[actorId]?.jobs||[])[0];
  const person=ecs.personable[actorId],jobs=ecs.manager?.[actorId]?.jobs||[];
  const deferred=jobs.find(j=>j.waiting&&j.job.key=="chat");
  if(deferred)return {actorId,key:"deferred",text:deferred.waiting};
  const result=state.ui.talkResult;
  if(result?.recovery=="move_closer" && ecs.spatial[result.personId]) {
    const point=ecs.spatial[result.personId],known=new Set((ecs.playable?.[actorId]?.known||[]).map(h=>String(Hex(h))));
    const tile=Object.keys(ecs.walkable||{}).filter(id=>known.has(String(Hex().fromPoint(ecs.spatial[id])))&&!ecs.mappable[id]?.buildingPlot&&!ecs.mappable[id]?.cropPlot)
      .sort((a,b)=>Math.hypot(ecs.spatial[a].x-point.x,ecs.spatial[a].y-point.y)-Math.hypot(ecs.spatial[b].x-point.x,ecs.spatial[b].y-point.y)).find(id=>canReachTask(state,actorId,id));
    if(tile)return {actorId,key:"move_closer",text:"The way to that neighbour is blocked. Choose Move closer to reach clear ground nearby.",action:"Move closer",job:"move_to_here",targetId:tile};
  }
  if(person.energy<20)return {actorId,key:"energy",text:"Low energy slows work. Eat food you own, or Rest. Chatting costs no energy."};
  if(state.days%1*24>=18 || state.days%1*24<6)return {actorId,key:"evening",text:"You can work or visit after dark. At zero energy you return to your fire. Rest to turn in early."};
  if (state.ui.familyPersonId) return {actorId,key:"family",text:"Close the family tree to return to your conversations."};
  if(task?.job.key=="chat") {
    if(task.waiting) return {actorId,key:"blocked_chat",text:"Cancel the Chat task marked ‘"+task.waiting+"’."};
    const feeling=ecs.planner?.[task.targetId]?.world.feeling;
    if(feeling?.hungry) return {actorId,key:"waiting_meal",text:"Keep the game running while your neighbour finishes a meal."};
    if(feeling?.tired) return {actorId,key:"waiting_rest",text:"Keep the game running while your neighbour finishes resting."};
    return {actorId,key:"approach",text:"Let your character walk over to start the conversation."};
  }
  if(task?.job.key=="move_to_here" && !task.waiting)return {actorId,key:"moving",text:"Let your character finish walking to the selected ground."};
  const arrived=ecs.playable?.[actorId]?.arrivedAt;
  const firstDay=arrived!=null && state.days<Math.floor(arrived)+1+6/24;
  const contacts=Object.values(state.knowledge?.[actorId]?.people||{}).filter(p=>p.conversation).length;
  const hasSeed=Object.keys(ecs.good||{}).some(id=>ecs.good[id].type=="grain"&&ecs.good[id].amount>=1&&householdAccess(ecs,actorId,id)) ||
    Object.keys(ecs.container||{}).some(id=>ecs.container[id].amounts.grain>=1&&householdAccess(ecs,actorId,id));
  if(hasSeed && isAdult(person.age ?? LIFE_STAGES.youngAdult.from)) {
    const fields=Object.keys(ecs.farmable||{}).filter(id=>ownsField(state,actorId,id));
    const field=fields.find(id=>ecs.farmable[id].slots.some(slot=>slot.state=="ploughed")) || fields.find(id=>ecs.farmable[id].slots.some(slot=>["empty","harvested","rotten"].includes(slot.state)));
    if(field) {
      const sow=ecs.farmable[field].slots.some(slot=>slot.state=="ploughed"),job=sow?"sow_field":"plough_field",label=sow?"Sow":"Plough";
      return jobs.some(j=>j.job.key==job&&j.targetId==field)?{actorId,key:"seed_work",text:"Keep the game running to "+label.toLowerCase()+" your field."}:
        {actorId,key:sow?"seed_sow":"seed_plough",text:"Select your field and choose "+label+(sow?" to plant your seed grain.":" to prepare a patch for your seed grain."),action:"Show field",selectId:field};
    }
    if(!fields.length) {
      if(jobs.some(j=>j.job.key=="create_field"))return {actorId,key:"seed_work",text:"Keep the game running to clear your new field."};
      const at=ecs.spatial[actorId],known=new Set((ecs.playable?.[actorId]?.known||[]).map(h=>String(Hex(h))));
      const tile=Object.keys(ecs.mappable||{}).filter(id=>known.has(String(Hex().fromPoint(ecs.spatial[id])))&&canPlaceField(state,id)&&designationPlants(state,actorId,id)!==null)
        .sort((a,b)=>Math.hypot(ecs.spatial[a].x-at.x,ecs.spatial[a].y-at.y)-Math.hypot(ecs.spatial[b].x-at.x,ecs.spatial[b].y-at.y))[0];
      return tile?{actorId,key:"seed_field",text:"You have seed grain. Select grassland and choose Create Field.",action:"Show field tile",selectId:tile}:
        {actorId,key:"seed_explore",text:"You have seed grain. Choose Move here at the edge of visible land to find unused grass for Create Field."};
    }
  }
  const delivery=task?.job.key=="favour" && state.favours?.requests[task.favourId];
  if(delivery?.status=="accepted" && !task.waiting) return {actorId,key:"working",text:"Keep the game running to finish your favour delivery."};
  if(delivery?.status=="accepted" && task.waiting && delivery.kind!="harvest") return {actorId,key:"supply",text:delivery.kind=="wood" ? "Select an unclaimed tree and choose Cut down to supply your promised log." : "Select a forage plant and choose Forage to supply your promised food."};
  const lead=Object.values(state.knowledge?.[actorId]?.heardNeeds||{}).find(l=>{
    const r=state.favours?.requests[l.requestId];
    return r?.status=="offered"&&!reasonGone(state,r)&&!state.knowledge?.[actorId]?.offers?.[r.id]&&!ecs.personable[r.giverId]?.dead&&patience(state,actorId,r.giverId).free>=patience(state,actorId,r.giverId).minimum;
  });
  if(lead && (!firstDay || contacts>=2)) {
    const r=state.favours.requests[lead.requestId],giver=r.giverId,n=displayName(state,giver),point=ecs.spatial[giver];
    const explored=point&&(ecs.playable?.[actorId]?.known||[]).some(h=>String(Hex(h))==String(Hex().fromPoint(point)));
    if(!ecs.planner?.[giver]||!explored) {
      const villageId=ecs.village?.[giver]?.villageId,village=state.villages?.[villageId]||state.travel?.villages?.[villageId];
      const far=Object.entries(state.travel?.maps||{}).find(([,m])=>m.residents?.[giver])?.[0];
      const direction=ecs.planner?.[giver]?localDirection(ecs.spatial[actorId],point):worldDirection(state,far);
      return {actorId,key:"find_help",text:"Find "+n+(village?.name?" in "+village.name:"")+(direction?", to the "+direction:"")+"."};
    }
    return {actorId,key:"help_lead",targetId:giver,text:"Chat with "+n+" and ask how you can help.",action:"Chat with "+n};
  }
  const family=familyGoal(state),familyLead=family?.leads[0];
  if(familyLead && !task)return {actorId,key:"family_lead",text:"Visit your "+familyLead.term+" "+familyLead.name+" at "+familyLead.placeName+".",action:"Show "+familyLead.name+"’s "+(familyLead.kind=="home"?"door":familyLead.placeName),selectId:familyLead.placeId,point:familyLead.point};
  const target=nearbyChatTarget(state,actorId);
  if(target && !chatUnavailable(state,actorId,target)) {
    const n=displayName(state,target);
    const walking=task?.job.key=="chat";
    const anyContact=Object.values(state.knowledge?.[actorId]?.people||{}).some(p=>p.conversation);
    let text="Chat with "+n+" and ask how you can help.";
    if(n=="an unknown person") text=anyContact?"Chat with the nearby neighbour to meet someone new.":"Chat with the nearby neighbour to make your first acquaintance.";
    if(walking) text="Let your character walk over to start the conversation.";
    if(accepted?.kind=="harvest") text="Chat with the nearby neighbour while your harvest waits.";
    const relative=!familyLead && family?.search[0];
    if(relative)text="Ask the neighbours whether they know your "+relative.term+" "+relative.name+".";
    return {actorId,key:"chat",targetId:target,relativeId:relative?.id,text,action:walking?null:"Chat with "+(n=="an unknown person"?"nearby neighbour":n)};
  }
  const candidates=chatNeighbours(state,actorId);
  const soonest=soonestChatNeighbour(state,actorId,candidates);
  if(soonest) {
    const n=displayName(state,soonest.personId),name=n=="an unknown person"?"A nearby neighbour":n;
    return {actorId,key:"neighbours_busy",personId:soonest.personId,text:name+" will be free "+chatReadyLabel(state,soonest.personId,soonest.readyAt)+"."};
  }
  const busy=candidates.length&&chatUnavailable(state,actorId,candidates[0]);
  if(busy)return {actorId,key:"neighbours_busy",text:busy};
  return {actorId,key:"explore",text:"Select the edge of visible ground and choose Move here to find another neighbour."};
}

export const PEOPLE_GOALS = {
  trust: "You earned someone's trust in your arrival village.",
  story: "You learned a family's story.",
  help: "A friend contributed to your work without being asked.",
  wedding: "You witnessed another couple's live wedding."
};
export function arrivalVillage(s,actor=s.ui.playerId) {
  const p=s.ecs.spatial?.[actor];
  const villages=Object.values(s.villages||{}).filter(v=>v.centre);
  villages.sort((a,b)=>Math.hypot(Hex(a.centre).toPoint().x-(p?.x||0),Hex(a.centre).toPoint().y-(p?.y||0))-Math.hypot(Hex(b.centre).toPoint().x-(p?.x||0),Hex(b.centre).toPoint().y-(p?.y||0)));
  return villages[0]?.id || s.ecs.village?.[actor]?.villageId;
}
export function goalEvidence(s,actor) {
  s.knowledge ||= {};
  const k=s.knowledge[actor] ||= {people:{},feelings:{}};
  return k.peopleGoals ||= {villageId:arrivalVillage(s,actor),earned:{}};
}
export function recogniseTrust(s,actor=s.ui.playerId) {
  // Read-only until trust is actually earned, so a plain tick adds no record.
  const g=s.knowledge?.[actor]?.peopleGoals || {villageId:arrivalVillage(s,actor),earned:{}};
  if(!g.earned.trust)for(const [id,p] of Object.entries(s.knowledge?.[actor]?.people||{}))if(p.conversation && s.ecs.village?.[id]?.villageId==g.villageId && ["social","personal","intimate"].includes(s.ecs.relationships[id]?.known[actor]?.ring)) {
    earnTrust(s,actor,id);break;
  }
  return s.knowledge?.[actor]?.peopleGoals || g;
}
export function peopleGoals(s) {
  const actor=s.ui.playerId,g=recogniseTrust(s,actor);
  const completed=Object.keys(PEOPLE_GOALS).filter(key=>g.earned[key]);
  const next=Object.keys(PEOPLE_GOALS).find(key=>!g.earned[key]);
  return {family:familyGoal(s),completed,labels:completed.map(key=>PEOPLE_GOALS[key]),hint:{trust:"Chat with someone in your arrival village and earn their trust.",story:"Ask a trusted local about a relative to learn their story.",help:"Friends can help once your building has materials or your field needs work.",wedding:"Keep an eye out for a live wedding between other people."}[next] || "Your life here is yours to shape."};
}
function earnTrust(s,actor,personId) {
  const g=goalEvidence(s,actor);
  if(g.earned.trust)return;
  g.earned.trust={personId,day:s.days};
  recordMilestone(s,actor,"trust",{kind:"trust",personId});
}
export function recogniseConversation(s,actor,speaker,events) {
  const g=goalEvidence(s,actor),k=s.knowledge[actor];
  if(s.ecs.village?.[speaker]?.villageId==g.villageId && ["social","personal","intimate"].includes(s.ecs.relationships[speaker]?.known[actor]?.ring))earnTrust(s,actor,speaker);
  for(const e of events)if(["birth","marriage","death","inheritance","move","quarrel","reconciliation"].includes(e.type) && e.people.length && e.people.every(id=>id==actor || k.people?.[id])) {
    g.earned.story ||= {speakerId:speaker,eventId:e.id,day:s.days};
  }
}
