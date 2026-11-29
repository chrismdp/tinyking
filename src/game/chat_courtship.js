import { playerCourtship } from "game/player_courtship";
import WORDS from "data/courtship_lines.json";
import { RINGS, relationshipCap, goodwillTowards } from "game/people";
import { chatRecord } from "game/chat_patience";
import { eventText } from "game/events";
import { knownEvents } from "game/events";
import { personLabel } from "game/knowledge";
import { marriageTasteReason, marriageReason } from "game/family";
import { courtshipClosure, courtshipBondAction } from "game/courtship_readiness";
import { personComponent } from "game/residents";
import { name } from "game/name";

const rank=(s,a,b)=>Math.max(0,RINGS.indexOf(s.ecs.relationships?.[a]?.known[b]?.ring));

// These are the player's discoveries, never the villager's undisclosed records.
export function courtingExchanges(s,c) {
  const a=c.actorId,b=c.npcId,stage=playerCourtship(s,a,b).stage;
  const k=s.knowledge?.[a]||{},learned=k.people?.[b]||{},memories=[];
  const bind=(text,facts)=>text.replace(/\{(\w+)\}/g,(_,key)=>facts[key]);
  const memory=(kind,factId,facts)=>memories.push({memory:kind,factId,
    line:bind(WORDS.memories[stage][kind],facts),reply:bind(WORDS[stage].memoryReplies[kind],facts),refusal:bind(WORDS[stage].memoryRefusals[kind],facts)});
  for(const link of Object.values(k.kinLinks||{}))if(link.speaker_id==b)
    memory("family",link.relative_id,{name:personLabel(s,link.relative_id)});
  for(const trait of learned.traits||[])memory("trait",trait,{trait,trait_reply:WORDS.traitReplies[trait]||`You have noticed my ${trait} ways.`});
  if(learned.trade)memory("work",learned.trade,{trade:learned.trade});
  for(const event of knownEvents(s,a))if(k.spokenSources?.[event.id]?.speakerId==b && event.people?.length)
    memory("news",event.id,{name:personLabel(s,event.people[0]),news:eventText(s,event,id=>personLabel(s,id),"chat").replace(/[.!]$/,"")});
  const lines=[...memories,...WORDS[stage].lines];
  const used=s.chat?.pairs?.[a+":"+b]?.courtingReplies?.[stage]||[];
  return lines.map((line,index)=>({...line,stage,id:stage+":"+index})).filter(line=>!used.includes(line.reply));
}

// Take the reply's feelings after the exchange, including a newly reached ring.
// The pair's used keys preserve the spoken line across saves and later visits.
export function courtingResult(s,c,exchange,result) {
  const a=c.actorId,b=c.npcId,listenerRing=RINGS[rank(s,b,a)];
  let barrier=null,reason=null;
  if(!result.ok) {
    barrier=relationshipCap(s,b,a)<2?"listener_taste":relationshipCap(s,a,b)<2?"player_taste":"eligibility";
    reason=marriageTasteReason(s,a,b)||result.message;
  } else if(goodwillTowards(s,a,b)<0||goodwillTowards(s,b,a)<0)barrier="ill_will";
  else if(rank(s,b,a)<2)barrier="listener_closeness";
  else if(rank(s,a,b)<2)barrier="player_closeness";
  else if(!playerCourtship(s,a,b).ready)barrier="courtship_time";
  reason ||= barrier=="courtship_time"?marriageReason(s,a,b):WORDS.barriers[barrier]||null;
  if(barrier=="player_closeness") {
    reason+=` ${courtshipBondAction(s,a,b)} when we next talk. Learning something new can count as a courting day.`;
  }
  const answer=result.ok?exchange?.reply:exchange?.refusal;
  return {barrier,reason,listenerRing,reply:[answer,reason].filter(Boolean).join(" ")};
}

// Inspect only facts that this actual answer is about to teach. Refusals,
// repeated facts and news about somebody else never earn courting progress.
export function newPersonalDisclosure(s,c,line) {
  if(line.speaker!="npc" || line.disclosure?.to!="player")return false;
  const k=s.knowledge?.[c.actorId]||{};
  for(const op of line.effects||[])if(op.op=="learn_kin_link") {
    const link=line.b?.[op.link];
    if(link?.speaker_id==c.npcId && !k.kinLinks?.[link.id])return true;
  }
  const known=new Set(knownEvents(s,c.actorId).map(e=>e.id));
  const personalHistory=["birth","death","marriage","move","world_move","inheritance","founding","household_arrival","arrival","departure","return","world_visit","house_built","household_join","quarrel","reconciliation"];
  for(const key of line.disclosure.events||[]) {
    const event=line.b?.[key];
    if(personalHistory.includes(event?.type) && event.people?.includes(c.npcId) && !known.has(event.id))return true;
  }
  return line.family=="lands_beyond" && ["came_from","went_out"].includes(line.situation) &&
    !!line.b?.trip?.id && k.observations?.[c.npcId+":lands:"+line.situation]?.value?.id!=line.b.trip.id;
}

// The first real meeting after a commitment closes the romantic route aloud.
// The journal may name only an already known partner; this spoken line can
// disclose that identity, just like an ordinary family answer.
export function closedCourtshipLine(s,c,learnIdentity) {
  const record=s.chat?.pairs?.[c.actorId+":"+c.npcId]?.courtship,closure=record&&courtshipClosure(s,c.actorId,c.npcId);
  if(!closure || closure.kind=="death")return null;
  const key=[closure.kind,closure.personId,closure.partnerId].join(":");
  if(record.closureTold==key)return null;
  record.closureTold=key;
  let text;
  if(closure.personId==c.actorId)text="You have made a promise to someone else. We must leave our courtship here.";
  else {
    learnIdentity(s,c.actorId,closure.partnerId);
    const partner=personComponent(s,"nameable",closure.partnerId),who=partner?name(partner):"someone else";
    text=closure.kind=="spouse"?`I have married ${who}. Our courtship is over. I wanted you to hear it from me.`:`I have promised to marry ${who}. I cannot keep courting you.`;
    if(closure.kind=="spouse") {
      const k=s.knowledge[c.actorId];
      (k.kinLinks ||= {})[c.npcId+":"+closure.partnerId]={speaker_id:c.npcId,relative_id:closure.partnerId,kinship:"spouse",speakerId:c.npcId,day:s.days};
    }
  }
  return {id:"courtship_closed:"+key,family:"courtship_closed",situation:closure.kind,speaker:"npc",text,icons:[],score:false,useKey:"courtship_closed:"+key,effects:[],b:{}};
}

export function rememberCourtingReply(s,c) {
  const exchange=c.romanceExchange;if(!exchange)return;
  const pair=chatRecord(s,c.actorId,c.npcId);
  const used=(pair.courtingReplies ||= {})[exchange.stage] ||= [];
  if(!used.includes(exchange.reply))used.push(exchange.reply);
}

// The warning must match the portrait's discoveries, never reveal hidden tastes.
export function courtingDislikes(s,c,icons) {
  const learned=s.knowledge?.[c.actorId]?.people?.[c.npcId]||{};
  return [...new Set(icons.flatMap(i=>i.kind=="topic"&&learned.topicTastes?.[i.key]<0?
    [i.key[0].toUpperCase()+i.key.slice(1)]:i.kind=="person"&&learned.personReactions?.[i.personId]?.score<0?
      [i.personId==c.npcId?"attention":"talk of "+personLabel(s,i.personId)]:[]))];
}
