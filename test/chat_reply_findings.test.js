/* global it, expect */
import LINES from "data/conversation_lines.json";
import { peopleWorld } from "./support/people";
import { openChat, speakLine, reply, lineCandidates } from "game/chat";
import { recordEvent } from "game/events";

const topic=key=>({kind:"topic",key});
const row=(id,speaker,icons,extra={})=>({id,key:id,useKey:id,speaker,icons,text:"A spoken line.",effects:[],tags:{},disclosure:{},...extra});
function setup(traits=[]) {
  const w=peopleWorld(),{state:s,player:p,person:n}=w;
  s.ecs.spatial[p]={...s.ecs.spatial[n]};
  s.ecs.personality[n]={traits,likes:[],dislikes:[]};
  s.world={home:{x:0,y:0},hexes:[]};s.weather={"0,0":{type:"clear"}};
  openChat(s,p,n);
  const c=s.chat.active;c.row=[];c.transcript=[];delete c.expectation;
  return {...w,c};
}
function answer(s,c,icons=[],purpose="open",extra={}) {
  c.phase="player_turn";
  expect(speakLine(s,row("answer-"+c.transcript.length,"player",icons,{effects:[{op:"set_reply_purpose",purpose}],...extra}))).toBe(true);
  reply(s,c.reply);
  return c.transcript.filter(l=>l.speaker=="npc"&&l.family!="leave_taking").at(-1);
}

it.each(["player","npc"])("does not punish a topic invited by the opener when the %s matches it",match=>{
  const {state:s,c,player:p,person:n}=setup(["timid"]);
  c.phase="opening";
  speakLine(s,row("opener","npc",[topic("season")],{family:"greeting"}));
  if(match=="npc")c.row=[];
  const before=s.ecs.relationships[n].known[p].goodwill;
  const spoken=answer(s,c,[topic("season")],"season_talk",{family:"season_talk",situation:"clear"});
  expect(c.lastPops.filter(p=>p.amount<0)).toEqual([]);
  expect(s.ecs.relationships[n].known[p].goodwill).toBe(before);
  expect(spoken.displeasure).toBeUndefined();
  expect(s.knowledge[p].people[n].topicTastes?.season).toBeUndefined();
});

it("still reveals a positive taste when answering the opener",()=>{
  const {state:s,c,player:p,person:n}=setup(["brave"]);
  c.phase="opening";speakLine(s,row("opener","npc",[topic("season")],{family:"greeting"}));
  answer(s,c,[topic("season")],"season_talk",{family:"season_talk",situation:"clear"});
  expect(c.lastPops.some(p=>p.key=="season"&&p.amount>0)).toBe(true);
  expect(s.knowledge[p].people[n].topicTastes.season).toBe(1);
});

it("only excuses the first answer's invited topic",()=>{
  const {state:s,c}=setup(["timid","lazy"]);
  c.phase="opening";speakLine(s,row("opener","npc",[topic("season"),topic("work")],{family:"greeting"}));
  answer(s,c,[topic("season")],"season_talk",{family:"season_talk",situation:"clear"});
  c.row=[topic("season")];
  answer(s,c,[topic("season")],"season_talk",{family:"season_talk",situation:"clear"});
  expect(c.lastPops.some(p=>p.key=="season"&&p.amount<0)).toBe(true);
});

it("still scores an uninvited topic in the first answer",()=>{
  const {state:s,c}=setup(["lazy"]);
  c.phase="opening";speakLine(s,row("opener","npc",[topic("season")],{family:"greeting"}));
  c.row.push(topic("work"));
  answer(s,c,[topic("work")],"player_work_reply",{family:"player_work",situation:"camp"});
  expect(c.lastPops.some(p=>p.key=="work"&&p.amount<0)).toBe(true);
});

it.each(["open","practical","answer_acknowledged"])("volunteers real own news after a %s answer",purpose=>{
  const {state:s,c,person:n,parent}=setup();
  const event=recordEvent(s,"death",[parent]);
  (s.knowledge[n].events ||= []).push(event.id);
  const spoken=answer(s,c,[],purpose,{family:"direct_answer",situation:"fallback_answer_wellbeing"});
  expect(spoken.family).toBe("own_news");
  expect(spoken.situation).toBe("guarded_death");
  expect(c.usedIds).toContain(spoken.id);
});

it("uses a neutral acknowledgement when no real continuation remains",()=>{
  const {state:s,c}=setup();
  c.usedIds.push(...LINES.filter(l=>["visit_news","event_news","work_talk","season_talk"].includes(l.family)&&l.speaker=="npc").map(l=>l.id));
  const spoken=answer(s,c);
  expect(spoken).toMatchObject({family:"answer_acknowledged",tone:"neutral",icons:[]});
});

it("keeps volunteered wording from becoming positive after a negative match",()=>{
  const {state:s,c}=setup(["timid"]);
  c.row=[topic("season")];
  const spoken=answer(s,c,[topic("season")],"open");
  expect(c.lastPops.some(p=>p.amount<0)).toBe(true);
  expect(spoken.tone).toBe("negative");
});

it("keeps the weather answer in the player's spoken situation",()=>{
  const {state:s,c}=setup();
  answer(s,c,[],"open");
  c.row=[];
  const spoken=answer(s,c,[topic("season")],"season_talk",{family:"season_talk",situation:"spring"});
  expect(spoken).toMatchObject({family:"season_talk",situation:"spring"});
});

it("combines two negative matches into one objection sentence",()=>{
  const {state:s,c,player:p}=setup(["lazy"]);
  const icons=[{kind:"person",personId:p},topic("work")];c.row=[...icons];
  const spoken=answer(s,c,icons,"player_work_reply",{family:"player_work",situation:"camp"});
  expect(c.lastPops.filter(p=>p.amount<0)).toHaveLength(2);
  expect(spoken.displeasure).toEqual(expect.arrayContaining(["person:"+p,"topic:work"]));
  expect(spoken.text.match(/[.!?](?:\s|$)/g)).toHaveLength(1);
});

it("has a real eligible own-news row before the routing check",()=>{
  const {state:s,c,person:n,parent}=setup();
  const event=recordEvent(s,"death",[parent]);(s.knowledge[n].events ||= []).push(event.id);
  c.phase="reply";
  expect(lineCandidates(s,c,"own_news","npc").some(l=>l.b.event?.id==event.id)).toBe(true);
});

it.each(["quarrel","reconciliation","marriage"])("excludes a shared %s from volunteered own news but keeps news with someone else",type=>{
  const {state:s,c,player:p,person:n,sibling}=setup();
  const shared=recordEvent(s,type,[p,n]);
  const other=recordEvent(s,type,[n,sibling]);
  (s.knowledge[n].events ||= []).push(shared.id,other.id);
  c.phase="reply";
  const candidates=lineCandidates(s,c,"own_news","npc");
  expect(candidates.some(l=>l.b.event?.id==shared.id)).toBe(false);
  expect(candidates.some(l=>l.b.event?.id==other.id)).toBe(true);
});

it("binds an answer's objection to its question, excluding incidental portrait matches",()=>{
  const {state:s,c,person:n}=setup(["humble"]);
  c.row=[{kind:"person",personId:n}];
  const spoken=answer(s,c,[topic("village")],"lands_villages",{family:"lands_question",situation:"villages"});
  expect(c.lastPops.some(p=>p.kind=="person"&&p.personId==n&&p.amount<0)).toBe(true);
  expect(spoken.displeasure).toBeUndefined();
  expect(spoken.family).toBe("lands_villages");
});

it("keeps an objection to the topic actually asked about",()=>{
  const {state:s,c}=setup(["greedy"]);
  c.row=[topic("village")];
  const spoken=answer(s,c,[topic("village")],"lands_villages",{family:"lands_question",situation:"villages"});
  expect(spoken.displeasure).toEqual(["topic:village"]);
});
