/* global it, expect */
import { peopleWorld } from "./support/people";
import { enqueueTask, expireChatApproach, canChatSoon, chatResultMessage } from "game/manager";
import { approach_chat, walk_to } from "game/tasks";
import { openingGuidance } from "game/guidance";
import { SPEECH_REACH } from "game/conversation";
import { Task } from "game/htn";
import { newEntities } from "game/entities";

function freeVisit() {
  const w=peopleWorld(),s=w.state;
  s.ecs.planner[w.person].task=["wait_for",1];
  s.ecs.planner[w.person].plan=[];
  s.ecs.planner[w.person].world.wait_until=s.days+1;
  return w;
}
const distance=(s,a,b)=>Math.hypot(s.ecs.spatial[a].x-s.ecs.spatial[b].x,s.ecs.spatial[a].y-s.ecs.spatial[b].y);

it.each(["disconnected", "blocked hex", "off map"])("rejects a %s route in the person panel before accepting Chat",kind=>{
  const {state:s,player:p,person:n,tiles}=freeVisit();
  if(kind=="disconnected")for(const t of tiles)s.ecs.walkable[t].neighbours={};
  if(kind=="blocked hex")s.ecs.mappable[tiles[1]].cropPlot="field";
  if(kind=="off map")s.ecs.spatial[n]={x:-10000,y:-10000};
  const before={...s.ecs.spatial[p]},day=s.days,job=enqueueTask(s,{key:"chat"},n);
  expect(job.failed).toBe(true);
  expect(s.ecs.manager[p].jobs).not.toContain(job);
  expect(chatResultMessage(s,n)).toMatch(/route|reach|blocked/i);
  expect(canChatSoon(s,p,n)).toBe(false);
  expect(s.days).toBe(day);expect(s.ecs.spatial[p]).toEqual(before);
  expect(s.ecs.planner[n].world.capturedBy).toBeFalsy();
});

it("finishes a stationary approach across hex boundaries without restarting every step",()=>{
  const {state:s,player:p,person:n}=freeVisit(),world=s.ecs.planner[p].world;
  enqueueTask(s,{key:"chat"},n);
  let result;
  for(let i=0;i<2000 && result!=Task.FINISH;i++)result=approach_chat(s,p,world,1/14400,i==0,n);
  expect(result).toBe(Task.FINISH);
  expect(distance(s,p,n)).toBeLessThanOrEqual(SPEECH_REACH);
});

it("replans to a moved target and reaches speech range",()=>{
  const {state:s,player:p,person:n,tiles}=freeVisit(),world=s.ecs.planner[p].world;
  enqueueTask(s,{key:"chat"},n);
  approach_chat(s,p,world,1/14400,true,n);
  s.ecs.spatial[n]={...s.ecs.spatial[tiles[5]]};
  s.ecs.planner[n].task=["walk_to",tiles[5]];
  let result;
  for(let i=0;i<3000 && result!=Task.FINISH;i++)result=approach_chat(s,p,world,1/14400,false,n);
  expect(result).toBe(Task.FINISH);
  expect(distance(s,p,n)).toBeLessThanOrEqual(SPEECH_REACH);
});

it("reports a newly impossible route in the same simulation frame",()=>{
  const {state:s,player:p,person:n,tiles}=freeVisit();
  const job=enqueueTask(s,{key:"chat"},n),day=s.days;
  s.ecs.mappable[tiles[1]].cropPlot="field";s.landUseRevision=1;
  expireChatApproach(s);
  expect(s.days).toBe(day);expect(s.ecs.manager[p].jobs).not.toContain(job);
  expect(chatResultMessage(s,n)).toMatch(/route|reach|blocked/i);
});

it("Move closer reaches speech range and then Chat opens",()=>{
  const w=freeVisit(),{state:s,player:p,person:n}=w;
  s.intro={active:false};s.ui.talkResult={personId:n,recovery:"move_closer"};
  const hint=openingGuidance(s);
  expect(hint?.action).toBe("Move closer");
  enqueueTask(s,{key:hint.job},hint.targetId,hint.metadata);
  for(let i=0;i<2000&&s.ecs.manager[p].jobs.length;i++)w.step(.005);
  expect(s.ecs.manager[p].jobs).toHaveLength(0);
  expect(distance(s,p,n)).toBeLessThanOrEqual(SPEECH_REACH);
  enqueueTask(s,{key:"chat"},n);
  for(let i=0;i<100&&!s.chat?.active;i++)w.step(.005);
  expect(s.chat?.active?.npcId).toBe(n);
});

it("Move closer explains an impossible meeting immediately instead of offering an unrelated tile",()=>{
  const {state:s,person:n,tiles}=freeVisit();
  s.intro={active:false};s.ui.talkResult={personId:n,recovery:"move_closer"};
  for(const t of tiles)s.ecs.walkable[t].neighbours={};
  const hint=openingGuidance(s);
  expect(hint).toMatchObject({key:"move_closer",text:expect.stringMatching(/route|reach|blocked/i)});
  expect(hint.action).toBeUndefined();
});

it("lets a checked slow walk reach a meeting beyond half an hour",()=>{
  const w=freeVisit(),{state:s,player:p,person:n,tiles}=w;
  for(const t of tiles)s.ecs.walkable[t].speed=.2;
  const start=s.days;enqueueTask(s,{key:"chat"},n);
  for(let i=0;i<2500&&!s.chat?.active&&s.ecs.manager[p].jobs.length;i++)w.step(.005);
  expect(s.chat?.active?.npcId).toBe(n);
  expect((s.days-start)*24).toBeGreaterThan(.5);
});

it("checks physical fence access before accepting a graph-reachable visit",()=>{
  const {state:s,player:p,person:n,tiles}=freeVisit();
  newEntities(s,[{spatial:{...s.ecs.spatial[tiles[1]]},fence:{halfWidth:60,halfDepth:160,gateHalfWidth:0}}]);
  const job=enqueueTask(s,{key:"chat"},n);
  expect(job.failed).toBe(true);
  expect(s.ecs.manager[p].jobs).not.toContain(job);
  expect(chatResultMessage(s,n)).toMatch(/route|reach|blocked/i);
});

it("checks that an indoor resident can reach the door as well as the visitor",()=>{
  const {state:s,player:p,person:n,tiles}=freeVisit();
  const [home]=newEntities(s,[{spatial:{...s.ecs.spatial[tiles[3]]},building:{entrance:3},household:{}}]);
  s.ecs.interior={[n]:{buildingId:home}};
  s.ecs.spatial[n]={x:-10000,y:-10000};
  const job=enqueueTask(s,{key:"chat"},n);
  expect(job.failed).toBe(true);
  expect(s.ecs.manager[p].jobs).not.toContain(job);
  expect(chatResultMessage(s,n)).toMatch(/door|outside/);
});

it("meets a person on an unreachable hex from reachable ground in speech range",()=>{
  const {state:s,player:p,person:n,tiles}=freeVisit(),world=s.ecs.planner[p].world;
  for(const t of tiles)for(const side of Object.keys(s.ecs.walkable[t].neighbours)) {
    if(s.ecs.walkable[t].neighbours[side]==tiles[3])delete s.ecs.walkable[t].neighbours[side];
  }
  s.ecs.walkable[tiles[3]].neighbours={};
  const job=enqueueTask(s,{key:"chat"},n);
  expect(job.failed).toBeUndefined();
  let result;
  for(let i=0;i<2000&&result!=Task.FINISH;i++)result=approach_chat(s,p,world,1/14400,i==0,n);
  expect(result).toBe(Task.FINISH);
  expect(distance(s,p,n)).toBeLessThanOrEqual(SPEECH_REACH);
});

it("leaves the player's interior before meeting an outdoor neighbour already in range",()=>{
  const w=freeVisit(),{state:s,player:p,person:n}=w;
  s.ecs.spatial[p]={...s.ecs.spatial[n],x:s.ecs.spatial[n].x-45};
  const [home]=newEntities(s,[{spatial:{...s.ecs.spatial[p]},building:{entrance:3},household:{}}]);
  s.ecs.household[p].houseId=home;
  s.ecs.interior={[p]:{buildingId:home}};
  enqueueTask(s,{key:"chat"},n);
  for(let i=0;i<100&&!s.chat?.active&&s.ecs.manager[p].jobs.length;i++)w.step(.005);
  expect(s.chat?.active?.npcId).toBe(n);
  expect(s.ecs.interior[p]).toBeUndefined();
});

it("allows Chat with a walking neighbour already in range after Move closer",()=>{
  const w=freeVisit(),{state:s,player:p,person:n,tiles}=w;
  s.ecs.spatial[p]={...s.ecs.spatial[tiles[2]]};
  enqueueTask(s,{key:"chat"},n,{approachOnly:true});
  for(let i=0;i<2000&&s.ecs.manager[p].jobs.length;i++)w.step(.005);
  expect(distance(s,p,n)).toBeLessThanOrEqual(SPEECH_REACH);
  const target=s.ecs.planner[n];
  target.task=["walk_to",tiles[5]];target.plan=[["wait_for",1]];
  s.ecs.walkable[tiles[3]].speed=.2;
  expect(walk_to(s,n,target.world,0,true,tiles[5])).toBe(Task.CONTINUE);
  const job=enqueueTask(s,{key:"chat"},n);
  expect(job.failed).toBeUndefined();
  for(let i=0;i<1000&&!s.chat?.active&&s.ecs.manager[p].jobs.length;i++)w.step(.005);
  expect(s.chat?.active?.npcId).toBe(n);
});
