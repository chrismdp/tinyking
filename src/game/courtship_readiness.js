import { COURTING_DAYS_NEEDED, COURTING_ELAPSED_NEEDED, courtingToday } from "game/player_courtship";
import { canCourt, eligiblePartner, marriageHousing } from "game/social";
import { marriageTasteReason } from "game/family";
import { goodwillTowards } from "game/people";
import { personComponent } from "game/residents";
import { displayName } from "game/knowledge";
import { DAYS_IN_SEASON } from "game/time";

export function courtshipClosure(s,a,b) {
  for(const id of [b,a]) {
    const other=id==a?b:a,spouse=personComponent(s,"kinship",id)?.spouse;
    if(spouse && spouse!=other && !personComponent(s,"personable",spouse)?.dead)return {kind:"spouse",personId:id,partnerId:spouse};
    const commitment=personComponent(s,"relationships",id)?.commitment;
    if(commitment && commitment.partnerId!=other)return {kind:"commitment",personId:id,partnerId:commitment.partnerId};
    if(personComponent(s,"personable",id)?.dead)return {kind:"death",personId:id};
  }
  return null;
}

// Read the existing gates. Rendering a journal entry must never start a visit,
// introduce a partner, construct a house or change any relationship.
export function courtshipReadiness(s,a,b) {
  const record=s.chat?.pairs?.[a+":"+b]?.courtship;
  if(!record)return null;
  const closure=courtshipClosure(s,a,b),married=personComponent(s,"kinship",a)?.spouse==b;
  const ring=id=>personComponent(s,"relationships",id)?.known[id==a?b:a]?.ring||"public";
  const playerRing=ring(a),prospectRing=ring(b),daysDone=record.visits,elapsed=Math.max(0,s.days-record.started);
  const daysEnough=daysDone>=COURTING_DAYS_NEEDED,elapsedEnough=elapsed>=COURTING_ELAPSED_NEEDED;
  const blockers=[];
  if(closure)blockers.push(closure.kind);
  else if(!married) {
    if(!eligiblePartner(s,a,b,true))blockers.push("eligibility");
    if(marriageTasteReason(s,a,b))blockers.push("consent");
    if(goodwillTowards(s,a,b)<0 || goodwillTowards(s,b,a)<0)blockers.push("ill_will");
    const promise=personComponent(s,"relationships",a)?.commitment,betrothed=promise?.partnerId==b && personComponent(s,"relationships",b)?.commitment?.partnerId==a;
    if(!betrothed) {
      if(!["personal","intimate"].includes(prospectRing))blockers.push("prospect_bond");
      if(!["personal","intimate"].includes(playerRing))blockers.push("player_bond");
    }
    if(!canCourt(s,a,b,true) && !blockers.length)blockers.push("consent");
    if(!daysEnough)blockers.push("days");
    if(!elapsedEnough)blockers.push("elapsed");
    if(betrothed && (s.days-promise.since)/DAYS_IN_SEASON<promise.waitSeasons)blockers.push("betrothal_time");
    if(s.ecs.kinship?.[a] && s.ecs.kinship?.[b] && !marriageHousing(s,a,b))blockers.push("housing");
  }
  return {personId:b,status:closure?"closed":married?"married":"open",closure,daysDone,daysNeeded:COURTING_DAYS_NEEDED,elapsed,elapsedNeeded:COURTING_ELAPSED_NEEDED,daysEnough,elapsedEnough,playerRing,prospectRing,today:courtingToday(s,a,b),blockers,ready:!married&&!blockers.length};
}

export function playerCourtships(s,actor=s.ui.playerId) {
  return Object.values(s.chat?.pairs||{}).filter(pair=>pair.actorId==actor && pair.courtship).map(pair=>courtshipReadiness(s,actor,pair.npcId));
}

// Use spoken refusals and learned tastes only, including pairs in older saves.
export function familyQuestionWelcome(s,a,b) {
  const pair=s.chat?.pairs?.[a+":"+b];
  return !(s.knowledge?.[a]?.people?.[b]?.topicTastes?.family<0) &&
    !Object.keys(pair?.last||{}).some(key=>key.startsWith("family_answer:refuse_"));
}
export function courtshipBondAction(s,a,b,today=false) {
  const male=personComponent(s,"nameable",b)?.male,possessive=male===true?"his":male===false?"her":"their";
  return familyQuestionWelcome(s,a,b)?`${today?"Tomorrow, ask":"Ask"} about ${possessive} people`:
    today?"Give them more time; offer a gift or help with a favour":"Offer a gift, help with a favour, or spend time courting";
}
export function courtshipGuidance(s,entry) {
  const {personId:b,closure,blockers,today}=entry,a=s.ui.playerId;
  if(entry.status=="married")return {missing:"You married and made a home together.",action:null};
  if(closure) {
    const who=closure.personId==a?"You":displayName(s,b),partner=closure.partnerId&&displayName(s,closure.partnerId);
    return {missing:closure.kind=="death"?`${who=="You"?"Your life":who+"'s life"} ended. This courtship is over.`:
      `${who} ${closure.kind=="spouse"?(who=="You"?"are":"is")+" married":"committed"} to ${partner=="an unknown person"?"someone else":partner}. This courtship is over.`,action:null};
  }
  const missing=blockers.map(key=>({eligibility:"You must both be unmarried adults and not close kin.",consent:"You both need to want this marriage.",ill_will:"There is still hurt between you.",prospect_bond:`${displayName(s,b)} needs to feel close to you.`,player_bond:`You need to feel close to ${displayName(s,b)}.`,days:"You need more courting days.",elapsed:"More time must pass since you began courting.",betrothal_time:"Your promised wedding must wait until the agreed season.",housing:"You need a family home with room for you both."}[key]));
  let action;
  if(blockers.some(key=>["eligibility","consent"].includes(key)))action="Talk about your future together";
  else if(blockers.includes("ill_will"))action="Offer a gift or help with a favour";
  else if(blockers.includes("player_bond"))action=courtshipBondAction(s,a,b,today);
  else if(blockers.includes("prospect_bond")||blockers.includes("days"))action=today?"Return tomorrow and court again":"Spend time courting today";
  else if(blockers.includes("elapsed")||blockers.includes("betrothal_time"))action="Visit again after more time together";
  else if(blockers.includes("housing"))action="Finish a house or make room in a family home";
  else action="Ask to marry in your next conversation";
  return {missing:missing.join(" ")||"You are ready to ask for marriage.",action};
}
