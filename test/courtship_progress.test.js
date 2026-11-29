import { peopleWorld } from "./support/people";
import { courtPlayer } from "game/family";
import { courtshipReadiness, playerCourtships } from "game/courtship_readiness";
import { chatRecord } from "game/chat_patience";
import { openChat, closeChat, lineCandidates, chatChoices, chooseLine, speakLine } from "game/chat";
import { serialiseGame, restoreGame } from "game/save_game";
import { recordEvent } from "game/events";
import { enqueueTask } from "game/manager";

function couple() {
  const w=peopleWorld(),{state:s,player:p,person:n,tiles}=w;
  s.ecs.nameable[p].male=true;
  s.ecs.personality[p].orientation="both";s.ecs.personality[n].orientation="both";
  s.opinionThresholds={hate:-100,love:-99};
  s.ecs.building={[tiles[3]]:{rooms:[]}};
  s.ecs.spatial[p]={...s.ecs.spatial[n],x:s.ecs.spatial[n].x-45};
  for(const [a,b] of [[p,n],[n,p]])s.ecs.relationships[a].known[b]={ring:"personal",goodwill:40,base:40};
  chatRecord(s,p,n).courtship={started:s.days-5,visits:6,lastDay:Math.floor(s.days)-1};
  return w;
}

it("derives days, elapsed time and both directional bonds without changing state",()=>{
  const {state:s,player:p,person:n}=couple();
  const before=JSON.stringify(s);
  expect(courtshipReadiness(s,p,n)).toMatchObject({daysDone:6,daysNeeded:6,elapsedNeeded:5,elapsedEnough:true,daysEnough:true,playerRing:"personal",prospectRing:"personal",ready:true,blockers:[]});
  expect(JSON.stringify(s)).toBe(before);
  s.chat.pairs[p+":"+n].courtship.visits=5;
  s.chat.pairs[p+":"+n].courtship.started=s.days-4.99;
  s.ecs.relationships[p].known[n].ring="social";
  expect(courtshipReadiness(s,p,n)).toMatchObject({daysEnough:false,elapsedEnough:false,ready:false,blockers:expect.arrayContaining(["days","elapsed","player_bond"])});
  s.ecs.relationships[n].known[p].ring="social";
  expect(courtshipReadiness(s,p,n).blockers).toContain("prospect_bond");
});

it("reports consent and housing from the marriage rules",()=>{
  const {state:s,player:p,person:n}=couple();
  s.ecs.relationships[n].known[p].goodwill=-1;
  expect(courtshipReadiness(s,p,n).blockers).toContain("ill_will");
  s.ecs.relationships[n].known[p].goodwill=40;
  s.ecs.personality[n].opinionThresholds={hate:100,love:101};
  expect(courtshipReadiness(s,p,n).blockers).toContain("consent");
  delete s.ecs.personality[n].opinionThresholds;
  s.ecs.building={};s.villages={};
  expect(courtshipReadiness(s,p,n)).toMatchObject({ready:false,blockers:["housing"]});
});

it("opens a journal visit on Family without choosing or awarding an exchange",()=>{
  const {state:s,player:p,person:n}=couple();
  enqueueTask(s,{key:"chat"},n,{chatFocus:"family"});
  expect(openChat(s,p,n)).toBe(true);
  expect(s.chat.active.focus).toBe("family");
  expect(chatRecord(s,p,n).courtship.visits).toBe(6);
});

it.each(["spouse","commitment"])("retains a closed route after a prospect gains a %s, through save and next meeting",kind=>{
  const {state:s,player:p,person:n,sibling}=couple();
  if(kind=="spouse")s.ecs.kinship[n].spouse=sibling;
  else s.ecs.relationships[n].commitment={partnerId:sibling};
  for(const game of [s,restoreGame(serialiseGame(s))]) {
    expect(playerCourtships(game,p)).toHaveLength(1);
    expect(courtshipReadiness(game,p,n)).toMatchObject({status:"closed",closure:{kind,personId:n,partnerId:sibling},ready:false});
    expect(openChat(game,p,n)).toBe(true);
    expect(game.chat.active.transcript.some(l=>l.family=="courtship_closed")).toBe(true);
    expect(game.knowledge[p].people[sibling]).toBeDefined();
    closeChat(game);chatRecord(game,p,n).resting=0;
    expect(openChat(game,p,n)).toBe(true);
    expect(game.chat.active.transcript.some(l=>l.family=="courtship_closed")).toBe(false);
  }
});

it("credits a newly earned family answer towards the player's bond and the shared daily allowance",()=>{
  const {state:s,player:p,person:n}=couple();
  expect(openChat(s,p,n)).toBe(true);
  s.chat.active.row=[];s.chat.active.focus="family";
  const before=s.ecs.relationships[p].known[n].goodwill;
  const question=chatChoices(s).find(l=>l.family=="family_question");
  expect(chooseLine(s,question.key)).toBe(true);
  expect(s.knowledge[p].kinLinks).toBeDefined();
  expect(s.ecs.relationships[p].known[n].goodwill).toBeGreaterThan(before);
  expect(chatRecord(s,p,n).courtship.visits).toBe(7);
  const after=s.ecs.relationships[p].known[n].goodwill;
  expect(courtPlayer(s,p,n).grew).toBe(false);
  expect(s.ecs.relationships[p].known[n].goodwill).toBe(after);
});

it.each(["residence_answer","own_news"])("credits new personal history from %s, but never repeated facts, small talk or a second fact that day",family=>{
  const {state:s,player:p,person:n}=couple();
  const event=recordEvent(s,"move",[n],[],{audienceIds:[n]});
  expect(openChat(s,p,n)).toBe(true);
  const line={id:"personal-history",family,situation:"moved_in",speaker:"npc",text:"I moved here.",icons:[],useKey:"personal-history",b:{event,player:{id:p}},effects:[],disclosure:{to:"player",events:["event"]}};
  const before=s.ecs.relationships[p].known[n].goodwill;
  expect(speakLine(s,line)).toBe(true);
  const after=s.ecs.relationships[p].known[n].goodwill;
  expect(after).toBeGreaterThan(before);
  const second=recordEvent(s,"birth",[n],[],{audienceIds:[n]});
  expect(speakLine(s,{...line,id:"second-fact",b:{event:second,player:{id:p}}})).toBe(true);
  expect(s.ecs.relationships[p].known[n].goodwill).toBe(after);
  s.days+=1;
  expect(speakLine(s,line)).toBe(true);
  expect(s.ecs.relationships[p].known[n].goodwill).toBe(after);
  expect(chatRecord(s,p,n).courtship.visits).toBe(7);
  expect(speakLine(s,{...line,family:"season_talk",disclosure:{to:"player",events:[]}})).toBe(true);
  expect(chatRecord(s,p,n).courtship.visits).toBe(7);
});

it("does not credit a disclosure again after daily courting, or outside an active courtship",()=>{
  const {state:s,player:p,person:n}=couple();
  courtPlayer(s,p,n);
  expect(openChat(s,p,n)).toBe(true);s.chat.active.row=[];
  s.chat.active.phase="reply";
  const before=s.ecs.relationships[p].known[n].goodwill;
  const answer=lineCandidates(s,s.chat.active,"family_answer","npc").find(l=>l.situation=="parent");
  expect(speakLine(s,answer)).toBe(true);
  expect(s.ecs.relationships[p].known[n].goodwill).toBe(before);
  delete chatRecord(s,p,n).courtship;s.days+=1;
  const event=recordEvent(s,"move",[n],[],{audienceIds:[n]});
  expect(speakLine(s,{id:"home",family:"residence_answer",situation:"moved_in",speaker:"npc",text:"I moved here.",icons:[],useKey:"home",b:{event,player:{id:p}},effects:[],disclosure:{to:"player",events:["event"]}})).toBe(true);
  expect(chatRecord(s,p,n).courtship).toBeUndefined();
});

it("does not treat a refusal, another person's history or a public harvest as a personal disclosure",()=>{
  const {state:s,player:p,person:n,parent}=couple();
  expect(openChat(s,p,n)).toBe(true);
  const before=s.ecs.relationships[p].known[n].goodwill;
  const line={id:"refusal",family:"family_answer",situation:"refuse_trust",speaker:"npc",text:"Ask me again when I know you better.",icons:[],useKey:"refusal",b:{player:{id:p}},effects:[],disclosure:{to:"player",events:[]}};
  expect(speakLine(s,line)).toBe(true);
  for(const [type,person] of [["move",parent],["harvest",n]]) {
    const event=recordEvent(s,type,[person],[],{audienceIds:[n]});
    expect(speakLine(s,{...line,id:type,b:{event,player:{id:p}},disclosure:{to:"player",events:["event"]}})).toBe(true);
  }
  expect(s.ecs.relationships[p].known[n].goodwill).toBe(before);
  expect(chatRecord(s,p,n).courtship.visits).toBe(6);
});
