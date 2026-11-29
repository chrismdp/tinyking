/* global it, expect */
import { peopleWorld } from "./support/people";
import { courtshipGuidance, familyQuestionWelcome } from "game/courtship_readiness";
import { courtingDislikes } from "game/chat_courtship";
import { openChat, speakLine } from "game/chat";
import { chatRecord } from "game/chat_patience";

it("chooses a viable next action from learned dislikes, refusals and today's progress",()=>{
  const {state:s,player:p,person:n}=peopleWorld();
  const entry={personId:n,status:"open",blockers:["player_bond","days"],today:false};
  expect(familyQuestionWelcome(s,p,n)).toBe(true);
  s.knowledge={[p]:{people:{[n]:{topicTastes:{family:-1}}}}};
  expect(familyQuestionWelcome(s,p,n)).toBe(false);
  expect(courtshipGuidance(s,entry).action).not.toMatch(/ask.*people/i);
  expect(courtshipGuidance(s,entry).action).toMatch(/gift|favour|court/i);
  s.knowledge[p].people[n].topicTastes.family=1;
  chatRecord(s,p,n).last["family_answer:refuse_trust"]={encounter:1};
  expect(familyQuestionWelcome(s,p,n)).toBe(false);
  expect(courtshipGuidance(s,{...entry,today:true}).action).toMatch(/time|tomorrow/);
});

it("remembers an actual refused family answer and exposes only discovered courting risks",()=>{
  const {state:s,player:p,person:n}=peopleWorld();
  s.ecs.spatial[p]={...s.ecs.spatial[n],x:s.ecs.spatial[n].x-45};
  expect(openChat(s,p,n)).toBe(true);
  const c=s.chat.active;
  expect(speakLine(s,{id:"refusal",family:"family_answer",situation:"refuse_trust",speaker:"npc",text:"Not yet.",icons:[],useKey:"refusal",b:{},effects:[],evasive:true})).toBe(true);
  expect(familyQuestionWelcome(s,p,n)).toBe(false);
  const icons=[{kind:"topic",key:"family"},{kind:"person",personId:n}];
  expect(courtingDislikes(s,c,icons)).toEqual([]);
  s.knowledge[p].people[n]={traits:[],topicTastes:{family:-1},personReactions:{[n]:{score:-1}}};
  expect(courtingDislikes(s,c,icons)).toEqual(["Family","attention"]);
});
