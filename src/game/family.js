import { playerCourtship, recordCourtingDay } from "game/player_courtship";
import { isAdult } from "game/life_stages";
import { mutuallyOriented } from "game/orientation";
import { householdMembers, refreshPersonIndex } from "game/population_index";
import { canCourt, eligiblePartner, marry, chatTogether, moveHouse } from "game/social";
import { addGoodwill, disposition, relationshipCap, spendPatience, beginInteraction, completeConversation } from "game/people";
import { lifeClockRate } from "game/social_clock";
import { entityId } from "game/residents";
import { Hex } from "game/hex";
import { closeFamily, recordEvent } from "game/events";

export const canMarryPlayer = (s,a,b) => canCourt(s,a,b,true) && playerCourtship(s,a,b).ready;
export function marriageTasteReason(s,a,b) {
  if (!mutuallyOriented(s,a,b)) return "I do not feel that sort of attraction to you. That will not change.";
  if (relationshipCap(s,b,a) < 2) return "I could never feel that way about you. Please do not wait for me.";
  if (relationshipCap(s,a,b) < 2) return "I do not think you could be happy with me. Marriage needs more than that.";
  return null;
}
export function marriageReason(s,a,b) {
  if (!eligiblePartner(s,a,b,true)) return "We must both be unmarried adults, and we cannot be close kin.";
  const taste = marriageTasteReason(s,a,b);
  if (taste) return taste;
  if (!canCourt(s,a,b,true)) return "We both need to feel close, with no ill will between us, before we marry.";
  if (!playerCourtship(s,a,b).ready) return "I want more days to know you, and time between our visits to be sure. Let us keep courting.";
  return null;
}
export function courtPlayer(s,a,b) {
  const reason=!eligiblePartner(s,a,b,true) ? "We can only court if we are unmarried adults and not close kin." : marriageTasteReason(s,a,b);
  if(reason)return {ok:false,message:reason};
  beginInteraction(s,a,b);
  const grew=recordCourtingDay(s,a,b);
  if(grew)chatTogether(s,a,b);
  completeConversation(s,a,b);
  return {ok:true,grew,message:"You spent time courting. Your feelings grow at their own pace."};
}
// A new personal fact can take the place of today's courting exchange. It
// grows the listener's understanding, using the same daily ledger and rate.
export function courtshipDisclosure(s,a,b) {
  if(!s.chat?.pairs?.[a+":"+b]?.courtship || !eligiblePartner(s,a,b,true) || marriageTasteReason(s,a,b) || !recordCourtingDay(s,a,b))return false;
  addGoodwill(s,b,a,lifeClockRate({hate:-.25,like:1,love:4}[disposition(s,a,b)]));
  return true;
}
export function familyConversation(s,a,b,key) {
  if (key == "play") {
    if (isAdult(s.ecs.personable[a].age) || isAdult(s.ecs.personable[b].age)) return {ok:false,message:"Choose another child to play together."};
    if (!spendPatience(s,a,b)) return {ok:false,message:"They have had enough of talking for today."};
    beginInteraction(s,a,b);chatTogether(s,a,b);completeConversation(s,a,b);
    return {ok:true,message:"You played together."};
  }
  if(key=="invite_home") {
    const house=s.ecs.household?.[a]?.houseId;
    if(!canInviteHome(s,a,b) || !householdRoom(s,house,b))return {ok:false,message:"A willing adult friend and room in your own house are needed."};
    if(!spendPatience(s,a,b))return {ok:false,message:"They have had enough of talking for today."};
    beginInteraction(s,a,b);completeConversation(s,a,b);moveHouse(s,b,house);
    recordEvent(s,"household_join",[b,a],[],{houseId:house});
    return {ok:true,message:"Your friend agreed to join your household. Their belongings remain theirs."};
  }
}
export function proposeMarriage(s,a,b) {
  const reason=marriageReason(s,a,b);
  if(reason)return {ok:false,message:reason};
  // Snapshot the original families before the new spouse links join them.
  const families = [[a,closeFamily(s,b)],[b,closeFamily(s,a)]];
  if (!marry(s,a,b,false,true)) return {ok:false,message:"We have no family home with room for us both yet."};
  beginInteraction(s,a,b);completeConversation(s,a,b);
  for (const [newcomer,kin] of families) for (const relative of kin) if (![a,b].includes(relative) && !s.ecs.personable[relative]?.dead) {
    addGoodwill(s,newcomer,relative,6);addGoodwill(s,relative,newcomer,6);
  }
  const event=(s.events||[]).filter(e=>e.type=="marriage"&&e.people.includes(a)&&e.people.includes(b)).at(-1);
  s.wedding = {eventId:event.id,people:[a,b],until:s.days+1/12};
  recordEvent(s,"celebration",[a,b],[],{marriageId:event.id});
  return {ok:true,message:"You married and formed a household. Your families celebrate."};
}

export function canFoundHousehold(s) {
  const a=s.ui.playerId,house=s.ecs.household?.[a]?.houseId;
  return isAdult(s.ecs.personable[a].age) && !s.ecs.personable[a].dead && (s.ecs.building?.[house] || s.ecs.shelter?.[house]?.stage=="house") && s.ecs.controllable[house]?.controllerId==a && !s.ecs.village?.[house]?.villageId;
}
export function foundHousehold(s) {
  if(!canFoundHousehold(s))return false;
  const a=s.ui.playerId,house=s.ecs.household[a].houseId,id=entityId(s.ecs,"village-");
  const centre=Hex().fromPoint(s.ecs.spatial[house]);
  const reason="an existing householder founded a village";
  s.villages[id]={id,name:"Newstead",centre:{x:centre.x,y:centre.y},houses:[house],sharedPlaces:[],founderId:a,
    origin:{day:s.days,people:[a],houseId:house,reason,centreHex:String(centre)}};
  if(s.settlement)s.settlement.layoutDirty=true;
  s.ecs.village[house]={...s.ecs.village[house],id:house,villageId:id};
  for(const person of householdMembers(s,house)){s.ecs.village[person]={...s.ecs.village[person],id:person,villageId:id};refreshPersonIndex(s,person);}
  recordEvent(s,"settlement",[a],[house],{villageId:id,reason});return true;
}
export function canInviteHome(s,a,b) {
  const house=s.ecs.household?.[a]?.houseId;
  return a!=b && !s.ecs.personable[a]?.dead && !s.ecs.personable[b]?.dead && isAdult(s.ecs.personable[a]?.age) && isAdult(s.ecs.personable[b]?.age) &&
    (!s.ecs.kinship[b]?.spouse || s.ecs.personable[s.ecs.kinship[b].spouse]?.dead) && house!=s.ecs.household[b]?.houseId && (s.ecs.building?.[house] || s.ecs.shelter?.[house]?.stage=="house") && s.ecs.controllable[house]?.controllerId==a &&
    ["personal","intimate"].includes(s.ecs.relationships[b]?.known[a]?.ring) && ["personal","intimate"].includes(s.ecs.relationships[a]?.known[b]?.ring);
}

export function householdRoom(s,house,person) {
  const beds=new Set([house,...(s.ecs.building?.[house]?.rooms||[]),...Object.keys(s.ecs.interior||{}).filter(id=>s.ecs.interior[id].buildingId==house)]);
  const capacity=[...beds].reduce((sum,id)=>sum+(s.ecs.sleepable?.[id]?.capacity||0),0);
  const residents=householdMembers(s,house).filter(id=>!s.ecs.personable[id].dead);
  return capacity>=residents.length+(residents.includes(person)?0:1);
}
